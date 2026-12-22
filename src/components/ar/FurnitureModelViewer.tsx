import { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Check,
  Lock,
  Move,
  RotateCcw,
  RotateCw,
  Ruler,
  Smartphone,
  Unlock,
  X,
} from "lucide-react";
import type { DimensionsCm, PlacementProfile } from "@/lib/ar/types";
import {
  alignObjectToSurface,
  computeFurnitureScaleFromDimensions,
} from "@/lib/ar/furniture-alignment";
import { normalizeAssetUnits } from "@/lib/ar/unit-normalization";

interface FurnitureModelViewerProps {
  glbUrl?: string | null;
  usdzUrl?: string | null;
  posterUrl?: string | null;
  productName: string;
  dimensionsCm?: DimensionsCm;
  placementProfile?: PlacementProfile;
  scaleMultiplier?: number;
  arSupported: boolean;
  onEvent?: (eventType: string, metadata?: Record<string, unknown>) => void;
}

type PlacementState = "idle" | "scanning" | "placed_unlocked" | "locked";

export function FurnitureModelViewer({
  glbUrl,
  usdzUrl,
  posterUrl,
  productName,
  dimensionsCm,
  placementProfile = "floor",
  scaleMultiplier = 1,
  arSupported,
  onEvent,
}: FurnitureModelViewerProps) {
  const [loaded, setLoaded] = useState(false);
  const [webXrHitTestReady, setWebXrHitTestReady] = useState(false);
  const [xrActive, setXrActive] = useState(false);
  const [placementState, setPlacementState] = useState<PlacementState>("idle");
  const [xrStatus, setXrStatus] = useState<string>("");
  const [xrError, setXrError] = useState<string | null>(null);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const xrSessionRef = useRef<any>(null);
  const placementStateRef = useRef<PlacementState>("idle");
  const rotationOffsetRef = useRef<number>(0);
  const placedGroupRef = useRef<any>(null);
  const reticleRef = useRef<any>(null);
  const lockedAnchorRef = useRef<any>(null);
  const lastHitPoseRef = useRef<any>(null);
  const pendingAnchorCreateRef = useRef<boolean>(false);

  const setPlacement = useCallback((next: PlacementState) => {
    placementStateRef.current = next;
    setPlacementState(next);
  }, []);

  useEffect(() => {
    let mounted = true;
    import("@google/model-viewer")
      .then(() => {
        if (mounted) {
          setLoaded(true);
          onEvent?.("asset_loaded", { category: "furniture", format: glbUrl ? "glb" : "usdz" });
        }
      })
      .catch(() => {
        if (mounted) setLoaded(false);
      });

    if (typeof navigator !== "undefined" && "xr" in navigator && (navigator as any).xr?.isSessionSupported) {
      (navigator as any).xr
        .isSessionSupported("immersive-ar")
        .then((supported: boolean) => {
          if (mounted) setWebXrHitTestReady(supported);
        })
        .catch(() => {
          if (mounted) setWebXrHitTestReady(false);
        });
    }

    return () => {
      mounted = false;
    };
  }, [glbUrl, onEvent]);

  const stopWebXrSession = useCallback(async () => {
    try {
      if (lockedAnchorRef.current?.delete) {
        lockedAnchorRef.current.delete();
      }
      lockedAnchorRef.current = null;
      if (xrSessionRef.current) {
        await xrSessionRef.current.end();
      }
    } catch {
      // Ignore already-ended XR session
    } finally {
      xrSessionRef.current = null;
      setXrActive(false);
      setPlacement("idle");
      setXrStatus("");
    }
  }, [setPlacement]);

  useEffect(() => {
    return () => {
      if (xrSessionRef.current) {
        xrSessionRef.current.end().catch(() => {});
      }
    };
  }, []);

  const startWebXrHitTest = useCallback(async () => {
    if (!glbUrl || typeof navigator === "undefined" || !(navigator as any).xr) return;
    setXrError(null);
    setXrStatus("Starting WebXR camera & surface detection…");

    try {
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");

      const xr = (navigator as any).xr;
      const overlayEl = overlayRef.current;
      const session = await xr.requestSession("immersive-ar", {
        requiredFeatures: ["hit-test"],
        optionalFeatures: ["anchors", "local-floor", ...(overlayEl ? ["dom-overlay"] : [])],
        ...(overlayEl ? { domOverlay: { root: overlayEl } } : {}),
      });
      xrSessionRef.current = session;
      setXrActive(true);
      setPlacement("scanning");
      onEvent?.("webxr_session_started", { placementProfile });

      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2", { xrCompatible: true }) || canvas.getContext("webgl", { xrCompatible: true });
      if (!gl) throw new Error("WebGL XR context unavailable.");

      const renderer = new THREE.WebGLRenderer({ canvas, context: gl as any, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.xr.enabled = true;
      renderer.xr.setReferenceSpaceType("local");
      await renderer.xr.setSession(session);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera();

      const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.3);
      const dir = new THREE.DirectionalLight(0xffffff, 1.4);
      dir.position.set(2, 5, 3);
      scene.add(hemi, dir);

      // Placement reticle
      const reticleGeo = new THREE.RingGeometry(0.11, 0.14, 32).rotateX(-Math.PI / 2);
      const reticleMat = new THREE.MeshBasicMaterial({ color: 0x155eef, side: THREE.DoubleSide });
      const reticle = new THREE.Mesh(reticleGeo, reticleMat);
      reticle.matrixAutoUpdate = false;
      reticle.visible = false;
      scene.add(reticle);
      reticleRef.current = reticle;

      // Placed furniture group (ground-aligned so min.y === 0)
      const placedGroup = new THREE.Group();
      placedGroup.visible = false;
      scene.add(placedGroup);
      placedGroupRef.current = placedGroup;

      // Load and ground-align GLB
      const loader = new GLTFLoader();
      loader.setCrossOrigin("anonymous");
      const gltf = await loader.loadAsync(glbUrl);
      const model = gltf.scene;

      // Inspect raw bounding box -> normalize units -> match merchant dimensions
      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSizeVec = new THREE.Vector3();
      rawBox.getSize(rawSizeVec);
      const unitNorm = normalizeAssetUnits({
        category: "furniture",
        boundingBoxSize: [rawSizeVec.x, rawSizeVec.y, rawSizeVec.z],
        dimensionsCm,
      });
      const baseUnitScale = unitNorm.unitScaleFactor;
      const sizeMeters: [number, number, number] = [
        rawSizeVec.x * baseUnitScale,
        rawSizeVec.y * baseUnitScale,
        rawSizeVec.z * baseUnitScale,
      ];
      const dimScale = computeFurnitureScaleFromDimensions(sizeMeters, dimensionsCm);
      const finalScale = baseUnitScale * dimScale * (scaleMultiplier > 0 ? scaleMultiplier : 1);
      model.scale.multiplyScalar(finalScale);

      // Align bottom of furniture to y = 0 so legs/base touch the detected surface
      alignObjectToSurface(model);
      placedGroup.add(model);

      const referenceSpace = await session.requestReferenceSpace("local");
      const viewerSpace = await session.requestReferenceSpace("viewer");
      const hitTestSource = await session.requestHitTestSource({ space: viewerSpace });

      session.addEventListener("end", () => {
        hitTestSource?.cancel?.();
        renderer.dispose();
        xrSessionRef.current = null;
        setXrActive(false);
        setPlacement("idle");
      });

      setXrStatus(
        placementProfile === "surface"
          ? "Point camera at a tabletop or flat surface…"
          : "Point camera at the floor and move slowly…",
      );

      renderer.setAnimationLoop((_time: number, frame: any) => {
        if (!frame) return;
        const currentState = placementStateRef.current;

        // If locked and XRAnchor is active, update pose strictly from the anchor
        if (currentState === "locked") {
          reticle.visible = false;
          if (lockedAnchorRef.current) {
            const anchorPose = frame.getPose(lockedAnchorRef.current.anchorSpace, referenceSpace);
            if (anchorPose) {
              placedGroup.position.set(
                anchorPose.transform.position.x,
                anchorPose.transform.position.y,
                anchorPose.transform.position.z,
              );
              placedGroup.quaternion.set(
                anchorPose.transform.orientation.x,
                anchorPose.transform.orientation.y,
                anchorPose.transform.orientation.z,
                anchorPose.transform.orientation.w,
              );
              placedGroup.rotateY(rotationOffsetRef.current);
            }
          }
          renderer.render(scene, camera);
          return;
        }

        // Hit-test scanning / unlocked repositioning
        if (hitTestSource && currentState === "scanning") {
          const hitTestResults = frame.getHitTestResults(hitTestSource);
          if (hitTestResults.length > 0) {
            const hit = hitTestResults[0];
            const pose = hit.getPose(referenceSpace);
            if (pose) {
              reticle.visible = true;
              reticle.matrix.fromArray(pose.transform.matrix);
              lastHitPoseRef.current = { hit, pose };
              setXrStatus("Surface detected — tap Place to position furniture");
            }
          } else {
            reticle.visible = false;
            lastHitPoseRef.current = null;
            setXrStatus(
              placementProfile === "surface"
                ? "Scanning for tabletop surface…"
                : "Scanning for floor surface…",
            );
          }
        }

        // Create XRAnchor when user confirms lock (if platform supports frame.createAnchor / hit.createAnchor)
        if (pendingAnchorCreateRef.current && lastHitPoseRef.current?.hit?.createAnchor) {
          pendingAnchorCreateRef.current = false;
          lastHitPoseRef.current.hit
            .createAnchor()
            .then((anchor: any) => {
              lockedAnchorRef.current = anchor;
            })
            .catch(() => {
              lockedAnchorRef.current = null;
            });
        } else {
          pendingAnchorCreateRef.current = false;
        }

        renderer.render(scene, camera);
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not start WebXR session.";
      setXrError(msg);
      setXrActive(false);
      setPlacement("idle");
      onEvent?.("webxr_session_failed", { error: msg });
    }
  }, [glbUrl, dimensionsCm, placementProfile, scaleMultiplier, onEvent, setPlacement]);

  const handlePlaceAtReticle = () => {
    const hitInfo = lastHitPoseRef.current;
    const placedGroup = placedGroupRef.current;
    if (!hitInfo?.pose || !placedGroup) return;
    const p = hitInfo.pose.transform.position;
    const q = hitInfo.pose.transform.orientation;
    placedGroup.position.set(p.x, p.y, p.z);
    placedGroup.quaternion.set(q.x, q.y, q.z, q.w);
    placedGroup.rotateY(rotationOffsetRef.current);
    placedGroup.visible = true;
    if (reticleRef.current) reticleRef.current.visible = false;
    setPlacement("placed_unlocked");
    setXrStatus("Placed — rotate or tap Confirm & Lock");
    onEvent?.("furniture_placed", { placementProfile });
  };

  const handleConfirmLock = () => {
    if (placementStateRef.current !== "placed_unlocked") return;
    pendingAnchorCreateRef.current = true;
    setPlacement("locked");
    setXrStatus("Locked in world space — walk around to inspect");
    onEvent?.("furniture_locked", { placementProfile });
  };

  const handleReposition = () => {
    if (lockedAnchorRef.current?.delete) {
      lockedAnchorRef.current.delete();
    }
    lockedAnchorRef.current = null;
    if (placedGroupRef.current) placedGroupRef.current.visible = false;
    setPlacement("scanning");
    setXrStatus("Move phone to choose a new spot");
  };

  const handleRotate = (deltaRad: number) => {
    rotationOffsetRef.current += deltaRad;
    if (placedGroupRef.current && placedGroupRef.current.visible) {
      placedGroupRef.current.rotateY(deltaRad);
    }
  };

  const handleReset = () => {
    rotationOffsetRef.current = 0;
    handleReposition();
  };

  const hasDimensions =
    dimensionsCm && (dimensionsCm.width || dimensionsCm.height || dimensionsCm.depth);

  return (
    <div className="relative w-full h-full min-h-[480px] bg-[#F6F7F9] flex flex-col">
      <div className="flex-1 relative">
        {loaded && (glbUrl || usdzUrl) ? (
          // @ts-expect-error model-viewer is a custom web component registered at runtime
          <model-viewer
            src={glbUrl || undefined}
            ios-src={usdzUrl || undefined}
            poster={posterUrl || undefined}
            alt={`3D model of ${productName}`}
            ar={arSupported ? "true" : undefined}
            ar-modes="webxr scene-viewer quick-look"
            ar-placement={placementProfile === "wall" ? "wall" : "floor"}
            ar-scale="auto"
            camera-controls="true"
            touch-action="pan-y"
            shadow-intensity="1"
            style={{ width: "100%", height: "100%", minHeight: "440px", background: "#F6F7F9" }}
          />
        ) : (
          <div className="h-full min-h-[440px] flex flex-col items-center justify-center p-6 text-center text-[#595959]">
            <Box size={32} className="text-[#155EEF]" aria-hidden="true" />
            <div className="mt-3 text-[14px] font-semibold text-[#111111]">
              {glbUrl || usdzUrl ? "Loading 3D viewer…" : "No 3D model available"}
            </div>
          </div>
        )}

        {/* WebXR Tap-to-Place & Lock Launcher */}
        {webXrHitTestReady && glbUrl && !xrActive && (
          <div className="absolute top-3 right-3 z-20">
            <button
              type="button"
              onClick={startWebXrHitTest}
              className="inline-flex items-center gap-2 rounded-xl bg-[#155EEF] px-3.5 py-2 text-[12px] font-semibold text-white shadow-lg hover:bg-[#1149C7]"
            >
              <Move size={14} aria-hidden="true" />
              Tap-to-Place WebXR ({placementProfile === "surface" ? "Surface" : "Floor"})
            </button>
          </div>
        )}
      </div>

      {/* WebXR DOM Overlay Controls (active during immersive-ar session) */}
      <div
        ref={overlayRef}
        className={xrActive ? "fixed inset-0 z-50 pointer-events-none flex flex-col justify-between p-4" : "hidden"}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-black/75 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
            {placementState === "locked" ? (
              <Lock size={13} className="text-[#10B981]" />
            ) : (
              <Unlock size={13} className="text-[#60A5FA]" />
            )}
            <span>{xrStatus || "WebXR AR Active"}</span>
          </div>
          <button
            type="button"
            onClick={stopWebXrSession}
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-black/75 px-3.5 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md"
          >
            <X size={14} /> Exit AR
          </button>
        </div>

        <div className="pointer-events-auto mx-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-black/80 p-3 text-white backdrop-blur-md">
          {placementState === "scanning" && (
            <button
              type="button"
              onClick={handlePlaceAtReticle}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold"
            >
              <Check size={15} /> Place
            </button>
          )}
          {placementState === "placed_unlocked" && (
            <>
              <button
                type="button"
                onClick={handleConfirmLock}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2.5 text-[13px] font-semibold text-black"
              >
                <Lock size={15} /> Confirm / Lock
              </button>
              <button
                type="button"
                onClick={() => handleRotate(-Math.PI / 12)}
                aria-label="Rotate left"
                className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2.5 text-[12px] font-medium"
              >
                <RotateCcw size={14} /> Rotate Left
              </button>
              <button
                type="button"
                onClick={() => handleRotate(Math.PI / 12)}
                aria-label="Rotate right"
                className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2.5 text-[12px] font-medium"
              >
                <RotateCw size={14} /> Rotate Right
              </button>
              <button
                type="button"
                onClick={handleReposition}
                className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2.5 text-[12px] font-medium"
              >
                <Move size={14} /> Reposition
              </button>
            </>
          )}
          {placementState === "locked" && (
            <>
              <button
                type="button"
                onClick={handleReposition}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#155EEF] px-4 py-2.5 text-[13px] font-semibold"
              >
                <Move size={14} /> Reposition
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2.5 text-[12px] font-medium"
              >
                <RotateCcw size={14} /> Reset
              </button>
            </>
          )}
        </div>
      </div>

      {xrError && (
        <div className="bg-amber-50 border-t border-amber-200 px-5 py-2 text-[12px] text-amber-900">
          WebXR notice: {xrError}
        </div>
      )}

      {/* Bottom info & platform AR guidance */}
      <div className="bg-white border-t border-[#E8EBF0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-[13px] text-[#111111]">
          <span className="font-semibold">{productName}</span>
          <span className="rounded-md bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-medium text-[#155EEF]">
            {placementProfile === "surface" ? "Tabletop / Surface" : "Floor Placement"}
          </span>
          {hasDimensions && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F6F7F9] border border-[#E8EBF0] px-2.5 py-1 text-[12px] text-[#595959]">
              <Ruler size={13} aria-hidden="true" />
              {[
                dimensionsCm.width ? `${dimensionsCm.width}W` : null,
                dimensionsCm.height ? `${dimensionsCm.height}H` : null,
                dimensionsCm.depth ? `${dimensionsCm.depth}D` : null,
              ]
                .filter(Boolean)
                .join(" × ")}{" "}
              cm
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[12px] text-[#595959]">
          <Smartphone size={14} className="text-[#155EEF]" aria-hidden="true" />
          <span>
            {arSupported
              ? webXrHitTestReady
                ? "Use Tap-to-Place WebXR for world locking, or the AR icon for native Scene Viewer."
                : "Tap the AR icon in the viewer to place in your room (native Scene Viewer / Quick Look)."
              : "Drag to rotate, scroll to zoom. Open on an AR-capable mobile browser for room placement."}
          </span>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Aperture, AlertCircle, Camera, RefreshCw, ShieldCheck, SwitchCamera } from "lucide-react";
import { mapBoneNames, type CanonicalBoneSlot } from "@/lib/ar/clothing-rig";
import {
  BodyLandmarkSmoother,
  retargetPoseToGarment,
  type ClothingCalibrationParams,
} from "@/lib/ar/pose-retargeter";
import type { TrackingState } from "@/lib/ar/types";

interface ClothingLiveAREngineProps {
  glbUrl: string;
  productName: string;
  calibration?: ClothingCalibrationParams;
  accentColor?: string;
  overlayColor?: string;
  fontColor?: string;
  showBranding?: boolean;
  debugOverlay?: boolean;
  onEvent?: (eventType: string, metadata?: Record<string, unknown>) => void;
  onSnapshot?: (dataUrl: string) => void;
  onFallbackToPhoto?: () => void;
  onClose?: () => void;
}

const POSE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const WASM_BASE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm";

export function ClothingLiveAREngine({
  glbUrl,
  productName,
  calibration,
  accentColor = "#155EEF",
  overlayColor = "rgba(17,17,17,0.72)",
  fontColor = "#FFFFFF",
  showBranding = true,
  debugOverlay = false,
  onEvent,
  onSnapshot,
  onFallbackToPhoto,
  onClose,
}: ClothingLiveAREngineProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const calibrationRef = useRef(calibration);
  calibrationRef.current = calibration;

  const [consentGiven, setConsentGiven] = useState(false);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [trackingState, setTrackingState] = useState<TrackingState>("initializing");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    if (!consentGiven) return;
    let cancelled = false;
    let rafId = 0;
    let poseLandmarker: { detectForVideo: (v: HTMLVideoElement, ts: number) => any; close: () => void } | null = null;
    let renderer: THREE.WebGLRenderer | null = null;

    setTrackingState("initializing");
    setErrorMsg(null);

    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera API is not supported in this browser or context (requires HTTPS).");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        onEventRef.current?.("camera_permission_granted", { engine: "clothing_3d_pose" });

        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;
        video.srcObject = stream;
        await video.play();

        // Initialize Three.js transparent WebGL overlay
        const width = canvas.clientWidth || 640;
        const height = canvas.clientHeight || 480;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.05, 50);
        camera.position.set(0, 0, 2.2);

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
        renderer.setSize(width, height, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        scene.add(new THREE.AmbientLight(0xffffff, 1.1));
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
        keyLight.position.set(1.5, 2.5, 3);
        scene.add(keyLight);

        // Load Rigged Garment GLB + map humanoid skeleton
        const garmentPivot = new THREE.Group();
        scene.add(garmentPivot);

        const gltf = await new Promise<any>((resolve, reject) => {
          const loader = new GLTFLoader();
          loader.setCrossOrigin("anonymous");
          loader.load(glbUrl, resolve, undefined, reject);
        });
        if (cancelled) return;

        const root = gltf.scene as THREE.Object3D;
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        root.position.sub(center);
        const normScale = 1.0 / maxDim;
        root.scale.multiplyScalar(normScale);
        garmentPivot.add(root);
        garmentPivot.visible = false;

        // Collect all bones in loaded rigged garment
        const boneNodes: THREE.Object3D[] = [];
        const boneByName = new Map<string, THREE.Object3D>();
        root.traverse((obj) => {
          if ((obj as THREE.Bone).isBone || obj.type === "Bone") {
            boneNodes.push(obj);
            if (obj.name) boneByName.set(obj.name, obj);
          }
        });
        const { mappedBones } = mapBoneNames(Array.from(boneByName.keys()));
        const boneMap: Partial<Record<CanonicalBoneSlot, THREE.Object3D>> = {};
        for (const [slot, boneName] of Object.entries(mappedBones) as Array<[CanonicalBoneSlot, string]>) {
          const node = boneByName.get(boneName);
          if (node) boneMap[slot] = node;
        }
        onEventRef.current?.("asset_loaded", { engine: "clothing_3d_pose", mappedBones: Object.keys(boneMap).length });

        // Initialize MediaPipe Pose Landmarker (GPU with automatic CPU fallback)
        const vision = await import("@mediapipe/tasks-vision");
        if (cancelled) return;
        const fileset = await vision.FilesetResolver.forVisionTasks(WASM_BASE_URL);
        try {
          poseLandmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: "GPU" },
            runningMode: "VIDEO",
            numPoses: 1,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          });
        } catch {
          poseLandmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: POSE_MODEL_URL, delegate: "CPU" },
            runningMode: "VIDEO",
            numPoses: 1,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          });
        }
        if (cancelled) {
          poseLandmarker.close();
          return;
        }

        setTrackingState("detecting");
        onEventRef.current?.("tracking_initialized", { engine: "clothing_3d_pose" });

        const smoother = new BodyLandmarkSmoother(0.35);
        const worldSmoother = new BodyLandmarkSmoother(0.35);
        let lastVideoTime = -1;
        let frameCount = 0;
        let fpsTick = performance.now();
        let lastState: TrackingState = "detecting";

        const tick = () => {
          if (cancelled || !renderer || !poseLandmarker || !videoRef.current || !canvasRef.current) return;
          rafId = requestAnimationFrame(tick);

          const v = videoRef.current;
          if (v.readyState < 2 || v.currentTime === lastVideoTime) return;
          lastVideoTime = v.currentTime;

          const cw = canvasRef.current.clientWidth || 640;
          const ch = canvasRef.current.clientHeight || 480;
          if (canvasRef.current.width !== cw || canvasRef.current.height !== ch) {
            camera.aspect = cw / ch;
            camera.updateProjectionMatrix();
            renderer.setSize(cw, ch, false);
          }

          const result = poseLandmarker.detectForVideo(v, performance.now());
          const rawNorm = result?.landmarks?.[0];
          const rawWorld = result?.worldLandmarks?.[0];

          if (rawNorm && rawNorm.length >= 25) {
            const smoothedNorm = smoother.smooth(rawNorm);
            const smoothedWorld = rawWorld ? worldSmoother.smooth(rawWorld) : undefined;
            const ok = retargetPoseToGarment({
              garmentRoot: garmentPivot,
              boneMap,
              normLandmarks: smoothedNorm,
              worldLandmarks: smoothedWorld,
              viewportWidth: cw,
              viewportHeight: ch,
              camera,
              calibration: calibrationRef.current,
            });
            garmentPivot.visible = ok;
            const nextState: TrackingState = ok ? "tracking" : "temporarily_lost";
            if (nextState !== lastState) {
              lastState = nextState;
              setTrackingState(nextState);
            }
          } else {
            garmentPivot.visible = false;
            if (lastState !== "temporarily_lost") {
              lastState = "temporarily_lost";
              setTrackingState("temporarily_lost");
            }
          }

          renderer.render(scene, camera);

          if (debugOverlay) {
            frameCount += 1;
            const now = performance.now();
            if (now - fpsTick >= 1000) {
              setFps(Math.round((frameCount * 1000) / (now - fpsTick)));
              frameCount = 0;
              fpsTick = now;
            }
          }
        };

        rafId = requestAnimationFrame(tick);
      } catch (err: unknown) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to initialize Clothing Live AR.";
        if (/permission|denied|notallowed/i.test(msg)) {
          onEventRef.current?.("camera_permission_denied", { error: msg });
        } else {
          onEventRef.current?.("tryon_failed", { error: msg, engine: "clothing_3d_pose" });
        }
        setErrorMsg(msg);
        setTrackingState("unavailable");
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      stopCamera();
      try {
        poseLandmarker?.close();
        renderer?.dispose();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [consentGiven, facing, glbUrl, debugOverlay]);

  const handleSnapshot = () => {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c) return;
    const out = document.createElement("canvas");
    out.width = c.width || 640;
    out.height = c.height || 480;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    if (facing === "user") {
      ctx.translate(out.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0, out.width, out.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(c, 0, 0, out.width, out.height);
    const dataUrl = out.toDataURL("image/png");
    onEventRef.current?.("tryon_completed", { mode: "clothing_3d_live_snapshot" });
    onSnapshot?.(dataUrl);
  };

  if (!consentGiven) {
    return (
      <div className="min-h-[480px] h-full w-full flex items-center justify-center bg-[#0B1220] text-white p-6">
        <div className="max-w-md w-full rounded-2xl bg-[#111827] border border-white/10 p-6 sm:p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#155EEF]/20 text-[#60A5FA] grid place-items-center mx-auto">
            <Camera size={24} aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-[20px] font-bold text-white">{productName}</h2>
          <p className="mt-2 text-[14px] text-slate-300 leading-relaxed">
            Allow camera access for real-time 3D body-tracked garment try-on. Pose detection runs locally in your browser—your camera feed is never recorded or uploaded.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-[12px] text-slate-400">
            <ShieldCheck size={14} className="text-[#60A5FA]" aria-hidden="true" />
            <span>MediaPipe Pose Landmarker + Three.js 3D Skeleton</span>
          </div>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setConsentGiven(true)}
              className="min-h-[44px] w-full rounded-lg bg-[#155EEF] hover:bg-[#0647D9] text-white text-[14px] font-semibold px-5 py-2.5 transition-colors"
            >
              Enable Camera &amp; Start 3D Clothing AR
            </button>
            {onFallbackToPhoto && (
              <button
                type="button"
                onClick={onFallbackToPhoto}
                className="min-h-[44px] w-full rounded-lg border border-white/15 hover:bg-white/5 text-slate-200 text-[13px] font-medium px-4 py-2 transition-colors"
              >
                Use AI Photo Try-On instead
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[520px] bg-black overflow-hidden">
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover ${facing === "user" ? "-scale-x-100" : ""}`}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      <div className="absolute top-0 left-0 right-0 z-20 p-4 flex items-center justify-between gap-2 pointer-events-none">
        <div
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium"
          style={{ background: overlayColor, color: fontColor }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{
              background:
                trackingState === "tracking"
                  ? "#10B981"
                  : trackingState === "unavailable"
                    ? "#EF4444"
                    : accentColor,
            }}
          />
          <span>
            {trackingState === "tracking"
              ? "3D Body Tracking Active"
              : trackingState === "temporarily_lost"
                ? "Step back so shoulders & hips are visible"
                : trackingState === "unavailable"
                  ? "Unavailable"
                  : "Loading Pose & 3D Garment…"}
          </span>
          {debugOverlay && fps !== null && <span className="opacity-75">· {fps} FPS</span>}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto min-h-[40px] px-3.5 rounded-full text-[12px] font-semibold"
            style={{ background: overlayColor, color: fontColor }}
          >
            Close
          </button>
        )}
      </div>

      {trackingState !== "unavailable" && (
        <div className="absolute bottom-5 left-0 right-0 z-20 flex items-center justify-center gap-4 px-4">
          <button
            type="button"
            onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}
            aria-label="Switch camera"
            className="w-12 h-12 rounded-full grid place-items-center"
            style={{ background: overlayColor, color: fontColor }}
          >
            <SwitchCamera size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleSnapshot}
            aria-label="Capture preview"
            className="w-16 h-16 rounded-full grid place-items-center bg-white text-[#111111] shadow-xl border-4"
            style={{ borderColor: accentColor }}
          >
            <Aperture size={26} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setConsentGiven(false)}
            aria-label="Stop camera"
            className="h-12 px-4 rounded-full text-[12px] font-semibold"
            style={{ background: overlayColor, color: fontColor }}
          >
            Stop
          </button>
        </div>
      )}

      {trackingState === "unavailable" && errorMsg && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-6 text-center">
          <div className="max-w-sm rounded-2xl bg-[#111827] border border-white/10 p-6 text-white">
            <AlertCircle size={32} className="mx-auto text-red-400" aria-hidden="true" />
            <h3 className="mt-3 text-[16px] font-semibold">Camera or pose tracking unavailable</h3>
            <p className="mt-2 text-[13px] text-slate-300">{errorMsg}</p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setConsentGiven(false);
                  setTimeout(() => setConsentGiven(true), 50);
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] text-white text-[13px] font-semibold px-4"
              >
                <RefreshCw size={14} aria-hidden="true" /> Retry Camera
              </button>
              {onFallbackToPhoto && (
                <button
                  type="button"
                  onClick={onFallbackToPhoto}
                  className="min-h-[44px] rounded-lg border border-white/15 text-slate-200 text-[13px] font-medium px-4"
                >
                  Use AI Photo Try-On Instead
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showBranding && (
        <div className="absolute bottom-2 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[10px] text-white/80">
          <img src="/easibie-icon.svg" alt="" className="w-3 h-3 rounded-[2px]" />
          <span>Powered by Easibie</span>
        </div>
      )}
    </div>
  );
}

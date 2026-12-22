import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Aperture, Camera, RefreshCw, ShieldCheck, SwitchCamera } from "lucide-react";
import type { ArCalibrationProfile, ArCategory, ArSubtype, TrackingState } from "@/lib/ar/types";

interface Live2DCameraEngineProps {
  category: Exclude<ArCategory, "furniture">;
  subtype?: ArSubtype;
  overlayUrl: string;
  productName: string;
  calibration?: ArCalibrationProfile | null;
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

const FINGER_JOINTS: Record<"index" | "middle" | "ring" | "pinky", [number, number]> = {
  index: [5, 6],
  middle: [9, 10],
  ring: [13, 14],
  pinky: [17, 18],
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getCoverTransform(vw: number, vh: number, cw: number, ch: number) {
  const scale = Math.max(cw / vw, ch / vh);
  const drawW = vw * scale;
  const drawH = vh * scale;
  const offsetX = (cw - drawW) / 2;
  const offsetY = (ch - drawH) / 2;
  return { scale, drawW, drawH, offsetX, offsetY };
}

function mapLandmarkToCanvas(
  pt: { x: number; y: number },
  vw: number,
  vh: number,
  cw: number,
  ch: number,
  mirrored: boolean,
): [number, number] {
  const { drawW, drawH, offsetX, offsetY } = getCoverTransform(vw, vh, cw, ch);
  const nx = mirrored ? 1 - pt.x : pt.x;
  return [offsetX + nx * drawW, offsetY + pt.y * drawH];
}

export function Live2DCameraEngine({
  category,
  subtype,
  overlayUrl,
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
}: Live2DCameraEngineProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const calibrationRef = useRef(calibration);
  calibrationRef.current = calibration;
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  const [consentGiven, setConsentGiven] = useState(false);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [trackingState, setTrackingState] = useState<TrackingState>("initializing");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fps, setFps] = useState<number | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (!consentGiven) return;
    let cancelled = false;
    let rafId = 0;
    let faceLandmarker: any = null;
    let handLandmarker: any = null;
    let poseLandmarker: any = null;

    const smoothed = {
      x: 0,
      y: 0,
      w: 0,
      h: 0,
      angle: 0,
      x2: 0,
      y2: 0,
      w2: 0,
      h2: 0,
      angle2: 0,
      initialized: false,
      initialized2: false,
    };

    const overlayImg = new Image();
    overlayImg.crossOrigin = "anonymous";
    let imageReady = false;
    overlayImg.onload = () => {
      imageReady = true;
      if (!cancelled) onEventRef.current?.("asset_loaded", { category, subtype });
    };
    overlayImg.onerror = () => {
      if (!cancelled) {
        setErrorMsg("Failed to load transparent 2D overlay image.");
        setTrackingState("unavailable");
      }
    };
    overlayImg.src = overlayUrl;

    setTrackingState("initializing");
    setErrorMsg(null);

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera API is unavailable on this browser.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.setAttribute("playsinline", "true");
        video.muted = true;
        await video.play().catch(() => {});

        onEventRef.current?.("camera_permission_granted", { category, subtype });

        const vision = await import("@mediapipe/tasks-vision");
        const { FilesetResolver, FaceLandmarker, HandLandmarker, PoseLandmarker } = vision;
        const wasmRoot = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm";
        const fileset = await FilesetResolver.forVisionTasks(wasmRoot);
        if (cancelled) return;

        // Initialize ONLY the landmarker needed for this category/subtype
        if (category === "eyewear" || (category === "jewellery" && (subtype === "earrings" || !subtype))) {
          faceLandmarker = await FaceLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numFaces: 1,
          }).catch(() =>
            FaceLandmarker.createFromOptions(fileset, {
              baseOptions: {
                modelAssetPath:
                  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
              },
              runningMode: "VIDEO",
              numFaces: 1,
            }),
          );
        } else if (category === "jewellery" && (subtype === "ring" || subtype === "watch" || subtype === "bracelet")) {
          handLandmarker = await HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numHands: 2,
          }).catch(() =>
            HandLandmarker.createFromOptions(fileset, {
              baseOptions: {
                modelAssetPath:
                  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
              },
              runningMode: "VIDEO",
              numHands: 2,
            }),
          );
        } else if (category === "jewellery" && subtype === "necklace") {
          poseLandmarker = await PoseLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
              delegate: "GPU",
            },
            runningMode: "VIDEO",
            numPoses: 1,
          }).catch(() =>
            PoseLandmarker.createFromOptions(fileset, {
              baseOptions: {
                modelAssetPath:
                  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
              },
              runningMode: "VIDEO",
              numPoses: 1,
            }),
          );
        }

        if (cancelled) return;
        setTrackingState("detecting");
        onEventRef.current?.("tracking_initialized", { category, subtype });

        let lastVideoTime = -1;
        let frameCount = 0;
        let lastFpsTick = performance.now();

        const drawOverlay = (
          ctx: CanvasRenderingContext2D,
          cx: number,
          cy: number,
          w: number,
          h: number,
          angle: number,
          opacity: number,
          flipX = false,
        ) => {
          ctx.save();
          ctx.globalAlpha = Math.max(0.1, Math.min(1, opacity));
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          if (flipX) ctx.scale(-1, 1);
          ctx.drawImage(overlayImg, -w / 2, -h / 2, w, h);
          ctx.restore();
        };

        const tick = () => {
          if (cancelled) return;
          rafId = requestAnimationFrame(tick);

          const canvas = canvasRef.current;
          if (!canvas || !video || video.readyState < 2 || !video.videoWidth) return;

          const rect = canvas.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetW = Math.max(1, Math.round(rect.width * dpr));
          const targetH = Math.max(1, Math.round(rect.height * dpr));
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          const vw = video.videoWidth;
          const vh = video.videoHeight;
          const cw = canvas.width;
          const ch = canvas.height;
          const mirrored = facing === "user";

          // Draw video frame with cover scaling
          const { drawW, drawH, offsetX, offsetY } = getCoverTransform(vw, vh, cw, ch);
          ctx.save();
          if (mirrored) {
            ctx.translate(cw, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, cw - offsetX - drawW, offsetY, drawW, drawH);
          } else {
            ctx.drawImage(video, offsetX, offsetY, drawW, drawH);
          }
          ctx.restore();

          if (!imageReady) return;
          if (video.currentTime === lastVideoTime) return;
          lastVideoTime = video.currentTime;

          const nowMs = performance.now();
          if (debugOverlay) {
            frameCount++;
            if (nowMs - lastFpsTick >= 1000) {
              setFps(Math.round((frameCount * 1000) / (nowMs - lastFpsTick)));
              frameCount = 0;
              lastFpsTick = nowMs;
            }
          }

          const cal = calibrationRef.current;
          const imgAspect = overlayImg.naturalHeight / Math.max(1, overlayImg.naturalWidth);
          const smoothAlpha = 0.35;
          let foundTarget = false;

          if (faceLandmarker) {
            const res = faceLandmarker.detectForVideo(video, nowMs);
            const lm = res?.faceLandmarks?.[0];
            if (lm && lm.length >= 468) {
              foundTarget = true;
              if (category === "eyewear") {
                const eye = cal?.eyewear;
                const leftOuter = mapLandmarkToCanvas(lm[33], vw, vh, cw, ch, mirrored);
                const rightOuter = mapLandmarkToCanvas(lm[263], vw, vh, cw, ch, mirrored);
                const bridge = mapLandmarkToCanvas(lm[168], vw, vh, cw, ch, mirrored);

                const eyeSpan = Math.hypot(rightOuter[0] - leftOuter[0], rightOuter[1] - leftOuter[1]);
                const angle =
                  Math.atan2(rightOuter[1] - leftOuter[1], rightOuter[0] - leftOuter[0]) +
                  ((eye?.rotationDeg ?? 0) * Math.PI) / 180;
                const userScale = (eye?.scale ?? cal?.transform?.scale2d ?? 1) * ((eye?.frameWidthMm ?? 138) / 138);
                const w = eyeSpan * 1.48 * userScale;
                const h = w * imgAspect;
                const cx = bridge[0] + (eye?.offsetX ?? 0) * eyeSpan;
                const cy = bridge[1] + ((eye?.offsetY ?? 0) + (eye?.depthOffset ?? 0) * 0.25) * eyeSpan;

                if (!smoothed.initialized) {
                  Object.assign(smoothed, { x: cx, y: cy, w, h, angle, initialized: true });
                } else {
                  smoothed.x = lerp(smoothed.x, cx, smoothAlpha);
                  smoothed.y = lerp(smoothed.y, cy, smoothAlpha);
                  smoothed.w = lerp(smoothed.w, w, smoothAlpha);
                  smoothed.h = lerp(smoothed.h, h, smoothAlpha);
                  smoothed.angle = lerp(smoothed.angle, angle, smoothAlpha);
                }
                drawOverlay(ctx, smoothed.x, smoothed.y, smoothed.w, smoothed.h, smoothed.angle, eye?.opacity ?? 0.96);
              } else {
                // Earrings
                const jw = cal?.jewellery;
                const side = jw?.earringSide ?? "both";
                const leftEar = mapLandmarkToCanvas(lm[177], vw, vh, cw, ch, mirrored);
                const rightEar = mapLandmarkToCanvas(lm[401], vw, vh, cw, ch, mirrored);
                const leftEye = mapLandmarkToCanvas(lm[33], vw, vh, cw, ch, mirrored);
                const rightEye = mapLandmarkToCanvas(lm[263], vw, vh, cw, ch, mirrored);
                const faceSpan = Math.hypot(rightEye[0] - leftEye[0], rightEye[1] - leftEye[1]);
                const headAngle =
                  Math.atan2(rightEye[1] - leftEye[1], rightEye[0] - leftEye[0]) +
                  ((jw?.rotationDeg ?? 0) * Math.PI) / 180;
                const w = faceSpan * 0.24 * (jw?.scale ?? 1);
                const h = w * imgAspect;

                if (side !== "right") {
                  const lx = leftEar[0] + (jw?.offsetX ?? 0) * faceSpan;
                  const ly = leftEar[1] + h * 0.35 + (jw?.offsetY ?? 0) * faceSpan;
                  if (!smoothed.initialized) {
                    Object.assign(smoothed, { x: lx, y: ly, w, h, angle: headAngle, initialized: true });
                  } else {
                    smoothed.x = lerp(smoothed.x, lx, smoothAlpha);
                    smoothed.y = lerp(smoothed.y, ly, smoothAlpha);
                    smoothed.w = lerp(smoothed.w, w, smoothAlpha);
                    smoothed.h = lerp(smoothed.h, h, smoothAlpha);
                    smoothed.angle = lerp(smoothed.angle, headAngle, smoothAlpha);
                  }
                  drawOverlay(ctx, smoothed.x, smoothed.y, smoothed.w, smoothed.h, smoothed.angle, jw?.opacity ?? 0.96);
                }
                if (side !== "left") {
                  const rx = rightEar[0] - (jw?.offsetX ?? 0) * faceSpan;
                  const ry = rightEar[1] + h * 0.35 + (jw?.offsetY ?? 0) * faceSpan;
                  if (!smoothed.initialized2) {
                    Object.assign(smoothed, { x2: rx, y2: ry, w2: w, h2: h, angle2: headAngle, initialized2: true });
                  } else {
                    smoothed.x2 = lerp(smoothed.x2, rx, smoothAlpha);
                    smoothed.y2 = lerp(smoothed.y2, ry, smoothAlpha);
                    smoothed.w2 = lerp(smoothed.w2, w, smoothAlpha);
                    smoothed.h2 = lerp(smoothed.h2, h, smoothAlpha);
                    smoothed.angle2 = lerp(smoothed.angle2, headAngle, smoothAlpha);
                  }
                  drawOverlay(ctx, smoothed.x2, smoothed.y2, smoothed.w2, smoothed.h2, smoothed.angle2, jw?.opacity ?? 0.96, true);
                }
              }
            }
          } else if (handLandmarker) {
            const res = handLandmarker.detectForVideo(video, nowMs);
            const hands = res?.landmarks ?? [];
            const jw = cal?.jewellery;
            const preferredSide = jw?.handSide ?? "any";
            let chosenIdx = 0;
            if (preferredSide !== "any" && res?.handednesses?.length) {
              const match = res.handednesses.findIndex(
                (h: any) => h?.[0]?.categoryName?.toLowerCase() === preferredSide,
              );
              if (match >= 0) chosenIdx = match;
            }
            const lm = hands[chosenIdx];
            if (lm && lm.length >= 21) {
              foundTarget = true;
              if (subtype === "ring") {
                const [jA, jB] = FINGER_JOINTS[jw?.finger ?? "ring"];
                const pA = mapLandmarkToCanvas(lm[jA], vw, vh, cw, ch, mirrored);
                const pB = mapLandmarkToCanvas(lm[jB], vw, vh, cw, ch, mirrored);
                const idxMcp = mapLandmarkToCanvas(lm[5], vw, vh, cw, ch, mirrored);
                const midMcp = mapLandmarkToCanvas(lm[9], vw, vh, cw, ch, mirrored);
                const knuckleSpan = Math.hypot(midMcp[0] - idxMcp[0], midMcp[1] - idxMcp[1]);

                const cx = (pA[0] + pB[0]) / 2 + (jw?.offsetX ?? 0) * knuckleSpan;
                const cy = (pA[1] + pB[1]) / 2 + (jw?.offsetY ?? 0) * knuckleSpan;
                const angle =
                  Math.atan2(pB[1] - pA[1], pB[0] - pA[0]) +
                  Math.PI / 2 +
                  ((jw?.rotationDeg ?? 0) * Math.PI) / 180;
                const w = knuckleSpan * 0.85 * (jw?.scale ?? 1) * ((jw?.ringSizeMm ?? 18) / 18);
                const h = w * imgAspect;
                if (!smoothed.initialized) {
                  Object.assign(smoothed, { x: cx, y: cy, w, h, angle, initialized: true });
                } else {
                  smoothed.x = lerp(smoothed.x, cx, smoothAlpha);
                  smoothed.y = lerp(smoothed.y, cy, smoothAlpha);
                  smoothed.w = lerp(smoothed.w, w, smoothAlpha);
                  smoothed.h = lerp(smoothed.h, h, smoothAlpha);
                  smoothed.angle = lerp(smoothed.angle, angle, smoothAlpha);
                }
                drawOverlay(ctx, smoothed.x, smoothed.y, smoothed.w, smoothed.h, smoothed.angle, jw?.opacity ?? 0.96);
              } else {
                // Watch / Bracelet around wrist landmark 0
                const wrist = mapLandmarkToCanvas(lm[0], vw, vh, cw, ch, mirrored);
                const midMcp = mapLandmarkToCanvas(lm[9], vw, vh, cw, ch, mirrored);
                const idxMcp = mapLandmarkToCanvas(lm[5], vw, vh, cw, ch, mirrored);
                const pinkyMcp = mapLandmarkToCanvas(lm[17], vw, vh, cw, ch, mirrored);
                const palmSpan = Math.hypot(pinkyMcp[0] - idxMcp[0], pinkyMcp[1] - idxMcp[1]);

                const angle =
                  Math.atan2(midMcp[1] - wrist[1], midMcp[0] - wrist[0]) +
                  Math.PI / 2 +
                  ((jw?.rotationDeg ?? 0) * Math.PI) / 180;
                const w = palmSpan * 0.95 * (jw?.scale ?? 1) * ((jw?.wristWidthMm ?? 60) / 60);
                const h = w * imgAspect;
                const cx = wrist[0] + (jw?.offsetX ?? 0) * palmSpan;
                const cy = wrist[1] + (jw?.offsetY ?? 0) * palmSpan;

                if (!smoothed.initialized) {
                  Object.assign(smoothed, { x: cx, y: cy, w, h, angle, initialized: true });
                } else {
                  smoothed.x = lerp(smoothed.x, cx, smoothAlpha);
                  smoothed.y = lerp(smoothed.y, cy, smoothAlpha);
                  smoothed.w = lerp(smoothed.w, w, smoothAlpha);
                  smoothed.h = lerp(smoothed.h, h, smoothAlpha);
                  smoothed.angle = lerp(smoothed.angle, angle, smoothAlpha);
                }
                drawOverlay(ctx, smoothed.x, smoothed.y, smoothed.w, smoothed.h, smoothed.angle, jw?.opacity ?? 0.96);
              }
            }
          } else if (poseLandmarker) {
            const res = poseLandmarker.detectForVideo(video, nowMs);
            const lm = res?.landmarks?.[0];
            if (lm && lm.length >= 13) {
              foundTarget = true;
              const jw = cal?.jewellery;
              const lSh = mapLandmarkToCanvas(lm[11], vw, vh, cw, ch, mirrored);
              const rSh = mapLandmarkToCanvas(lm[12], vw, vh, cw, ch, mirrored);
              const shSpan = Math.hypot(rSh[0] - lSh[0], rSh[1] - lSh[1]);
              const angle =
                Math.atan2(rSh[1] - lSh[1], rSh[0] - lSh[0]) + ((jw?.rotationDeg ?? 0) * Math.PI) / 180;

              const w = shSpan * (jw?.necklaceWidthRatio ?? 0.52) * (jw?.scale ?? 1);
              const h = w * imgAspect;
              const lengthDrop = shSpan * ((jw?.necklaceLengthRatio ?? 0.14) - 0.1);
              const cx = (lSh[0] + rSh[0]) / 2 + (jw?.offsetX ?? 0) * shSpan;
              const cy = (lSh[1] + rSh[1]) / 2 + lengthDrop + (jw?.offsetY ?? 0) * shSpan;

              if (!smoothed.initialized) {
                Object.assign(smoothed, { x: cx, y: cy, w, h, angle, initialized: true });
              } else {
                smoothed.x = lerp(smoothed.x, cx, smoothAlpha);
                smoothed.y = lerp(smoothed.y, cy, smoothAlpha);
                smoothed.w = lerp(smoothed.w, w, smoothAlpha);
                smoothed.h = lerp(smoothed.h, h, smoothAlpha);
                smoothed.angle = lerp(smoothed.angle, angle, smoothAlpha);
              }
              drawOverlay(ctx, smoothed.x, smoothed.y, smoothed.w, smoothed.h, smoothed.angle, jw?.opacity ?? 0.96);
            }
          }

          setTrackingState(foundTarget ? "tracking" : "temporarily_lost");
        };

        rafId = requestAnimationFrame(tick);
      } catch (err: unknown) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Camera or tracking failed to initialize.";
        if (/permission|denied|notallowed/i.test(msg)) {
          onEventRef.current?.("camera_permission_denied", { error: msg });
        } else {
          onEventRef.current?.("tryon_failed", { error: msg });
        }
        setErrorMsg(msg);
        setTrackingState("unavailable");
      }
    })();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      stopCamera();
      try {
        faceLandmarker?.close?.();
        handLandmarker?.close?.();
        poseLandmarker?.close?.();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [consentGiven, facing, category, subtype, overlayUrl, debugOverlay, stopCamera]);

  const handleSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    onSnapshot?.(url);
    onEvent?.("tryon_completed", { mode: "live_2d", category, subtype });
  };

  if (!consentGiven) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-[480px] h-full w-full bg-[#0B1220] text-white p-6 text-center">
        <div className="max-w-md rounded-2xl bg-white/5 border border-white/10 p-7 backdrop-blur-md">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-[#155EEF]/20 border border-[#155EEF]/40 flex items-center justify-center">
            <Camera size={26} className="text-[#60A5FA]" aria-hidden="true" />
          </div>
          <h3 className="text-[18px] font-semibold tracking-tight">Live 2D Camera Try-On</h3>
          <p className="mt-2 text-[13px] text-slate-300 leading-relaxed">
            Preview <strong>{productName}</strong> in real time using local browser landmark tracking.
          </p>
          <div className="mt-4 flex items-start gap-2.5 text-left rounded-xl bg-white/5 border border-white/10 p-3 text-[12px] text-slate-300">
            <ShieldCheck size={16} className="text-[#10B981] shrink-0 mt-0.5" aria-hidden="true" />
            <span>Your camera video stays in your browser and is never uploaded or recorded.</span>
          </div>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setConsentGiven(true)}
              className="w-full min-h-[44px] rounded-xl font-semibold text-[14px] text-white shadow-lg transition hover:opacity-95"
              style={{ background: accentColor }}
            >
              Enable Camera for Live Try-On
            </button>
            {onFallbackToPhoto && (
              <button
                type="button"
                onClick={onFallbackToPhoto}
                className="w-full min-h-[44px] rounded-xl border border-white/15 bg-white/5 text-[13px] font-medium text-slate-200 hover:bg-white/10"
              >
                Use AI Photo Try-On Instead
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[520px] bg-black overflow-hidden select-none">
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas ref={canvasRef} className="w-full h-full min-h-[520px] block" />

      {/* Top Status Pill */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-20 pointer-events-none">
        <div
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium backdrop-blur-md"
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
              ? "Live 2D Tracking"
              : trackingState === "temporarily_lost"
                ? "Target lost — center in frame"
                : trackingState === "unavailable"
                  ? "Unavailable"
                  : "Initializing tracker…"}
          </span>
          {debugOverlay && fps !== null && <span className="opacity-75">· {fps} FPS</span>}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="pointer-events-auto min-h-[40px] px-3.5 rounded-full text-[12px] font-semibold"
            style={{ background: overlayColor, color: fontColor }}
          >
            Close
          </button>
        )}
      </div>

      {/* Bottom Controls */}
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
            onClick={() => {
              stopCamera();
              setConsentGiven(false);
            }}
            aria-label="Stop camera"
            className="h-12 px-4 rounded-full text-[12px] font-semibold"
            style={{ background: overlayColor, color: fontColor }}
          >
            Stop
          </button>
        </div>
      )}

      {/* Error State */}
      {trackingState === "unavailable" && errorMsg && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 p-6 text-center">
          <div className="max-w-sm rounded-2xl bg-[#111827] border border-white/10 p-6 text-white">
            <AlertCircle size={32} className="mx-auto text-red-400" aria-hidden="true" />
            <h3 className="mt-3 text-[16px] font-semibold">Camera or tracking unavailable</h3>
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

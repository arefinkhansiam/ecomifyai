import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, SwitchCamera, Aperture, AlertCircle, ShieldCheck } from "lucide-react";
import type { AssetManifest } from "@tryonit/core";
import type { TryOnEngine } from "@tryonit/web";
import type { TrackingState } from "@/lib/ar/types";

interface LiveTrackingEngineProps {
  manifest: AssetManifest;
  productName: string;
  accentColor?: string;
  overlayColor?: string;
  fontColor?: string;
  showBranding?: boolean;
  debugOverlay?: boolean;
  diagnostics?: {
    detectedUnit?: string;
    unitScaleFactor?: number;
    normalizedExtent?: number[];
    warnings?: string[];
  };
  performanceMode?: "auto" | "quality" | "balanced" | "battery";
  onEvent?: (eventType: string, metadata?: Record<string, unknown>) => void;
  onSnapshot?: (dataUrl: string) => void;
  onFallbackToPhoto?: () => void;
  onClose?: () => void;
}

export function LiveTrackingEngine({
  manifest,
  productName,
  accentColor = "#155EEF",
  overlayColor = "rgba(17,17,17,0.72)",
  fontColor = "#FFFFFF",
  showBranding = true,
  debugOverlay = false,
  diagnostics,
  performanceMode = "auto",
  onEvent,
  onSnapshot,
  onFallbackToPhoto,
  onClose,
}: LiveTrackingEngineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<TryOnEngine | null>(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const frameStatsRef = useRef<{ count: number; lastTick: number }>({ count: 0, lastTick: 0 });

  const [trackingState, setTrackingState] = useState<TrackingState>("initializing");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fps, setFps] = useState<number | null>(null);
  const [consentGiven, setConsentGiven] = useState(false);

  useEffect(() => {
    if (!consentGiven) return;
    let cancelled = false;
    const host = containerRef.current;
    if (!host) return;

    setTrackingState("initializing");
    setErrorMsg(null);
    frameStatsRef.current = { count: 0, lastTick: performance.now() };

    let engine: TryOnEngine | null = null;
    const unsubs: Array<() => void> = [];

    (async () => {
      try {
        const { createTryOnEngine } = await import("@tryonit/web");
        if (cancelled || !host) return;

        engine = createTryOnEngine({
          container: host,
          camera: { facing: "user" },
          performance: performanceMode,
          fit: "cover",
          debug: debugOverlay,
          onFrame: debugOverlay
            ? () => {
                if (cancelled) return;
                const stats = frameStatsRef.current;
                stats.count += 1;
                const now = performance.now();
                const elapsed = now - stats.lastTick;
                if (elapsed >= 1000) {
                  setFps(Math.round((stats.count * 1000) / elapsed));
                  stats.count = 0;
                  stats.lastTick = now;
                }
              }
            : undefined,
        });

        engineRef.current = engine;

        unsubs.push(
          engine.on("assetLoaded", () => {
            if (!cancelled) onEventRef.current?.("asset_loaded", { assetType: manifest.type });
          }),
          engine.on("statusChange", ({ status }) => {
            if (cancelled) return;
            if (status === "running") {
              setTrackingState((prev) => (prev === "tracking" ? "tracking" : "detecting"));
              onEventRef.current?.("camera_permission_granted");
              onEventRef.current?.("tracking_initialized", { assetType: manifest.type });
            } else if (status === "error") {
              setTrackingState("unavailable");
            }
          }),
          engine.on("faceFound", () => !cancelled && setTrackingState("tracking")),
          engine.on("faceLost", () => !cancelled && setTrackingState("temporarily_lost")),
          engine.on("handFound", () => !cancelled && setTrackingState("tracking")),
          engine.on("handLost", () => !cancelled && setTrackingState("temporarily_lost")),
          engine.on("bodyFound", () => !cancelled && setTrackingState("tracking")),
          engine.on("bodyLost", () => !cancelled && setTrackingState("temporarily_lost")),
          engine.on("error", (err) => {
            if (cancelled) return;
            const msg = err?.message || "Camera or tracking failed to initialize.";
            const codeStr = String(err?.code ?? "");
            if (/permission|denied|notallowed/i.test(msg) || codeStr === "CAMERA_PERMISSION_DENIED") {
              onEventRef.current?.("camera_permission_denied", { error: msg });
            } else {
              onEventRef.current?.("tryon_failed", { error: msg, code: err?.code });
            }
            setErrorMsg(msg);
            setTrackingState("unavailable");
          }),
        );

        await engine.setAsset(manifest);
        if (cancelled) {
          engine.destroy();
          return;
        }

        await engine.start();
        if (cancelled) {
          engine.destroy();
          return;
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Failed to load Live AR runtime.";
        setErrorMsg(msg);
        setTrackingState("unavailable");
        onEventRef.current?.("tryon_failed", { error: msg });
      }
    })();

    return () => {
      cancelled = true;
      unsubs.forEach((unsub) => {
        try {
          unsub();
        } catch {
          // Ignore listener cleanup errors
        }
      });
      try {
        engineRef.current?.destroy();
        engine?.destroy();
      } catch {
        // Ignore cleanup errors on unmount
      }
      engineRef.current = null;
    };
  }, [consentGiven, manifest, debugOverlay, performanceMode]);

  const handleSnapshot = async () => {
    try {
      const engine = engineRef.current;
      if (engine) {
        const blob = await engine.capture({ type: "image/png", quality: 0.92 });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            onEvent?.("tryon_completed", { mode: "live_ar_snapshot", assetType: manifest.type });
            onSnapshot?.(reader.result);
          }
        };
        reader.readAsDataURL(blob);
        return;
      }
      const canvas = containerRef.current?.querySelector("canvas");
      if (canvas) {
        const dataUrl = canvas.toDataURL("image/png");
        onEvent?.("tryon_completed", { mode: "live_ar_snapshot", assetType: manifest.type });
        onSnapshot?.(dataUrl);
      }
    } catch {
      // Ignore capture errors on unsupported contexts
    }
  };

  const handleFlip = async () => {
    try {
      await engineRef.current?.switchCamera();
    } catch {
      // Single-camera devices ignore flip
    }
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
            Allow camera access to preview this product in real time. All face, hand, and pose
            tracking runs locally in your browser—your live camera feed is not recorded or uploaded.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-[12px] text-slate-400">
            <ShieldCheck size={14} className="text-[#60A5FA]" aria-hidden="true" />
            <span>On-device MediaPipe + WebGL processing</span>
          </div>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setConsentGiven(true)}
              className="min-h-[44px] w-full rounded-lg bg-[#155EEF] hover:bg-[#0647D9] text-white text-[14px] font-semibold px-5 py-2.5 transition-colors"
            >
              Enable Camera & Start Live AR
            </button>
            {onFallbackToPhoto && (
              <button
                type="button"
                onClick={onFallbackToPhoto}
                className="min-h-[44px] w-full rounded-lg border border-white/15 hover:bg-white/5 text-slate-200 text-[13px] font-medium px-4 py-2 transition-colors"
              >
                Upload a photo instead
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full min-h-[520px] bg-black overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* Top HUD */}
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
              ? "Live Tracking"
              : trackingState === "temporarily_lost"
                ? "Target lost — center in frame"
                : trackingState === "unavailable"
                  ? "Unavailable"
                  : "Initializing AR…"}
          </span>
          {debugOverlay && fps !== null && <span className="opacity-75">· {fps} FPS</span>}
        </div>

        {debugOverlay && diagnostics && (
          <div className="pointer-events-none hidden sm:flex flex-col rounded-lg bg-black/75 px-2.5 py-1.5 text-[10px] text-slate-200 backdrop-blur-md">
            <span>
              Type: {manifest.type} · Unit: {diagnostics.detectedUnit ?? "mm"} · Scale:{" "}
              {diagnostics.unitScaleFactor ?? 1}×
            </span>
            {diagnostics.normalizedExtent && (
              <span>
                Extent: {diagnostics.normalizedExtent.map((n) => n.toFixed(1)).join("×")} mm
              </span>
            )}
          </div>
        )}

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

      {/* Bottom Controls */}
      {trackingState !== "unavailable" && (
        <div className="absolute bottom-5 left-0 right-0 z-20 flex items-center justify-center gap-4 px-4">
          <button
            type="button"
            onClick={handleFlip}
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
                  Use Photo Upload Instead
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

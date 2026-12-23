import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Camera, UploadCloud, Sparkles, AlertTriangle, Loader2 } from "lucide-react";
import type {
  ArCalibrationProfile,
  ArCategory,
  ArSubtype,
  CategoryExperienceDecision,
  DeviceCapabilities,
  DimensionsCm,
} from "@/lib/ar/types";
import {
  decideCategoryExperience,
  detectDeviceCapabilities,
  validateClothingAnchors,
} from "@/lib/ar/capabilities";
import { buildTryOnItManifest, resolveCategory } from "@/lib/ar/runtime-adapter";
import { LiveTrackingEngine } from "./LiveTrackingEngine";
import { Live2DCameraEngine } from "./Live2DCameraEngine";

interface CustomerTryOnRuntimeProps {
  productId: string;
  productName: string;
  arMode?: string | null;
  arSubtype?: string | null;
  imageUrl?: string | null;
  overlayUrl?: string | null;
  dimensionsCm?: DimensionsCm;
  calibration?: ArCalibrationProfile | null;
  liveEnabled?: boolean;
  aiEnabled?: boolean;
  accentColor?: string;
  overlayColor?: string;
  fontColor?: string;
  showBranding?: boolean;
  debugOverlay?: boolean;
  onClose?: () => void;
  onRenderPhotoFallback?: () => React.ReactNode;
}

export function CustomerTryOnRuntime({
  productId,
  productName,
  arMode,
  arSubtype,
  imageUrl,
  overlayUrl,
  calibration,
  liveEnabled = true,
  aiEnabled = true,
  accentColor = "#155EEF",
  overlayColor = "rgba(17,17,17,0.72)",
  fontColor = "#FFFFFF",
  showBranding = true,
  debugOverlay = false,
  onClose,
  onRenderPhotoFallback,
}: CustomerTryOnRuntimeProps) {
  const sessionIdRef = useRef<string>(
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
  );

  const [caps, setCaps] = useState<DeviceCapabilities | null>(null);
  const [decision, setDecision] = useState<CategoryExperienceDecision | null>(null);
  const [forcedMode, setForcedMode] = useState<"live" | "photo" | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const resolved = useMemo(
    () => resolveCategory(arMode, arSubtype),
    [arMode, arSubtype],
  );

  const effectiveOverlayUrl = overlayUrl || imageUrl || null;

  const emitEvent = useCallback(
    (eventType: string, metadata?: Record<string, unknown>) => {
      fetch("/api/public/ar-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          sessionId: sessionIdRef.current,
          eventType,
          metadata: { category: resolved.category, subtype: resolved.subtype, ...(metadata ?? {}) },
        }),
        keepalive: true,
      }).catch(() => {});
    },
    [productId, resolved.category, resolved.subtype],
  );

  const clothingAnchorsKey = useMemo(
    () => JSON.stringify(calibration?.clothingAnchors ?? null),
    [calibration?.clothingAnchors],
  );
  const hasValidAnchors = useMemo(
    () => validateClothingAnchors(calibration?.clothingAnchors),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clothingAnchorsKey],
  );

  useEffect(() => {
    let active = true;
    emitEvent("tryon_started");

    detectDeviceCapabilities().then((detected) => {
      if (!active) return;
      setCaps(detected);
      const dec = decideCategoryExperience(resolved.category as ArCategory, detected, {
        hasImage: !!imageUrl,
        hasTransparentOverlay: !!effectiveOverlayUrl,
        hasClothingAnchors: hasValidAnchors,
        liveEnabled,
        aiEnabled,
      });
      setDecision(dec);
    });

    return () => {
      active = false;
      emitEvent("tryon_exited");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, resolved.category, imageUrl, effectiveOverlayUrl, hasValidAnchors, liveEnabled, aiEnabled]);

  const clothingManifest = useMemo(
    () =>
      resolved.category === "clothing"
        ? buildTryOnItManifest({
            id: productId,
            name: productName,
            category: resolved.category,
            subtype: resolved.subtype as ArSubtype | undefined,
            imageUrl,
            overlayUrl: effectiveOverlayUrl,
            calibration,
          })
        : null,
    [productId, productName, resolved.category, resolved.subtype, imageUrl, effectiveOverlayUrl, calibration],
  );

  if (!caps || !decision) {
    return (
      <div className="min-h-[480px] h-full w-full flex flex-col items-center justify-center bg-[#0B1220] text-white p-6">
        <Loader2 className="animate-spin text-[#60A5FA]" size={28} aria-hidden="true" />
        <p className="mt-3 text-[13px] text-slate-300">Preparing try-on experience…</p>
      </div>
    );
  }

  // Snapshot preview overlay
  if (snapshotUrl) {
    return (
      <div className="relative w-full h-full min-h-[520px] bg-black flex flex-col items-center justify-center p-4">
        <img
          src={snapshotUrl}
          alt={`Try-on snapshot of ${productName}`}
          className="max-h-[75vh] w-auto rounded-xl object-contain"
        />
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={() => setSnapshotUrl(null)}
            className="min-h-[44px] rounded-lg border border-white/20 bg-white/10 px-4 text-[13px] font-medium text-white"
          >
            Back to Live Try-On
          </button>
          <a
            href={snapshotUrl}
            download={`${productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-tryon.png`}
            className="min-h-[44px] inline-flex items-center rounded-lg bg-[#155EEF] px-4 text-[13px] font-medium text-white"
          >
            Download Image
          </a>
        </div>
      </div>
    );
  }

  const canLive2D =
    decision.mode === "live_2d" &&
    (resolved.category === "clothing" ? clothingManifest !== null : !!effectiveOverlayUrl);

  const activeIsLive = forcedMode === "live" || (forcedMode === null && canLive2D);

  if (activeIsLive && resolved.category === "clothing" && clothingManifest) {
    return (
      <div className="relative w-full h-full min-h-[520px] flex flex-col">
        {aiEnabled && onRenderPhotoFallback && (
          <div className="bg-[#111827] border-b border-white/10 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-white">
            <span className="inline-flex items-center gap-1.5">
              <Camera size={13} className="text-[#60A5FA]" aria-hidden="true" />
              <span>Live 2D Garment Overlay (Pose-Tracked)</span>
            </span>
            <button
              type="button"
              onClick={() => setForcedMode("photo")}
              className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-medium"
            >
              <Sparkles size={12} aria-hidden="true" /> Switch to AI Photo Try-On
            </button>
          </div>
        )}
        <div className="flex-1">
          <LiveTrackingEngine
            manifest={clothingManifest}
            productName={productName}
            accentColor={accentColor}
            overlayColor={overlayColor}
            fontColor={fontColor}
            showBranding={showBranding}
            debugOverlay={debugOverlay}
            onEvent={emitEvent}
            onSnapshot={(url) => setSnapshotUrl(url)}
            onFallbackToPhoto={aiEnabled && onRenderPhotoFallback ? () => setForcedMode("photo") : undefined}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  if (
    activeIsLive &&
    (resolved.category === "eyewear" || resolved.category === "jewellery") &&
    effectiveOverlayUrl
  ) {
    return (
      <div className="relative w-full h-full min-h-[520px] flex flex-col">
        {aiEnabled && onRenderPhotoFallback && (
          <div className="bg-[#111827] border-b border-white/10 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-white">
            <span className="inline-flex items-center gap-1.5">
              <Camera size={13} className="text-[#60A5FA]" aria-hidden="true" />
              <span>
                Live 2D {resolved.category === "eyewear" ? "Eyewear" : resolved.subtype || "Jewellery"} Camera Try-On
              </span>
            </span>
            <button
              type="button"
              onClick={() => setForcedMode("photo")}
              className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-medium"
            >
              <Sparkles size={12} aria-hidden="true" /> Switch to AI Photo Try-On
            </button>
          </div>
        )}
        <div className="flex-1">
          <Live2DCameraEngine
            category={resolved.category}
            subtype={resolved.subtype}
            overlayUrl={effectiveOverlayUrl}
            productName={productName}
            calibration={calibration}
            accentColor={accentColor}
            overlayColor={overlayColor}
            fontColor={fontColor}
            showBranding={showBranding}
            debugOverlay={debugOverlay}
            onEvent={emitEvent}
            onSnapshot={(url) => setSnapshotUrl(url)}
            onFallbackToPhoto={aiEnabled && onRenderPhotoFallback ? () => setForcedMode("photo") : undefined}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  // Primary AI Photo Try-On (and Furniture room placement)
  if (aiEnabled && onRenderPhotoFallback) {
    return (
      <div className="relative w-full h-full min-h-[520px] flex flex-col">
        <div className="bg-[#111827] border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-white">
          <span className="inline-flex items-center gap-1.5">
            <UploadCloud size={13} className="text-[#60A5FA]" aria-hidden="true" />
            <span>
              {resolved.category === "furniture"
                ? "AI Room Placement — Upload or capture a room photo"
                : "AI Photo Try-On"}
            </span>
          </span>
          {canLive2D && (
            <button
              type="button"
              onClick={() => setForcedMode("live")}
              className="inline-flex items-center gap-1 rounded-md bg-[#155EEF] px-2.5 py-1 text-[11px] font-medium"
            >
              <Camera size={12} aria-hidden="true" /> Switch to Live 2D Camera
            </button>
          )}
        </div>
        <div className="flex-1">{onRenderPhotoFallback()}</div>
      </div>
    );
  }

  return (
    <div className="min-h-[480px] flex items-center justify-center bg-[#0B1220] text-white p-6 text-center">
      <div className="max-w-sm">
        <AlertTriangle size={32} className="mx-auto text-amber-400" aria-hidden="true" />
        <h3 className="mt-3 text-[16px] font-semibold text-white">Try-on unavailable</h3>
        <p className="mt-2 text-[13px] text-slate-300">{decision.reason}</p>
      </div>
    </div>
  );
}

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
import { getDefaultPlacementProfile } from "@/lib/ar/furniture-alignment";
import { normalizeAssetUnits, type UnitNormalizationResult } from "@/lib/ar/unit-normalization";
import { validateGlbBuffer } from "@/lib/ar/validation";
import { LiveTrackingEngine } from "./LiveTrackingEngine";
import { FurnitureModelViewer } from "./FurnitureModelViewer";
import { ClothingLiveAREngine } from "./ClothingLiveAREngine";
import type { ClothingRigClassification } from "@/lib/ar/clothing-rig";
import type { ClothingCalibrationParams } from "@/lib/ar/pose-retargeter";

interface CustomerTryOnRuntimeProps {
  productId: string;
  productName: string;
  arMode?: string | null;
  arSubtype?: string | null;
  imageUrl?: string | null;
  glbUrl?: string | null;
  usdzUrl?: string | null;
  clothingRigStatus?: ClothingRigClassification | null;
  clothingCalibration?: ClothingCalibrationParams;
  dimensionsCm?: DimensionsCm;
  calibration?: ArCalibrationProfile | null;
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
  glbUrl,
  usdzUrl,
  clothingRigStatus,
  clothingCalibration,
  dimensionsCm,
  calibration,
  accentColor = "#155EEF",
  overlayColor = "rgba(17,17,17,0.72)",
  fontColor = "#FFFFFF",
  showBranding = true,
  debugOverlay = false,
  onClose,
  onRenderPhotoFallback,
}: CustomerTryOnRuntimeProps) {
  const sessionIdRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
  );

  const [caps, setCaps] = useState<DeviceCapabilities | null>(null);
  const [decision, setDecision] = useState<CategoryExperienceDecision | null>(null);
  const [forcedMode, setForcedMode] = useState<"live" | "photo" | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [runtimeUnitNorm, setRuntimeUnitNorm] = useState<UnitNormalizationResult | null>(null);

  const resolved = useMemo(
    () => resolveCategory(arMode, arSubtype),
    [arMode, arSubtype],
  );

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
  const hasRiggedGlb = Boolean(glbUrl && clothingRigStatus === "RIGGED_COMPATIBLE");

  useEffect(() => {
    let active = true;
    emitEvent("tryon_started");

    detectDeviceCapabilities().then((detected) => {
      if (!active) return;
      setCaps(detected);
      const dec = decideCategoryExperience(resolved.category as ArCategory, detected, {
        hasGlb: !!glbUrl,
        hasUsdz: !!usdzUrl,
        hasImage: !!imageUrl,
        hasClothingAnchors: hasValidAnchors,
        hasRiggedGlb,
      });
      setDecision(dec);
    });

    return () => {
      active = false;
      emitEvent("tryon_exited");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, resolved.category, glbUrl, usdzUrl, imageUrl, hasValidAnchors, hasRiggedGlb]);

  // Inspect eyewear/jewellery GLB bounds once if unitScaleFactor was not already persisted
  useEffect(() => {
    if (
      (resolved.category !== "eyewear" && resolved.category !== "jewellery") ||
      !glbUrl ||
      calibration?.unitScaleFactor != null
    ) {
      setRuntimeUnitNorm(null);
      return;
    }
    let cancelled = false;
    fetch(glbUrl)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((buf) => {
        if (cancelled) return;
        const val = validateGlbBuffer(buf, resolved.category);
        const norm = normalizeAssetUnits({
          category: resolved.category,
          subtype: resolved.subtype,
          boundingBoxSize: val.boundingBox?.size,
          explicitUnit: calibration?.assetUnit,
          alreadyNormalized: calibration?.alreadyNormalized,
          eyewear: calibration?.eyewear,
          jewellery: calibration?.jewellery,
          dimensionsCm: dimensionsCm ?? calibration?.dimensionsCm,
        });
        setRuntimeUnitNorm(norm);
      })
      .catch(() => {
        if (!cancelled) setRuntimeUnitNorm(null);
      });
    return () => {
      cancelled = true;
    };
  }, [
    glbUrl,
    resolved.category,
    resolved.subtype,
    calibration?.unitScaleFactor,
    calibration?.assetUnit,
    calibration?.alreadyNormalized,
    calibration?.eyewear,
    calibration?.jewellery,
    calibration?.dimensionsCm,
    dimensionsCm,
  ]);

  const effectiveCalibration = useMemo<ArCalibrationProfile | null>(() => {
    if (!calibration && !runtimeUnitNorm) return null;
    if (calibration?.unitScaleFactor != null) return calibration;
    if (!runtimeUnitNorm) return calibration ?? null;
    return {
      productId,
      category: resolved.category,
      subtype: resolved.subtype as ArSubtype | undefined,
      anchorType: calibration?.anchorType ?? "default",
      transform: calibration?.transform ?? { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
      dimensionsCm: calibration?.dimensionsCm ?? dimensionsCm,
      eyewear: calibration?.eyewear,
      jewellery: calibration?.jewellery,
      clothingAnchors: calibration?.clothingAnchors,
      assetUnit: runtimeUnitNorm.detectedUnit,
      unitScaleFactor: runtimeUnitNorm.unitScaleFactor,
      status: calibration?.status ?? "published",
      versionNumber: calibration?.versionNumber ?? 1,
    };
  }, [calibration, runtimeUnitNorm, productId, resolved.category, resolved.subtype, dimensionsCm]);

  const manifest = useMemo(
    () =>
      buildTryOnItManifest({
        id: productId,
        name: productName,
        category: resolved.category,
        subtype: resolved.subtype as ArSubtype | undefined,
        imageUrl,
        glbUrl,
        usdzUrl,
        calibration: effectiveCalibration,
      }),
    [productId, productName, resolved.category, resolved.subtype, imageUrl, glbUrl, usdzUrl, effectiveCalibration],
  );

  if (!caps || !decision) {
    return (
      <div className="min-h-[480px] h-full w-full flex flex-col items-center justify-center bg-[#0B1220] text-white p-6">
        <Loader2 className="animate-spin text-[#60A5FA]" size={28} aria-hidden="true" />
        <p className="mt-3 text-[13px] text-slate-300">Checking device AR capabilities…</p>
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
            Back to Live AR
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

  // Furniture 3D + WebXR/QuickLook/SceneViewer
  if (
    resolved.category === "furniture" &&
    (decision.mode === "model_viewer_ar" || decision.mode === "model_viewer_3d") &&
    forcedMode !== "photo"
  ) {
    return (
      <div className="relative w-full h-full min-h-[520px] flex flex-col">
        <FurnitureModelViewer
          glbUrl={glbUrl}
          usdzUrl={usdzUrl}
          posterUrl={imageUrl}
          productName={productName}
          dimensionsCm={dimensionsCm}
          placementProfile={
            calibration?.placementProfile ?? getDefaultPlacementProfile(resolved.subtype)
          }
          scaleMultiplier={calibration?.transform?.scale?.[0] ?? 1}
          arSupported={decision.mode === "model_viewer_ar"}
          onEvent={emitEvent}
        />
        {onRenderPhotoFallback && (
          <div className="bg-white border-t border-[#E8EBF0] px-5 py-2.5 flex items-center justify-between text-[12px]">
            <span className="text-[#595959]">Want to preview in a saved room photo instead?</span>
            <button
              type="button"
              onClick={() => setForcedMode("photo")}
              className="font-semibold text-[#155EEF] hover:underline"
            >
              Switch to Room Photo Mode
            </button>
          </div>
        )}
      </div>
    );
  }

  // Clothing deterministic priority:
  // Priority 1: Mode A Live 2D Overlay (when valid 2D calibration anchors exist)
  const canLive2D = decision.mode === "live_2d" && manifest !== null;
  const activeIsLive =
    forcedMode === "live" || (forcedMode === null && (canLive2D || (decision.mode === "live_3d" && manifest !== null)));

  if (activeIsLive && manifest) {
    return (
      <div className="relative w-full h-full min-h-[520px] flex flex-col">
        {resolved.category === "clothing" && onRenderPhotoFallback && (
          <div className="bg-[#111827] border-b border-white/10 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-white">
            <span className="inline-flex items-center gap-1.5">
              <Camera size={13} className="text-[#60A5FA]" aria-hidden="true" />
              <span>Mode A: Live 2D Body-Aligned Overlay</span>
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
            manifest={manifest}
            productName={productName}
            accentColor={accentColor}
            overlayColor={overlayColor}
            fontColor={fontColor}
            showBranding={showBranding}
            debugOverlay={debugOverlay}
            diagnostics={
              runtimeUnitNorm || effectiveCalibration?.unitScaleFactor
                ? {
                    detectedUnit: runtimeUnitNorm?.detectedUnit ?? effectiveCalibration?.assetUnit,
                    unitScaleFactor: runtimeUnitNorm?.unitScaleFactor ?? effectiveCalibration?.unitScaleFactor,
                    normalizedExtent: runtimeUnitNorm?.normalizedExtent,
                    warnings: runtimeUnitNorm?.warnings,
                  }
                : undefined
            }
            onEvent={emitEvent}
            onSnapshot={(url) => setSnapshotUrl(url)}
            onFallbackToPhoto={onRenderPhotoFallback ? () => setForcedMode("photo") : undefined}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  // Priority 2: 3D Rigged Live AR (when RIGGED_COMPATIBLE GLB exists and Priority 1 did not activate)
  if (
    resolved.category === "clothing" &&
    hasRiggedGlb &&
    glbUrl &&
    caps.hasCameraApi &&
    caps.hasWebGL &&
    forcedMode !== "photo"
  ) {
    return (
      <div className="relative w-full h-full min-h-[520px] flex flex-col">
        {onRenderPhotoFallback && (
          <div className="bg-[#111827] border-b border-white/10 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-white">
            <span className="inline-flex items-center gap-1.5">
              <Camera size={13} className="text-[#10B981]" aria-hidden="true" />
              <span>Live 3D Body-Tracked Clothing AR</span>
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
          <ClothingLiveAREngine
            glbUrl={glbUrl}
            productName={productName}
            calibration={clothingCalibration}
            accentColor={accentColor}
            overlayColor={overlayColor}
            fontColor={fontColor}
            showBranding={showBranding}
            debugOverlay={debugOverlay}
            onEvent={emitEvent}
            onSnapshot={(url) => setSnapshotUrl(url)}
            onFallbackToPhoto={onRenderPhotoFallback ? () => setForcedMode("photo") : undefined}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  // Fallback / Mode B (AI Photo Try-On)
  if (onRenderPhotoFallback) {
    return (
      <div className="relative w-full h-full min-h-[520px] flex flex-col">
        <div className="bg-[#111827] border-b border-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-white">
          <span className="inline-flex items-center gap-1.5">
            <UploadCloud size={13} className="text-[#60A5FA]" aria-hidden="true" />
            <span>
              {resolved.category === "clothing"
                ? "Mode B: AI Photo Try-On (Static Generated Image)"
                : decision.reason}
            </span>
          </span>
          {(canLive2D || hasRiggedGlb) && (
            <button
              type="button"
              onClick={() => setForcedMode("live")}
              className="inline-flex items-center gap-1 rounded-md bg-[#155EEF] px-2.5 py-1 text-[11px] font-medium"
            >
              <Camera size={12} aria-hidden="true" /> Switch to Live AR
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
        <h3 className="mt-3 text-[16px] font-semibold">Experience unavailable</h3>
        <p className="mt-2 text-[13px] text-slate-300">{decision.reason}</p>
      </div>
    </div>
  );
}

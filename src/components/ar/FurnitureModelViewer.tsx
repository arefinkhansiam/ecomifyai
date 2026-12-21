import { useEffect, useState } from "react";
import { Box, Smartphone, Ruler } from "lucide-react";
import type { DimensionsCm } from "@/lib/ar/types";

interface FurnitureModelViewerProps {
  glbUrl?: string | null;
  usdzUrl?: string | null;
  posterUrl?: string | null;
  productName: string;
  dimensionsCm?: DimensionsCm;
  arSupported: boolean;
  onEvent?: (eventType: string, metadata?: Record<string, unknown>) => void;
}

export function FurnitureModelViewer({
  glbUrl,
  usdzUrl,
  posterUrl,
  productName,
  dimensionsCm,
  arSupported,
  onEvent,
}: FurnitureModelViewerProps) {
  const [loaded, setLoaded] = useState(false);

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
    return () => {
      mounted = false;
    };
  }, [glbUrl, onEvent]);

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
            ar-scale="fixed"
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
      </div>

      {/* Bottom info & platform AR guidance */}
      <div className="bg-white border-t border-[#E8EBF0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-[13px] text-[#111111]">
          <span className="font-semibold">{productName}</span>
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
              ? "Tap the AR icon in the viewer to place in your room (WebXR / Scene Viewer / Quick Look)."
              : "Drag to rotate, scroll to zoom. Open on an AR-capable mobile browser for room placement."}
          </span>
        </div>
      </div>
    </div>
  );
}

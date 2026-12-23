import { useState } from "react";
import { Columns2, Maximize2, Minimize2, SlidersHorizontal, Sparkles } from "lucide-react";

interface BeforeAfterCompareProps {
  beforeUrl: string;
  afterUrl: string;
  productName: string;
}

export function BeforeAfterCompare({ beforeUrl, afterUrl, productName }: BeforeAfterCompareProps) {
  const [viewMode, setViewMode] = useState<"slider" | "side_by_side" | "toggle">("slider");
  const [sliderPct, setSliderPct] = useState(50);
  const [showOriginal, setShowOriginal] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-50 bg-black flex flex-col p-4"
          : "relative w-full h-full flex flex-col bg-black"
      }
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 px-2 text-white">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium">
          <Sparkles size={12} className="text-[#60A5FA]" />
          <span>AI-generated preview · Compare with original photo</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setViewMode("slider")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                viewMode === "slider" ? "bg-white text-black font-semibold" : "text-white/80"
              }`}
            >
              <SlidersHorizontal size={11} /> Slider
            </button>
            <button
              type="button"
              onClick={() => setViewMode("side_by_side")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 ${
                viewMode === "side_by_side" ? "bg-white text-black font-semibold" : "text-white/80"
              }`}
            >
              <Columns2 size={11} /> Side-by-Side
            </button>
            <button
              type="button"
              onClick={() => setViewMode("toggle")}
              className={`rounded-md px-2.5 py-1 ${
                viewMode === "toggle" ? "bg-white text-black font-semibold" : "text-white/80"
              }`}
            >
              Toggle
            </button>
          </div>
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"
          >
            {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Comparison Stage */}
      <div className="relative flex-1 min-h-[300px] overflow-hidden rounded-xl bg-black flex items-center justify-center">
        {viewMode === "side_by_side" ? (
          <div className="grid grid-cols-2 gap-2 w-full h-full p-2">
            <div className="relative flex items-center justify-center bg-[#0B1220] rounded-lg overflow-hidden">
              <span className="absolute top-2 left-2 z-10 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white">
                Before (Original)
              </span>
              <img src={beforeUrl} alt="Original photo" className="max-h-full max-w-full object-contain" />
            </div>
            <div className="relative flex items-center justify-center bg-[#0B1220] rounded-lg overflow-hidden">
              <span className="absolute top-2 left-2 z-10 rounded bg-[#155EEF] px-2 py-0.5 text-[10px] font-semibold text-white">
                After (AI Try-On)
              </span>
              <img src={afterUrl} alt={`AI preview of ${productName}`} className="max-h-full max-w-full object-contain" />
            </div>
          </div>
        ) : viewMode === "toggle" ? (
          <div
            onClick={() => setShowOriginal((s) => !s)}
            className="relative w-full h-full flex items-center justify-center cursor-pointer"
          >
            <span className="absolute top-3 left-3 z-10 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-white">
              {showOriginal ? "Original Photo (Tap for AI Result)" : "AI Try-On Result (Tap for Original)"}
            </span>
            <img
              src={showOriginal ? beforeUrl : afterUrl}
              alt={showOriginal ? "Original" : `AI preview of ${productName}`}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center select-none">
            {/* After image (full) */}
            <img
              src={afterUrl}
              alt={`AI preview of ${productName}`}
              className="max-h-full max-w-full object-contain pointer-events-none"
            />
            {/* Before image (clipped) */}
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
            >
              <img src={beforeUrl} alt="Original photo" className="max-h-full max-w-full object-contain" />
            </div>
            {/* Divider line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
              style={{ left: `${sliderPct}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center shadow">
                ↔
              </div>
            </div>
            <span className="absolute top-3 left-3 rounded bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white">
              Before
            </span>
            <span className="absolute top-3 right-3 rounded bg-[#155EEF] px-2 py-0.5 text-[10px] font-semibold text-white">
              After (AI)
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={sliderPct}
              onChange={(e) => setSliderPct(Number(e.target.value))}
              aria-label="Before and after comparison slider"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
            />
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Columns2, Maximize2, Minimize2, SlidersHorizontal, Sparkles } from "lucide-react";

interface BeforeAfterCompareProps {
  beforeUrl: string;
  afterUrl: string;
  productName: string;
  accentColor?: string;
  enabledModes?: {
    slider?: boolean;
    sideBySide?: boolean;
    toggle?: boolean;
  };
  extraActions?: React.ReactNode;
}

export function BeforeAfterCompare({
  beforeUrl,
  afterUrl,
  productName,
  accentColor = "#155EEF",
  enabledModes,
  extraActions,
}: BeforeAfterCompareProps) {
  const allowSlider = enabledModes?.slider !== false;
  const allowSide = enabledModes?.sideBySide !== false;
  const allowToggle = enabledModes?.toggle !== false;

  const initialMode: "slider" | "side_by_side" | "toggle" = allowSlider
    ? "slider"
    : allowSide
      ? "side_by_side"
      : "toggle";

  const [viewMode, setViewMode] = useState<"slider" | "side_by_side" | "toggle">(initialMode);
  const [sliderPct, setSliderPct] = useState(50);
  const [showOriginal, setShowOriginal] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-50 bg-[#09090B] flex flex-col p-4 sm:p-6"
          : "w-full flex flex-col bg-white rounded-2xl border border-[#E4E4E7] overflow-hidden"
      }
    >
      {/* External Toolbar — completely outside the image frames */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b ${
          fullscreen
            ? "border-white/15 bg-[#111115] text-white rounded-t-xl"
            : "border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B]"
        }`}
      >
        <div className="flex items-center gap-2 text-[11.5px] font-medium">
          <Sparkles size={13} style={{ color: accentColor }} />
          <span>
            {viewMode === "slider"
              ? "Before (Left) vs After AI (Right)"
              : viewMode === "side_by_side"
                ? "Side-by-Side Comparison"
                : showOriginal
                  ? "Showing: Original Photo"
                  : "Showing: AI Try-On"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className={`inline-flex rounded-lg p-0.5 text-[11px] ${
              fullscreen ? "bg-white/10" : "bg-[#E4E4E7]/70"
            }`}
          >
            {allowSlider && (
              <button
                type="button"
                onClick={() => setViewMode("slider")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                  viewMode === "slider"
                    ? "bg-white text-[#09090B] font-semibold shadow-xs"
                    : fullscreen
                      ? "text-white/80"
                      : "text-[#52525B]"
                }`}
              >
                <SlidersHorizontal size={11} /> Slider
              </button>
            )}
            {allowSide && (
              <button
                type="button"
                onClick={() => setViewMode("side_by_side")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                  viewMode === "side_by_side"
                    ? "bg-white text-[#09090B] font-semibold shadow-xs"
                    : fullscreen
                      ? "text-white/80"
                      : "text-[#52525B]"
                }`}
              >
                <Columns2 size={11} /> Side-by-Side
              </button>
            )}
            {allowToggle && (
              <button
                type="button"
                onClick={() => setViewMode("toggle")}
                className={`rounded-md px-2.5 py-1 transition ${
                  viewMode === "toggle"
                    ? "bg-white text-[#09090B] font-semibold shadow-xs"
                    : fullscreen
                      ? "text-white/80"
                      : "text-[#52525B]"
                }`}
              >
                Toggle
              </button>
            )}
          </div>

          {extraActions}

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            className={`rounded-lg p-1.5 transition ${
              fullscreen
                ? "bg-white/10 text-white hover:bg-white/20"
                : "border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5]"
            }`}
          >
            {fullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Image Comparison Stage — zero overlapping text labels inside image frames */}
      <div
        className={`p-3 sm:p-4 ${
          fullscreen ? "flex-1 flex items-center justify-center overflow-auto" : "bg-[#F8FAFC]"
        }`}
      >
        {viewMode === "side_by_side" ? (
          <div className={`grid grid-cols-2 gap-3 w-full ${fullscreen ? "max-w-5xl" : ""}`}>
            <div className="space-y-1.5">
              <div
                className={`text-[11px] font-semibold uppercase tracking-wider ${
                  fullscreen ? "text-white/75" : "text-[#52525B]"
                }`}
              >
                Before (Original)
              </div>
              <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-[#E4E4E7] bg-[#F1F5F9]">
                <img
                  src={beforeUrl}
                  alt="Original shopper photo"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: fullscreen ? "#93C5FD" : accentColor }}
              >
                After (AI Try-On)
              </div>
              <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-[#E4E4E7] bg-[#F1F5F9]">
                <img
                  src={afterUrl}
                  alt={`AI preview of ${productName}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        ) : viewMode === "toggle" ? (
          <div className={`w-full mx-auto space-y-2.5 ${fullscreen ? "max-w-lg" : "max-w-md"}`}>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-[11.5px] font-semibold ${
                  fullscreen ? "text-white" : "text-[#09090B]"
                }`}
              >
                {showOriginal ? "Original Photo" : `AI Try-On — ${productName}`}
              </span>
              <button
                type="button"
                onClick={() => setShowOriginal((s) => !s)}
                style={{ background: accentColor }}
                className="rounded-lg px-3 py-1 text-[11.5px] font-semibold text-white"
              >
                {showOriginal ? "Switch to AI Result" : "Switch to Original"}
              </button>
            </div>
            <div
              onClick={() => setShowOriginal((s) => !s)}
              className="relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-[#E4E4E7] bg-[#F1F5F9] cursor-pointer"
            >
              <img
                src={showOriginal ? beforeUrl : afterUrl}
                alt={showOriginal ? "Original photo" : `AI preview of ${productName}`}
                className="w-full h-full object-cover object-top transition-opacity duration-200"
              />
            </div>
          </div>
        ) : (
          <div className={`w-full mx-auto space-y-2 ${fullscreen ? "max-w-xl" : ""}`}>
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className={fullscreen ? "text-white/80" : "text-[#52525B]"}>Before</span>
              <span style={{ color: fullscreen ? "#93C5FD" : accentColor }}>After (AI)</span>
            </div>
            <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-[#E4E4E7] bg-[#F1F5F9] select-none">
              {/* After image (full coordinate frame) */}
              <img
                src={afterUrl}
                alt={`AI preview of ${productName}`}
                className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
              />
              {/* Before image (exact same coordinate frame, clipped horizontally) */}
              <img
                src={beforeUrl}
                alt="Original photo"
                className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
              />
              {/* Draggable Divider Line & Circular Handle */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)] pointer-events-none"
                style={{ left: `${sliderPct}%` }}
              >
                <div
                  style={{ borderColor: accentColor }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white border-2 text-[#09090B] text-[11px] font-bold flex items-center justify-center shadow-md"
                >
                  ↔
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPct}
                onChange={(e) => setSliderPct(Number(e.target.value))}
                aria-label="Before and after comparison slider"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize touch-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

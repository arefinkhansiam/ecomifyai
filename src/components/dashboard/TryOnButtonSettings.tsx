import { Copy, ExternalLink, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";

export type ButtonPlacement =
  | "near_image"
  | "below_title"
  | "near_size"
  | "near_cart"
  | "custom";

export interface TryOnButtonConfig {
  tryonEnabled: boolean;
  aiPhotoEnabled: boolean;
  liveCameraEnabled: boolean;
  buttonLabel: string;
  buttonBgColor: string;
  buttonTextColor: string;
  buttonBorderRadius: number;
  buttonSize: "small" | "medium" | "large";
  buttonWidth: "auto" | "full";
  iconVisible: boolean;
  placement: ButtonPlacement;
  desktopVisible: boolean;
  mobileVisible: boolean;
  linkEnabled: boolean;
  customDestinationUrl?: string;
}

export const DEFAULT_BUTTON_CONFIG: TryOnButtonConfig = {
  tryonEnabled: true,
  aiPhotoEnabled: true,
  liveCameraEnabled: true,
  buttonLabel: "Try On",
  buttonBgColor: "#155EEF",
  buttonTextColor: "#FFFFFF",
  buttonBorderRadius: 10,
  buttonSize: "medium",
  buttonWidth: "auto",
  iconVisible: true,
  placement: "near_cart",
  desktopVisible: true,
  mobileVisible: true,
  linkEnabled: true,
};

const QUICK_LABELS = [
  "Try On",
  "Try It On",
  "Virtual Try-On",
  "See It On Me",
  "Preview On Me",
  "Find My Fit",
];

interface Props {
  config: TryOnButtonConfig;
  onChange: (next: TryOnButtonConfig) => void;
  productId?: string;
  productName?: string;
  isGlobalMode?: boolean;
  hasCustomOverride?: boolean;
  onResetToGlobal?: () => void;
}

export function TryOnButtonSettings({
  config,
  onChange,
  productId,
  productName = "Clothing Item",
  isGlobalMode = false,
  hasCustomOverride = false,
  onResetToGlobal,
}: Props) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://easibie.com";
  const generatedUrl = productId ? `${origin}/ar/view/${productId}` : "";

  const copyLink = () => {
    if (!generatedUrl) return;
    navigator.clipboard.writeText(generatedUrl);
    toast.success("Try-On link copied");
  };

  const pad =
    config.buttonSize === "small"
      ? "8px 16px"
      : config.buttonSize === "large"
        ? "14px 26px"
        : "10px 20px";
  const fs =
    config.buttonSize === "small"
      ? "12.5px"
      : config.buttonSize === "large"
        ? "15px"
        : "13.5px";

  return (
    <div className="space-y-5">
      {/* Status Banner: Global vs Custom Override */}
      {!isGlobalMode && (
        <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[12.5px]">
            <span className="font-semibold text-[#09090B]">
              {hasCustomOverride ? "Has Custom Settings" : "Uses Global Settings"}
            </span>
            <span className="text-[#71717A] ml-2">
              {hasCustomOverride
                ? "This product overrides your storewide button defaults."
                : "Inheriting your Global Defaults from Commerce & Sizing."}
            </span>
          </div>
          {hasCustomOverride && onResetToGlobal && (
            <button
              type="button"
              onClick={onResetToGlobal}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
            >
              <RotateCcw size={12} /> Reset to Global Defaults
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          {/* Step 1: Button Name */}
          <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-3">
            <div className="text-[12.5px] font-semibold text-[#09090B]">1. Button Name</div>
            <input
              value={config.buttonLabel}
              onChange={(e) => onChange({ ...config, buttonLabel: e.target.value })}
              maxLength={36}
              placeholder="Try On"
              className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[13px] font-medium text-[#09090B]"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_LABELS.map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => onChange({ ...config, buttonLabel: lbl })}
                  className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium border ${
                    config.buttonLabel === lbl
                      ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                      : "border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Appearance */}
          <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-3">
            <div className="text-[12.5px] font-semibold text-[#09090B]">2. Button Appearance</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                  Background Color
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] px-2.5 py-1.5">
                  <input
                    type="color"
                    value={config.buttonBgColor}
                    onChange={(e) => onChange({ ...config, buttonBgColor: e.target.value })}
                    className="w-6 h-6 rounded border-0 cursor-pointer"
                  />
                  <input
                    value={config.buttonBgColor}
                    onChange={(e) => onChange({ ...config, buttonBgColor: e.target.value })}
                    className="w-full text-[12.5px] font-mono outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                  Text Color
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] px-2.5 py-1.5">
                  <input
                    type="color"
                    value={config.buttonTextColor}
                    onChange={(e) => onChange({ ...config, buttonTextColor: e.target.value })}
                    className="w-6 h-6 rounded border-0 cursor-pointer"
                  />
                  <input
                    value={config.buttonTextColor}
                    onChange={(e) => onChange({ ...config, buttonTextColor: e.target.value })}
                    className="w-full text-[12.5px] font-mono outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#52525B] mb-1">Size</label>
                <select
                  value={config.buttonSize}
                  onChange={(e) =>
                    onChange({ ...config, buttonSize: e.target.value as any })
                  }
                  className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px]"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#52525B] mb-1">Width</label>
                <select
                  value={config.buttonWidth}
                  onChange={(e) =>
                    onChange({ ...config, buttonWidth: e.target.value as any })
                  }
                  className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px]"
                >
                  <option value="auto">Auto</option>
                  <option value="full">Full Width</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                  Radius ({config.buttonBorderRadius}px)
                </label>
                <input
                  type="range"
                  min={0}
                  max={28}
                  value={config.buttonBorderRadius}
                  onChange={(e) =>
                    onChange({ ...config, buttonBorderRadius: Number(e.target.value) })
                  }
                  className="w-full mt-1.5 accent-[#155EEF]"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[12px] text-[#09090B] cursor-pointer">
              <input
                type="checkbox"
                checked={config.iconVisible}
                onChange={(e) => onChange({ ...config, iconVisible: e.target.checked })}
                className="accent-[#155EEF]"
              />
              Show Try-On sparkle icon inside button
            </label>
          </div>

          {/* Step 3: Placement, Link & Visibility */}
          <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-3">
            <div className="text-[12.5px] font-semibold text-[#09090B]">
              3. Placement, Try-On Link &amp; Visibility
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                Widget Placement
              </label>
              <select
                value={config.placement}
                onChange={(e) =>
                  onChange({ ...config, placement: e.target.value as ButtonPlacement })
                }
                className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12.5px]"
              >
                <option value="near_image">Near the product image</option>
                <option value="below_title">Below the product title</option>
                <option value="near_size">Near the size selector</option>
                <option value="near_cart">Near Add to Cart</option>
                <option value="custom">Custom widget placement</option>
              </select>
            </div>

            {generatedUrl && (
              <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 flex items-center justify-between gap-2">
                <code className="text-[11.5px] font-mono text-[#09090B] truncate">
                  {generatedUrl}
                </code>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={copyLink}
                    className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-[11px] font-medium text-[#09090B]"
                  >
                    <Copy size={11} className="inline mr-1" /> Copy
                  </button>
                  <a
                    href={generatedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md bg-[#155EEF] px-2 py-1 text-[11px] font-medium text-white"
                  >
                    Open <ExternalLink size={11} className="inline ml-0.5" />
                  </a>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[12px] text-[#09090B]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.tryonEnabled}
                  onChange={(e) => onChange({ ...config, tryonEnabled: e.target.checked })}
                  className="accent-[#155EEF]"
                />
                Try-On enabled
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.aiPhotoEnabled}
                  onChange={(e) => onChange({ ...config, aiPhotoEnabled: e.target.checked })}
                  className="accent-[#155EEF]"
                />
                AI Photo Try-On
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.liveCameraEnabled}
                  onChange={(e) => onChange({ ...config, liveCameraEnabled: e.target.checked })}
                  className="accent-[#155EEF]"
                />
                2D Live Camera
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.desktopVisible}
                  onChange={(e) => onChange({ ...config, desktopVisible: e.target.checked })}
                  className="accent-[#155EEF]"
                />
                Show on Desktop
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.mobileVisible}
                  onChange={(e) => onChange({ ...config, mobileVisible: e.target.checked })}
                  className="accent-[#155EEF]"
                />
                Show on Mobile
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.linkEnabled}
                  onChange={(e) => onChange({ ...config, linkEnabled: e.target.checked })}
                  className="accent-[#155EEF]"
                />
                Link active
              </label>
            </div>
          </div>
        </div>

        {/* Right: Live Storefront Button Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 sticky top-20 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Live Storefront Button Preview
            </div>
            <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-3">
              <div className="text-[14px] font-semibold text-[#09090B]">{productName}</div>
              <div className="text-[12px] text-[#71717A]">
                Placement: {config.placement.replace("_", " ")}
              </div>
              {config.tryonEnabled ? (
                <button
                  type="button"
                  style={{
                    background: config.buttonBgColor,
                    color: config.buttonTextColor,
                    borderRadius: `${config.buttonBorderRadius}px`,
                    padding: pad,
                    fontSize: fs,
                    width: config.buttonWidth === "full" ? "100%" : "auto",
                  }}
                  className="inline-flex items-center justify-center gap-2 font-semibold transition hover:opacity-95"
                >
                  {config.iconVisible && <Sparkles size={14} />}
                  <span>{config.buttonLabel || "Try On"}</span>
                </button>
              ) : (
                <div className="rounded-lg border border-dashed border-[#D4D4D8] p-3 text-[12px] text-[#71717A]">
                  Try-On button is currently disabled for this view.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

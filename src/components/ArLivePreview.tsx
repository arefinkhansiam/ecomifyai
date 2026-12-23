import { useState } from "react";
import {
  MobileCustomerTryOn,
  type FeatureVisibilityConfig,
} from "@/components/tryon/MobileCustomerTryOn";
import { BeforeAfterCompare } from "@/components/tryon/BeforeAfterCompare";
import type { ProductSizeChart } from "@/lib/commerce/smart-size";
import {
  Monitor,
  Smartphone,
  Sparkles,
  SplitSquareHorizontal,
  Store,
  Shirt,
  ExternalLink,
  ShieldCheck,
  Ruler,
} from "lucide-react";

export type LivePreviewStage = "tryon" | "compare" | "storefront";

export interface ArLivePreviewProps {
  productId?: string;
  productImage: string | null;
  productName: string;
  brandName?: string | null;
  price?: string | null;
  description?: string | null;
  category?: string;
  subtype?: string | null;
  destinationUrl?: string | null;
  whatsappUrl?: string | null;
  buttonLabel: string;
  buttonBg: string;
  buttonFg: string;
  buttonRadius: number;
  buttonShadow?: boolean;
  accent?: string;
  showBranding: boolean;
  fontFamily?: string;
  storeName?: string | null;
  storeLogoUrl?: string | null;
  isPaidMerchant?: boolean;
  featureVisibility?: FeatureVisibilityConfig;
  beforeAfterModes?: Array<"slider" | "side_by_side" | "toggle">;
  sizeChart?: ProductSizeChart | null;
  sizeGuardEnabled?: boolean;
  defaultCam?: "front" | "back";
  device?: "mobile" | "desktop";
  onDeviceChange?: (device: "mobile" | "desktop") => void;
}

/**
 * Live Preview synchronized with the real Easibie customer-facing components
 * (MobileCustomerTryOn & BeforeAfterCompare) in safe preview mode.
 */
export function ArLivePreview({
  productId = "preview-product",
  productImage,
  productName,
  brandName,
  price,
  description,
  category = "clothing",
  subtype = "top",
  destinationUrl,
  whatsappUrl,
  buttonLabel,
  buttonBg,
  buttonFg,
  buttonRadius,
  buttonShadow = true,
  accent = "#155EEF",
  showBranding,
  fontFamily,
  storeName = "Easibie",
  storeLogoUrl = "/easibie-icon.svg",
  isPaidMerchant = false,
  featureVisibility = {},
  beforeAfterModes = ["slider", "side_by_side", "toggle"],
  sizeChart,
  sizeGuardEnabled = true,
  defaultCam = "front",
  device: controlledDevice,
  onDeviceChange,
}: ArLivePreviewProps) {
  const [internalDevice, setInternalDevice] = useState<"mobile" | "desktop">("mobile");
  const [stage, setStage] = useState<LivePreviewStage>("tryon");

  const device = controlledDevice ?? internalDevice;
  const setDevice = (next: "mobile" | "desktop") => {
    setInternalDevice(next);
    onDeviceChange?.(next);
  };

  const primaryColor = isPaidMerchant && accent ? accent : "#155EEF";
  const fontStack = fontFamily ? `'${fontFamily}', system-ui, sans-serif` : undefined;
  const compareDisabled = featureVisibility.beforeAfter === false;

  return (
    <div className="space-y-4" style={{ fontFamily: fontStack }}>
      {/* Modern Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-2">
        <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setStage("tryon")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
              stage === "tryon" ? "bg-[#155EEF] text-white" : "text-[#52525B] hover:text-[#09090B]"
            }`}
          >
            <Sparkles size={12} /> Try-On
          </button>
          {!compareDisabled && (
            <button
              type="button"
              onClick={() => setStage("compare")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
                stage === "compare" ? "bg-[#155EEF] text-white" : "text-[#52525B] hover:text-[#09090B]"
              }`}
            >
              <SplitSquareHorizontal size={12} /> Before &amp; After
            </button>
          )}
          <button
            type="button"
            onClick={() => setStage("storefront")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
              stage === "storefront" ? "bg-[#155EEF] text-white" : "text-[#52525B] hover:text-[#09090B]"
            }`}
          >
            <Store size={12} /> Storefront
          </button>
        </div>

        <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
              device === "mobile" ? "bg-[#09090B] text-white" : "text-[#52525B] hover:text-[#09090B]"
            }`}
          >
            <Smartphone size={12} /> Mobile
          </button>
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
              device === "desktop" ? "bg-[#09090B] text-white" : "text-[#52525B] hover:text-[#09090B]"
            }`}
          >
            <Monitor size={12} /> Desktop
          </button>
        </div>
      </div>

      {/* Preview Viewport (Non-clickable visual preview) */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/70 p-3 sm:p-5 flex justify-center overflow-hidden">
        {stage === "tryon" && (
          <div
            className={`bg-white border border-[#E4E4E7] shadow-xl overflow-hidden transition-all ${
              device === "mobile"
                ? "w-full max-w-[375px] rounded-[34px] ring-4 ring-[#09090B]/5 max-h-[680px] overflow-y-auto"
                : "w-full rounded-xl max-h-[680px] overflow-y-auto"
            }`}
          >
            {device === "mobile" && (
              <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm pt-2.5 pb-1 flex justify-center border-b border-[#F4F4F5]">
                <div className="w-20 h-1.5 rounded-full bg-[#E4E4E7]" />
              </div>
            )}
            <div className="pointer-events-none select-none">
              <MobileCustomerTryOn
                productId={productId}
                merchantId="preview-merchant"
                productName={productName || "Untitled Product"}
                brandName={brandName}
                category={category}
                subtype={subtype}
                imageUrl={productImage}
                price={price}
                destinationUrl={destinationUrl}
                whatsappUrl={whatsappUrl}
                sizeChart={sizeChart}
                sizeGuardEnabled={sizeGuardEnabled}
                storeName={storeName || "Easibie"}
                storeLogoUrl={storeLogoUrl || "/easibie-icon.svg"}
                isPaidMerchant={isPaidMerchant}
                accentColor={primaryColor}
                fontFamily={fontFamily}
                showBranding={showBranding}
                defaultCam={defaultCam}
                featureVisibility={featureVisibility}
                enabledCompareModes={beforeAfterModes}
                previewMode={true}
                forceMobileLayout={device === "mobile"}
                sessionId="preview-session"
              />
            </div>
          </div>
        )}

        {stage === "compare" && !compareDisabled && (
          <div
            className={`bg-white border border-[#E4E4E7] shadow-xl p-4 transition-all pointer-events-none select-none ${
              device === "mobile" ? "w-full max-w-[375px] rounded-[30px]" : "w-full rounded-xl"
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">
                  Before &amp; After Preview
                </div>
                <div className="text-[13px] font-semibold text-[#09090B] truncate">
                  {productName || "Product"}
                </div>
              </div>
              <span className="rounded-full bg-[#EEF4FF] border border-[#DBEAFE] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#155EEF]">
                {beforeAfterModes.length} modes active
              </span>
            </div>

            {productImage ? (
              <BeforeAfterCompare
                beforeUrl={productImage}
                afterUrl={productImage}
                productName={productName || "Product"}
                accentColor={primaryColor}
                enabledModes={{
                  slider: beforeAfterModes.includes("slider"),
                  sideBySide: beforeAfterModes.includes("side_by_side"),
                  toggle: beforeAfterModes.includes("toggle"),
                }}
              />
            ) : (
              <div className="aspect-[3/4] max-h-[400px] mx-auto rounded-xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] grid place-items-center text-center p-6 text-[12.5px] text-[#71717A]">
                Upload a product image to preview Slider, Side-by-Side, and Toggle comparisons.
              </div>
            )}
          </div>
        )}

        {stage === "storefront" && (
          <div
            className={`bg-white border border-[#E4E4E7] shadow-xl overflow-hidden transition-all pointer-events-none select-none ${
              device === "mobile" ? "w-full max-w-[375px] rounded-[30px]" : "w-full rounded-xl"
            }`}
          >
            {/* Browser / Storefront Top Bar */}
            <div className="border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={storeLogoUrl || "/easibie-icon.svg"}
                  alt={storeName || "Store"}
                  className="w-5 h-5 rounded object-cover"
                />
                <span className="text-[12px] font-semibold text-[#09090B] truncate">
                  {brandName || storeName || "Your Storefront"}
                </span>
              </div>
              <span className="text-[10.5px] text-[#71717A]">Product Page Preview</span>
            </div>

            {/* Responsive Storefront Layout: Mobile stacked vs Desktop 2-column */}
            <div
              className={`p-5 ${
                device === "desktop" ? "grid grid-cols-2 gap-6 items-start" : "space-y-4"
              }`}
            >
              <div className="aspect-[4/5] w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden grid place-items-center p-4">
                {productImage ? (
                  <img
                    src={productImage}
                    alt={productName}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <div className="text-center text-[#A1A1AA] text-[12px] flex flex-col items-center gap-2">
                    <Shirt size={28} />
                    <span>Product image</span>
                  </div>
                )}
              </div>

              <div className="space-y-3.5">
                <div>
                  {brandName && (
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
                      {brandName}
                    </div>
                  )}
                  <h3 className="text-[18px] font-bold text-[#09090B] mt-0.5 m-0">
                    {productName || "Untitled Product"}
                  </h3>
                  {price && (
                    <div className="text-[16px] font-semibold text-[#09090B] mt-1">{price}</div>
                  )}
                </div>

                {description && (
                  <p className="text-[12.5px] text-[#52525B] leading-relaxed m-0 line-clamp-3">
                    {description}
                  </p>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setStage("tryon")}
                    style={{
                      background: buttonBg || primaryColor,
                      color: buttonFg || "#FFFFFF",
                      borderRadius: `${buttonRadius}px`,
                      boxShadow: buttonShadow ? "0 8px 20px -6px rgba(21, 94, 239, 0.4)" : "none",
                    }}
                    className="w-full py-3 px-4 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-transform hover:scale-[1.01]"
                  >
                    <Sparkles size={15} />
                    {buttonLabel || "Try It On"}
                  </button>

                  {destinationUrl && (
                    <div className="inline-flex items-center gap-1 text-[11.5px] text-[#155EEF] font-medium">
                      <ExternalLink size={11} /> Linked to store product page
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F4F4F5] text-[11px] text-[#71717A]">
                  {featureVisibility.smartSize !== false && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#FAFAFA] border border-[#E4E4E7] px-2 py-1">
                      <Ruler size={11} className="text-[#155EEF]" /> Smart Size
                    </span>
                  )}
                  {featureVisibility.sizeGuard !== false && sizeGuardEnabled && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#FAFAFA] border border-[#E4E4E7] px-2 py-1">
                      <ShieldCheck size={11} className="text-emerald-600" /> Size Guard
                    </span>
                  )}
                </div>

                {showBranding && (
                  <div className="pt-1 text-[10.5px] text-[#71717A] inline-flex items-center gap-1.5">
                    <img src="/easibie-icon.svg" alt="" className="w-3.5 h-3.5 rounded-[3px]" />
                    <span>Powered by Easibie</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

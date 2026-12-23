import { useState } from "react";
import {
  MobileCustomerTryOn,
  type FeatureVisibilityConfig,
} from "@/components/tryon/MobileCustomerTryOn";
import type { ProductSizeChart } from "@/lib/commerce/smart-size";
import { Monitor, Smartphone } from "lucide-react";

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
 * Non-clickable Live Preview synchronized with MobileCustomerTryOn.
 */
export function ArLivePreview({
  productId = "preview-product",
  productImage,
  productName,
  brandName,
  price,
  category = "clothing",
  subtype = "top",
  destinationUrl,
  whatsappUrl,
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

  const device = controlledDevice ?? internalDevice;
  const setDevice = (next: "mobile" | "desktop") => {
    setInternalDevice(next);
    onDeviceChange?.(next);
  };

  const primaryColor = isPaidMerchant && accent ? accent : "#155EEF";
  const fontStack = fontFamily ? `'${fontFamily}', system-ui, sans-serif` : undefined;

  return (
    <div className="space-y-4" style={{ fontFamily: fontStack }}>
      {/* Mobile / Desktop Switcher */}
      <div className="flex items-center justify-end rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-2">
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

      {/* Non-clickable Try-On Page Preview */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/70 p-3 sm:p-5 flex justify-center overflow-hidden">
        <div
          className={`bg-white border border-[#E4E4E7] shadow-xl overflow-hidden transition-all ${
            device === "mobile"
              ? "w-full max-w-[375px] rounded-[34px] ring-4 ring-[#09090B]/5 max-h-[680px] overflow-y-auto"
              : "w-full rounded-xl max-h-[680px] overflow-y-auto overflow-x-auto"
          }`}
        >
          {device === "mobile" && (
            <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm pt-2.5 pb-1 flex justify-center border-b border-[#F4F4F5]">
              <div className="w-20 h-1.5 rounded-full bg-[#E4E4E7]" />
            </div>
          )}
          <div
            className={`pointer-events-none select-none ${
              device === "desktop" ? "min-w-[740px]" : ""
            }`}
          >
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
      </div>
    </div>
  );
}

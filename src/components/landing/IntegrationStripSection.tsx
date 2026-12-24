import { Code2, Globe, QrCode, ShoppingBag } from "lucide-react";

const SUPPORTED_INTEGRATIONS = [
  { name: "Shopify OAuth", icon: ShoppingBag },
  { name: "Universal Embed Script", icon: Code2 },
  { name: "Custom Web Storefronts", icon: Globe },
  { name: "Shareable QR & Try-On Links", icon: QrCode },
];

export function IntegrationStripSection() {
  return (
    <section id="integrations" className="bg-white py-10 border-t border-[#F4F4F5]">
      <div className="mx-auto max-w-[1100px] px-5 sm:px-8 text-center">
        <h2 className="text-[18px] sm:text-[20px] font-semibold tracking-tight text-[#09090B]">
          Built for modern fashion commerce.
        </h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {SUPPORTED_INTEGRATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#52525B]"
              >
                <Icon size={16} className="text-[#155EEF]" aria-hidden="true" />
                <span>{item.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

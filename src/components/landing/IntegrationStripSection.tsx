import { Store, Link2, Code2, Layers, ShoppingBag, Sparkles } from 'lucide-react';

const MARQUEE_ITEMS = [
  { label: 'Shopify Storefronts', icon: ShoppingBag },
  { label: 'Hosted Try-On Links', icon: Link2 },
  { label: 'Embeddable Storefront Widget', icon: Code2 },
  { label: 'Product Catalog Sync', icon: Layers },
  { label: 'Online Fashion Boutiques', icon: Store },
  { label: 'AI Photo Try-On', icon: Sparkles },
] as const;

export function IntegrationStripSection() {
  return (
    <section className="border-y border-[#EAECF0] bg-white py-10 overflow-hidden">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <p className="text-center text-[13.5px] font-medium tracking-wide text-[#667085]">
          Built for modern fashion commerce and storefront workflows
        </p>
      </div>

      <div className="group relative mt-6 flex overflow-hidden">
        <style>{`
          @keyframes easibie-marquee {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
          .easibie-marquee-track {
            display: flex;
            width: max-content;
            animation: easibie-marquee 32s linear infinite;
          }
          .group:hover .easibie-marquee-track {
            animation-play-state: paused;
          }
          @media (prefers-reduced-motion: reduce) {
            .easibie-marquee-track {
              animation: none;
              flex-wrap: wrap;
              justify-content: center;
              width: 100%;
            }
          }
        `}</style>

        <div className="easibie-marquee-track gap-4 px-2">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={`${item.label}-${idx}`}
                className="flex shrink-0 items-center gap-2.5 rounded-full border border-[#EAECF0] bg-[#F9FAFB] px-5 py-2.5 text-[14px] font-medium text-[#344054] transition-colors hover:border-[#D1E0FF] hover:bg-[#EEF4FF] hover:text-[#155EEF]"
              >
                <Icon className="h-4 w-4 text-[#155EEF]" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

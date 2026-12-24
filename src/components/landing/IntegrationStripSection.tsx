import {
  Sparkles,
  Ruler,
  ShieldCheck,
  Table2,
  Layers,
  Store,
  Wallet,
  Link2,
  SlidersHorizontal,
  Calculator,
  ImageDown,
  Tag,
} from 'lucide-react';

const ROW_1 = [
  { label: 'AI Photo Try-On', icon: Sparkles },
  { label: 'Smart Size', icon: Ruler },
  { label: 'Size Guard', icon: ShieldCheck },
  { label: 'Size Chart Manager', icon: Table2 },
  { label: 'Complete Your Look', icon: Layers },
  { label: 'Shopify Integration', icon: Store },
] as const;

const ROW_2 = [
  { label: 'Universal Credit Wallet', icon: Wallet },
  { label: 'Hosted Try-On Links', icon: Link2 },
  { label: 'Before & After Slider', icon: SlidersHorizontal },
  { label: 'Profit Calculator', icon: Calculator },
  { label: 'Image Optimizer', icon: ImageDown },
  { label: 'Variant Sync', icon: Tag },
] as const;

export function IntegrationStripSection() {
  return (
    <section className="relative w-full border-t border-dashed border-zinc-800 bg-black py-16 sm:py-20 overflow-hidden text-white select-none">
      <div className="relative z-10 max-w-[80rem] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[3rem] font-black tracking-tight leading-[1.12]">
            <span className="inline-block bg-gradient-to-b from-white via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
              Built for Modern
            </span>{' '}
            <span className="inline-block font-editorial italic font-normal text-4xl sm:text-5xl text-[#93C5FD]">
              Fashion Commerce
            </span>
          </h2>
          <p className="mt-4 text-[0.95rem] sm:text-[1.05rem] leading-relaxed text-zinc-400 max-w-2xl mx-auto">
            Connect your catalog, standardize garment sizing, and launch customer-ready AI Photo
            Try-On across your storefront.
          </p>
        </div>

        <div className="mt-12 space-y-5 relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-36 bg-gradient-to-r from-black via-black/90 to-transparent z-20" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-36 bg-gradient-to-l from-black via-black/90 to-transparent z-20" />

          {/* Row 1: Forward */}
          <div className="relative overflow-hidden group">
            <div className="animate-marquee pause-on-hover flex w-max items-center gap-5 py-1">
              {[...ROW_1, ...ROW_1, ...ROW_1].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={`r1-${item.label}-${idx}`}
                    className="flex shrink-0 items-center gap-2.5 rounded-full border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-zinc-300 transition-colors hover:border-[#155EEF] hover:text-white"
                  >
                    <Icon className="size-4 text-[#60A5FA]" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row 2: Reverse */}
          <div className="relative overflow-hidden group">
            <div className="animate-marquee-reverse pause-on-hover flex w-max items-center gap-5 py-1">
              {[...ROW_2, ...ROW_2, ...ROW_2].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={`r2-${item.label}-${idx}`}
                    className="flex shrink-0 items-center gap-2.5 rounded-full border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-zinc-300 transition-colors hover:border-[#155EEF] hover:text-white"
                  >
                    <Icon className="size-4 text-[#93C5FD]" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

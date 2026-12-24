import { useState, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Check,
  Sparkles,
  Shirt,
  Ruler,
  ShieldCheck,
  Columns2,
  SlidersHorizontal,
  Eye,
  MoveHorizontal,
} from 'lucide-react';
import {
  MovingBorderButton,
  Reveal,
  Counter,
  ShortTag,
} from '@/components/landing/BlueprintPrimitives';
import demoBefore from '@/assets/demo-before.jpg';
import demoAfter from '@/assets/demo-after.jpg';

const CATEGORIES = ['T-Shirts', 'Jackets', 'Dresses', 'Hoodies'] as const;

const FIT_PRESETS = {
  S: { size: 'S', fit: 'Snug Fit', note: 'Chest 92 cm • Shoulders snug' },
  M: { size: 'M', fit: 'Ideal Fit', note: 'Chest 98 cm • Balanced drape' },
  L: { size: 'L', fit: 'Relaxed Fit', note: 'Chest 104 cm • Extra room' },
} as const;

type CompareMode = 'split' | 'slider' | 'toggle';

export function HeroSection() {
  const [catIndex, setCatIndex] = useState(0);
  const [compareMode, setCompareMode] = useState<CompareMode>('split');
  const [sliderPos, setSliderPos] = useState(52);
  const [showAfterToggle, setShowAfterToggle] = useState(true);
  const [selectedSize, setSelectedSize] = useState<keyof typeof FIT_PRESETS>('M');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCatIndex((i) => (i + 1) % CATEGORIES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const activeCategory = CATEGORIES[catIndex];
  const activeFit = FIT_PRESETS[selectedSize];

  return (
    <section className="relative w-full overflow-hidden bg-[#000000] pt-28 pb-16 sm:pt-36 sm:pb-24 text-white">
      {/* Ambient Easibie Blue Radial Glows (replacing Viewfluence lime/pink) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#155EEF]/20 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 right-1/4 w-[460px] h-[300px] rounded-full bg-[#60A5FA]/10 blur-[130px]"
      />

      <div className="relative z-10 mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 flex justify-center">
            <ShortTag variant="blue">AI Photo Try-On &bull; Smart Size &bull; Utility Tools</ShortTag>
          </div>

          <h1 className="font-display text-4xl xs:text-5xl sm:text-6xl lg:text-[4.25rem] font-black tracking-[-0.035em] leading-[1.06] text-white">
            <span className="block bg-gradient-to-b from-white via-zinc-100 to-zinc-300 bg-clip-text text-transparent">
              Let Shoppers Try
            </span>
            <span className="mt-1 inline-flex items-center justify-center gap-3">
              <Shirt className="size-8 sm:size-12 text-[#60A5FA] shrink-0" />
              <span className="font-editorial italic font-normal bg-gradient-to-r from-[#93C5FD] via-white to-[#60A5FA] bg-clip-text text-transparent">
                {activeCategory}
              </span>
              <span className="bg-gradient-to-b from-white to-zinc-300 bg-clip-text text-transparent">
                Before Buying
              </span>
            </span>
          </h1>

          <p className="mt-5 mx-auto max-w-xl text-zinc-300 text-[15px] sm:text-[17.5px] leading-relaxed font-normal">
            AI Photo Try-On, Smart Size, Size Guard, and built-in e-commerce utility tools. One
            universal credit wallet built for modern fashion stores.
          </p>

          <div className="mt-8 flex flex-col items-center">
            <MovingBorderButton
              to="/signup"
              variant="easibie-blue"
              size="lg"
              icon={<ArrowRight className="size-5 stroke-[2.5]" />}
            >
              Start free with 10 credits
            </MovingBorderButton>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-zinc-400 font-medium">
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#60A5FA]" />
                <span>No shopper login required</span>
              </span>
              <span className="hidden sm:inline text-zinc-700">&bull;</span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#60A5FA]" />
                <span>Shopify &amp; custom storefronts</span>
              </span>
              <span className="hidden sm:inline text-zinc-700">&bull;</span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-[#60A5FA]" />
                <span>Free Plan ($0/mo) available</span>
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Obsidian Workspace Stage */}
        <div className="mt-12 sm:mt-14 mx-auto max-w-[980px] rounded-2xl border border-zinc-800 bg-[#09090b]/95 p-4 sm:p-6 shadow-[0_28px_80px_rgba(0,0,0,0.9)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-zinc-800 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="size-2.5 rounded-full bg-[#155EEF] shadow-[0_0_10px_#155EEF] animate-pulse" />
              <span className="text-xs sm:text-sm font-bold text-white">
                Easibie AI Photo Try-On &amp; Smart Size Stage
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Try-on comparison mode"
                className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-black p-1"
              >
                {[
                  { id: 'split' as const, label: 'Side-by-Side', icon: Columns2 },
                  { id: 'slider' as const, label: 'Slider', icon: SlidersHorizontal },
                  { id: 'toggle' as const, label: 'Toggle', icon: Eye },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = compareMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCompareMode(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#155EEF] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Icon className="size-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-black p-1">
                {(['S', 'M', 'L'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#60A5FA] text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 items-center">
            <div className="lg:col-span-8">
              {compareMode === 'split' && (
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="overflow-hidden rounded-xl border border-zinc-800 bg-black">
                    <div className="border-b border-zinc-800 px-3 py-1.5 text-[11px] font-semibold text-zinc-400">
                      Original Shopper Photo
                    </div>
                    <img
                      src={demoBefore}
                      alt="Original shopper photo"
                      className="h-[260px] sm:h-[300px] w-full object-cover object-top"
                    />
                  </div>
                  <div className="overflow-hidden rounded-xl border border-[#155EEF]/50 bg-black">
                    <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5 text-[11px] font-semibold text-[#60A5FA]">
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="size-3" />
                        AI Photo Try-On
                      </span>
                      <span>Size {activeFit.size}</span>
                    </div>
                    <img
                      src={demoAfter}
                      alt="AI Photo Try-On preview"
                      className="h-[260px] sm:h-[300px] w-full object-cover object-top"
                    />
                  </div>
                </div>
              )}

              {compareMode === 'slider' && (
                <div className="space-y-3">
                  <div className="relative mx-auto max-w-[380px] aspect-[4/4] overflow-hidden rounded-xl border border-zinc-800 bg-black select-none">
                    <img
                      src={demoAfter}
                      alt="AI Photo Try-On result"
                      className="absolute inset-0 h-full w-full object-cover object-top"
                    />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    >
                      <img
                        src={demoBefore}
                        alt="Original photo"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#60A5FA]"
                      style={{ left: `${sliderPos}%` }}
                    >
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950 text-[#60A5FA]">
                        <MoveHorizontal className="size-4" />
                      </div>
                    </div>
                  </div>
                  <div className="mx-auto max-w-[380px] flex items-center gap-3">
                    <span className="text-[11px] text-zinc-400">Original</span>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={sliderPos}
                      onChange={(e) => setSliderPos(Number(e.target.value))}
                      aria-label="Before and after slider"
                      className="w-full accent-[#155EEF] cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#60A5FA]">Try-On</span>
                  </div>
                </div>
              )}

              {compareMode === 'toggle' && (
                <div className="mx-auto max-w-[380px] overflow-hidden rounded-xl border border-zinc-800 bg-black">
                  <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2">
                    <span className="text-[12px] font-semibold text-white">
                      {showAfterToggle ? `AI Try-On (Size ${activeFit.size})` : 'Original Photo'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAfterToggle((v) => !v)}
                      className="rounded-full bg-[#155EEF] px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                    >
                      Switch to {showAfterToggle ? 'Original' : 'Try-On'}
                    </button>
                  </div>
                  <img
                    src={showAfterToggle ? demoAfter : demoBefore}
                    alt="Try-on toggle preview"
                    className="h-[280px] w-full object-cover object-top"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-3">
              <div className="rounded-xl border border-zinc-800 bg-black p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
                    <Ruler className="size-3.5 text-[#60A5FA]" />
                    Smart Size Output
                  </span>
                  <span className="rounded-full bg-[#155EEF]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#93C5FD]">
                    {activeFit.fit}
                  </span>
                </div>
                <p className="mt-2 text-2xl font-black text-white">Size {activeFit.size}</p>
                <p className="mt-1 text-xs text-zinc-400">{activeFit.note}</p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-black p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#60A5FA]">
                  <ShieldCheck className="size-4" />
                  Size Guard Active
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Compares customer profile measurements with your saved garment chart before
                  checkout.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Proof Metrics Strip */}
        <Reveal delay={180}>
          <div className="mt-12 sm:mt-14 flex flex-col items-center gap-3.5 text-center">
            <div className="w-full max-w-2xl border-t border-dashed border-zinc-800 pt-6 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="font-display text-[1.4rem] sm:text-[1.75rem] font-black tracking-[-0.03em] text-white">
                  <Counter value={10} />
                </p>
                <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">Free monthly credits</p>
              </div>
              <div className="border-x border-dashed border-zinc-800 px-2">
                <p className="font-display text-[1.4rem] sm:text-[1.75rem] font-black tracking-[-0.03em] text-[#60A5FA]">
                  <Counter value={4} />
                </p>
                <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">Plans ($0 to $99/mo)</p>
              </div>
              <div>
                <p className="font-display text-[1.4rem] sm:text-[1.75rem] font-black tracking-[-0.03em] text-[#93C5FD]">
                  <Counter value={1} />
                </p>
                <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">Universal credit wallet</p>
              </div>
            </div>

            <div className="mt-3 text-xs sm:text-sm text-zinc-400">
              <span>Running a Shopify or custom online clothing store? </span>
              <Link
                to="/integrations"
                className="text-[#60A5FA] font-bold hover:underline inline-flex items-center gap-1"
              >
                <span>Explore E-commerce Integration</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

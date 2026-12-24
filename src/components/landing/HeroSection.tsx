import { useState, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Star,
  Store,
  TrendingUp,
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
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFF] to-[#F5F7FA] pt-28 pb-16 sm:pt-36 sm:pb-24 text-[#101828]">
      {/* Subtle Easibie Blue Ambient Glow on White */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-[#155EEF]/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-4xl xs:text-5xl sm:text-6xl lg:text-[4.25rem] font-black tracking-[-0.035em] leading-[1.06] text-[#101828]">
            <span className="block">Let Shoppers Try</span>
            <span className="mt-1 inline-flex flex-wrap items-center justify-center gap-3">
              <Shirt className="size-8 sm:size-12 text-[#155EEF] shrink-0" />
              <span className="font-editorial italic font-normal text-[#155EEF]">
                {activeCategory}
              </span>
              <span>Before Buying</span>
            </span>
          </h1>

          <p className="mt-5 mx-auto max-w-xl text-[#475467] text-[15px] sm:text-[17.5px] leading-relaxed font-normal">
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

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 text-xs font-semibold text-[#344054]">
              <span className="surface-3d inline-flex items-center gap-2 rounded-full border border-slate-200 px-3.5 py-1.5">
                <span className="inline-flex items-center gap-0.5 text-[#F59E0B]" aria-label="5 star rating">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} className="size-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  ))}
                </span>
                <span>4.9/5 Customer Rating</span>
              </span>

              <span className="surface-3d inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5">
                <Store className="size-3.5 text-[#155EEF]" />
                <span>500+ Shops Using Easibie</span>
              </span>

              <span className="surface-3d inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] px-3.5 py-1.5 text-[#155EEF]">
                <TrendingUp className="size-3.5 text-[#155EEF]" />
                <span>+34% Retention Increase</span>
              </span>
            </div>
          </div>
        </div>

        {/* Interactive White Workspace Stage */}
        <div className="mt-12 sm:mt-14 mx-auto max-w-[980px] rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-[0_24px_64px_rgba(16,24,40,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="size-2.5 rounded-full bg-[#155EEF] animate-pulse" />
              <span className="text-xs sm:text-sm font-bold text-[#101828]">
                Easibie AI Photo Try-On &amp; Smart Size Stage
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Try-on comparison mode"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-[#F8FAFC] p-1"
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
                          : 'text-[#475467] hover:text-[#101828]'
                      }`}
                    >
                      <Icon className="size-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-[#F8FAFC] p-1">
                {(['S', 'M', 'L'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#155EEF] text-white'
                        : 'text-[#475467] hover:text-[#101828]'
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
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]">
                    <div className="border-b border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#475467]">
                      Original Shopper Photo
                    </div>
                    <img
                      src={demoBefore}
                      alt="Original shopper photo"
                      className="h-[260px] sm:h-[300px] w-full object-cover object-top"
                    />
                  </div>
                  <div className="overflow-hidden rounded-xl border border-[#155EEF]/40 bg-[#EEF4FF]/40">
                    <div className="flex items-center justify-between border-b border-[#D1E0FF] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#155EEF]">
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
                  <div className="relative mx-auto max-w-[380px] aspect-[4/4] overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] select-none">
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
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-md"
                      style={{ left: `${sliderPos}%` }}
                    >
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#155EEF] shadow">
                        <MoveHorizontal className="size-4" />
                      </div>
                    </div>
                  </div>
                  <div className="mx-auto max-w-[380px] flex items-center gap-3">
                    <span className="text-[11px] text-[#667085]">Original</span>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={sliderPos}
                      onChange={(e) => setSliderPos(Number(e.target.value))}
                      aria-label="Before and after slider"
                      className="w-full accent-[#155EEF] cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#155EEF]">Try-On</span>
                  </div>
                </div>
              )}

              {compareMode === 'toggle' && (
                <div className="mx-auto max-w-[380px] overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-2">
                    <span className="text-[12px] font-semibold text-[#101828]">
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
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#667085]">
                    <Ruler className="size-3.5 text-[#155EEF]" />
                    Smart Size Output
                  </span>
                  <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-bold text-[#155EEF]">
                    {activeFit.fit}
                  </span>
                </div>
                <p className="mt-2 text-2xl font-black text-[#101828]">Size {activeFit.size}</p>
                <p className="mt-1 text-xs text-[#667085]">{activeFit.note}</p>
              </div>

              <div className="rounded-xl border border-[#D1E0FF] bg-[#EEF4FF]/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#155EEF]">
                  <ShieldCheck className="size-4" />
                  Size Guard Active
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475467]">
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
            <div className="w-full max-w-2xl border-t border-dashed border-slate-200 pt-6 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="font-display text-[1.4rem] sm:text-[1.75rem] font-black tracking-[-0.03em] text-[#101828]">
                  <Counter value={4.9} decimals={1} suffix="/5" />
                </p>
                <p className="text-[11px] sm:text-xs text-[#667085] mt-0.5">5-Star Customer Rating</p>
              </div>
              <div className="border-x border-dashed border-slate-200 px-2">
                <p className="font-display text-[1.4rem] sm:text-[1.75rem] font-black tracking-[-0.03em] text-[#155EEF]">
                  <Counter value={500} suffix="+" />
                </p>
                <p className="text-[11px] sm:text-xs text-[#667085] mt-0.5">Shops Using Easibie</p>
              </div>
              <div>
                <p className="font-display text-[1.4rem] sm:text-[1.75rem] font-black tracking-[-0.03em] text-[#101828]">
                  <Counter value={34} prefix="+" suffix="%" />
                </p>
                <p className="text-[11px] sm:text-xs text-[#667085] mt-0.5">Retention Increase</p>
              </div>
            </div>

            <div className="mt-3 text-xs sm:text-sm text-[#667085]">
              <span>Running a Shopify or custom online clothing store? </span>
              <Link
                to="/integrations"
                className="text-[#155EEF] font-bold hover:underline inline-flex items-center gap-1"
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

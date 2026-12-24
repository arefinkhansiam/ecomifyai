import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Ruler,
  ShieldCheck,
  Layers,
  LayoutDashboard,
  Shirt,
  Table2,
  Wrench,
  Store,
  CheckCircle2,
  SlidersHorizontal,
  Columns2,
  Eye,
  MoveHorizontal,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';
import demoBefore from '@/assets/demo-before.jpg';
import demoAfter from '@/assets/demo-after.jpg';

const FLOATING_CARDS_LEFT = [
  {
    title: 'AI Photo Try-On',
    subtitle: 'Preview garments on shopper photos',
    tag: 'Slider • Split • Toggle',
    icon: Sparkles,
  },
  {
    title: 'Smart Size',
    subtitle: 'Chart-backed size guidance',
    tag: 'XS–XXL • EU • US',
    icon: Ruler,
  },
] as const;

const FLOATING_CARDS_RIGHT = [
  {
    title: 'Size Guard',
    subtitle: 'Reduce sizing uncertainty early',
    tag: 'Zone Fit Check',
    icon: ShieldCheck,
  },
  {
    title: 'Complete Your Look',
    subtitle: 'Recommend matching catalog items',
    tag: 'Store Catalog',
    icon: Layers,
  },
] as const;

const FIT_PRESETS = {
  S: { size: 'S', fit: 'Snug Fit', note: 'Chest 92 cm • Shoulders snug', risk: 'Size up for relaxed drape' },
  M: { size: 'M', fit: 'Ideal Fit', note: 'Chest 98 cm • Balanced drape', risk: 'Verified low return-risk fit' },
  L: { size: 'L', fit: 'Relaxed Fit', note: 'Chest 104 cm • Extra room', risk: 'Comfortable oversized silhouette' },
} as const;

type CompareMode = 'split' | 'slider' | 'toggle';
type SizeKey = keyof typeof FIT_PRESETS;

export function HeroSection() {
  const [compareMode, setCompareMode] = useState<CompareMode>('split');
  const [sliderPos, setSliderPos] = useState(52);
  const [showAfterToggle, setShowAfterToggle] = useState(true);
  const [selectedSize, setSelectedSize] = useState<SizeKey>('M');

  const activeFit = FIT_PRESETS[selectedSize];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F9FBFF] to-[#F5F7FA] pt-12 pb-16 sm:pt-16 sm:pb-24">
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, #EAECF0 1px, transparent 1px), linear-gradient(to bottom, #EAECF0 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 25%, #000 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 60% at 50% 25%, #000 40%, transparent 100%)',
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-[1140px]">
          {/* Left floating callouts */}
          <div className="hidden xl:flex flex-col gap-4 absolute left-0 top-8 w-[244px]">
            {FLOATING_CARDS_LEFT.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.12 + idx * 0.1 }}
                  whileHover={{ y: -2 }}
                  className="rounded-2xl border border-[#EAECF0] bg-white p-3.5 shadow-[0_10px_28px_rgba(16,24,40,0.06)]"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#101828]">{card.title}</p>
                      <p className="text-[11.5px] leading-[1.4] text-[#667085]">{card.subtitle}</p>
                      <span className="mt-1.5 inline-block rounded-md bg-[#F5F7FA] px-2 py-0.5 text-[10.5px] font-medium text-[#475467]">
                        {card.tag}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right floating callouts */}
          <div className="hidden xl:flex flex-col gap-4 absolute right-0 top-8 w-[244px]">
            {FLOATING_CARDS_RIGHT.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.18 + idx * 0.1 }}
                  whileHover={{ y: -2 }}
                  className="rounded-2xl border border-[#EAECF0] bg-white p-3.5 shadow-[0_10px_28px_rgba(16,24,40,0.06)]"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#101828]">{card.title}</p>
                      <p className="text-[11.5px] leading-[1.4] text-[#667085]">{card.subtitle}</p>
                      <span className="mt-1.5 inline-block rounded-md bg-[#F5F7FA] px-2 py-0.5 text-[10.5px] font-medium text-[#475467]">
                        {card.tag}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Center Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-[650px] text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#155EEF]">
              <Sparkles className="h-3.5 w-3.5" />
              AI-Powered Fashion Commerce
            </span>

            <h1 className="mt-5 text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#101828] sm:text-[52px] lg:text-[58px]">
              Let Customers{' '}
              <span className="text-[#155EEF]">Try Before They Buy.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-[1.6] text-[#667085] sm:text-[18px]">
              Give shoppers a more confident way to choose the right outfit with AI Photo Try-On,
              Smart Size recommendations, Size Guard, and built-in e-commerce utility tools.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-[10px] bg-[#155EEF] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_4px_14px_rgba(21,94,239,0.28)] transition-all hover:bg-[#104BCC] hover:shadow-[0_6px_18px_rgba(21,94,239,0.34)]"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 rounded-[10px] border border-[#D0D5DD] bg-white px-6 py-3 text-[15px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:bg-[#F9FAFB] hover:text-[#101828]"
              >
                Explore Features
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Interactive Product Frame */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="relative mx-auto mt-12 max-w-[1020px]"
        >
          <div
            aria-hidden="true"
            className="hidden xl:block pointer-events-none absolute -left-24 top-1/2 w-24 border-t border-dashed border-[#D0D5DD]"
          />
          <div
            aria-hidden="true"
            className="hidden xl:block pointer-events-none absolute -right-24 top-1/2 w-24 border-t border-dashed border-[#D0D5DD]"
          />

          <div className="overflow-hidden rounded-[24px] border border-[#EAECF0] bg-white shadow-[0_28px_72px_rgba(16,24,40,0.10)]">
            {/* Browser Top Chrome */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] bg-[#F9FAFB] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E4E7EC]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E4E7EC]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E4E7EC]" />
                <span className="ml-2 rounded-md border border-[#EAECF0] bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-[#667085]">
                  app.easibie.com/try-on
                </span>
              </div>

              {/* Interactive Compare Mode Switcher */}
              <div
                role="tablist"
                aria-label="Try-on preview mode"
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAECF0] bg-white p-1"
              >
                {[
                  { id: 'split' as const, label: 'Side-by-Side', icon: Columns2 },
                  { id: 'slider' as const, label: 'Interactive Slider', icon: SlidersHorizontal },
                  { id: 'toggle' as const, label: 'Toggle View', icon: Eye },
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
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#155EEF] text-white'
                          : 'text-[#475467] hover:bg-[#F5F7FA] hover:text-[#101828]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inside App Mockup */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Mini Sidebar */}
              <div className="hidden md:flex md:col-span-3 flex-col justify-between border-r border-[#EAECF0] bg-[#FCFCFD] p-4">
                <div>
                  <div className="px-2 pb-4">
                    <EasibieLogo size="sm" />
                  </div>
                  <div className="space-y-1">
                    {[
                      { label: 'Overview', icon: LayoutDashboard, active: false },
                      { label: 'AI Photo Try-On', icon: Sparkles, active: true },
                      { label: 'Products', icon: Shirt, active: false },
                      { label: 'Size Charts', icon: Table2, active: false },
                      { label: 'E-commerce Integration', icon: Store, active: false },
                      { label: 'Utility Tools', icon: Wrench, active: false },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium ${
                            item.active
                              ? 'bg-[#EEF4FF] text-[#155EEF]'
                              : 'text-[#475467]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Size & Fit Interactive Card */}
                <div className="mt-6 rounded-xl border border-[#EAECF0] bg-white p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                      Smart Size
                    </span>
                    <span className="rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#155EEF]">
                      {activeFit.fit}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['S', 'M', 'L'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`rounded-lg py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                          selectedSize === sz
                            ? 'bg-[#155EEF] text-white'
                            : 'border border-[#EAECF0] bg-[#F9FAFB] text-[#344054] hover:bg-[#EEF4FF]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] leading-[1.4] text-[#475467]">{activeFit.note}</p>
                </div>
              </div>

              {/* Main Try-On Preview Canvas */}
              <div className="md:col-span-9 p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] pb-4">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#101828]">
                      AI Photo Try-On Workspace
                    </h2>
                    <p className="text-[12.5px] text-[#667085]">
                      Try the comparison modes above or switch garment size on the left
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Size {activeFit.size}: {activeFit.risk}
                  </div>
                </div>

                {/* Comparison Views */}
                {compareMode === 'split' && (
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="overflow-hidden rounded-xl border border-[#EAECF0] bg-[#F9FAFB]">
                      <div className="flex items-center justify-between border-b border-[#EAECF0] bg-white px-3.5 py-2">
                        <span className="text-[12px] font-semibold text-[#344054]">
                          Original Photo
                        </span>
                        <span className="text-[11px] text-[#667085]">Before</span>
                      </div>
                      <div className="aspect-[4/4] overflow-hidden bg-[#F2F4F7]">
                        <img
                          src={demoBefore}
                          alt="Original customer photo before AI Photo Try-On"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-[#D1E0FF] bg-[#F9FBFF]">
                      <div className="flex items-center justify-between border-b border-[#D1E0FF] bg-white px-3.5 py-2">
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#155EEF]">
                          <Sparkles className="h-3.5 w-3.5" />
                          AI Try-On Result
                        </span>
                        <span className="text-[11px] font-semibold text-[#155EEF]">
                          Size {activeFit.size}
                        </span>
                      </div>
                      <div className="aspect-[4/4] overflow-hidden bg-[#F2F4F7]">
                        <img
                          src={demoAfter}
                          alt="Customer previewing garment with Easibie AI Photo Try-On"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {compareMode === 'slider' && (
                  <div className="mt-5 space-y-3">
                    <div className="relative mx-auto max-w-[440px] aspect-[4/4] overflow-hidden rounded-2xl border border-[#EAECF0] bg-[#F2F4F7] select-none">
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
                          alt="Original customer photo"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div
                        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.35)]"
                        style={{ left: `${sliderPos}%` }}
                      >
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[#EAECF0] bg-white text-[#155EEF] shadow-md">
                          <MoveHorizontal className="h-4 w-4" />
                        </div>
                      </div>
                      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#101828]">
                        Original
                      </span>
                      <span className="absolute right-3 top-3 rounded-full bg-[#155EEF] px-2.5 py-1 text-[11px] font-semibold text-white">
                        AI Try-On (Size {activeFit.size})
                      </span>
                    </div>
                    <div className="mx-auto max-w-[440px] flex items-center gap-3">
                      <span className="text-[11.5px] font-medium text-[#667085]">Original</span>
                      <input
                        type="range"
                        min={5}
                        max={95}
                        value={sliderPos}
                        onChange={(e) => setSliderPos(Number(e.target.value))}
                        aria-label="Before and after comparison slider"
                        className="w-full accent-[#155EEF] cursor-pointer"
                      />
                      <span className="text-[11.5px] font-semibold text-[#155EEF]">Try-On</span>
                    </div>
                  </div>
                )}

                {compareMode === 'toggle' && (
                  <div className="mt-5 space-y-3">
                    <div className="mx-auto max-w-[440px] overflow-hidden rounded-2xl border border-[#EAECF0] bg-[#F2F4F7]">
                      <div className="flex items-center justify-between border-b border-[#EAECF0] bg-white px-4 py-2.5">
                        <span className="text-[12.5px] font-semibold text-[#101828]">
                          {showAfterToggle
                            ? `AI Photo Try-On Result (Size ${activeFit.size})`
                            : 'Original Customer Photo'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAfterToggle((v) => !v)}
                          className="rounded-lg bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF] hover:bg-[#155EEF] hover:text-white transition-colors cursor-pointer"
                        >
                          Switch to {showAfterToggle ? 'Original' : 'Try-On'}
                        </button>
                      </div>
                      <div className="aspect-[4/4]">
                        <img
                          src={showAfterToggle ? demoAfter : demoBefore}
                          alt={
                            showAfterToggle
                              ? 'AI Photo Try-On generated preview'
                              : 'Original customer photo'
                          }
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

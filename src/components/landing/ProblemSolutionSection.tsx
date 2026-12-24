import { useState } from 'react';
import {
  ShieldAlert,
  Sparkles,
  Ruler,
  CheckCircle2,
  LayoutDashboard,
  Shirt,
  Table2,
  Store,
  Wallet,
  Layers,
  Code2,
} from 'lucide-react';
import { EasibieLogo } from '@/components/EasibieLogo';
import { Shell, Node, Reveal } from '@/components/landing/BlueprintPrimitives';

const DASHBOARD_VIEWS = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    title: 'Universal Credit Wallet & Store Readiness',
    metricA: { label: 'Available Credits', value: '420 / 500', sub: 'Growth Plan' },
    metricB: { label: 'Active Products', value: '24 / 50', sub: 'All Try-On Ready' },
    rows: [
      { name: 'Classic Oxford Shirt', meta: 'Tops • Size Chart: Regular Fit (cm)', status: 'Published' },
      { name: 'Heavyweight Fleece Hoodie', meta: 'Hoodies • Complete Your Look: 2 items', status: 'Published' },
      { name: 'Tailored Linen Blazer', meta: 'Jackets • Smart Size + Size Guard', status: 'Ready' },
    ],
  },
  {
    id: 'sizing',
    label: 'Commerce & Sizing',
    icon: Table2,
    title: 'Reusable Size Chart & Size Guard Setup',
    metricA: { label: 'Saved Size Charts', value: '12 Charts', sub: 'Paste or Image OCR' },
    metricB: { label: 'Size Guard Rules', value: 'Active', sub: 'Chest, Shoulder, Length' },
    rows: [
      { name: 'Tops — Regular Fit (cm)', meta: 'Assigned to 14 products • S to XXL', status: 'Default' },
      { name: 'Outerwear — Relaxed Fit', meta: 'Assigned to 6 products • M to XL', status: 'Active' },
      { name: 'Denim & Trousers — Waist/Inseam', meta: 'Assigned to 4 products • 28 to 36', status: 'Active' },
    ],
  },
  {
    id: 'storefront',
    label: 'Embed & Share',
    icon: Code2,
    title: 'Storefront Try-On Button & Hosted Links',
    metricA: { label: 'Storefront Mode', value: 'Shopify + Embed', sub: 'No theme rebuild' },
    metricB: { label: 'Shopper Access', value: 'No Login', sub: 'Direct QR & URL' },
    rows: [
      { name: 'Shopify Product Button', meta: 'Auto-synced variant links & pricing', status: 'Connected' },
      { name: 'Hosted Try-On Link & QR', meta: 'Custom brand logo & color applied', status: 'Live' },
      { name: 'Complete Your Look Drawer', meta: 'Shows matching catalog items', status: 'Enabled' },
    ],
  },
] as const;

export function ProblemSolutionSection() {
  const [activeView, setActiveView] = useState<(typeof DASHBOARD_VIEWS)[number]['id']>('overview');
  const current = DASHBOARD_VIEWS.find((v) => v.id === activeView) || DASHBOARD_VIEWS[0];

  return (
    <section className="relative w-full bg-white border-t border-dashed border-slate-200 overflow-hidden text-[#101828]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 size-[460px] rounded-full bg-[#155EEF]/8 blur-[140px]"
      />

      <Shell className="relative bg-white">
        <Node className="left-0 top-0" />
        <div className="relative px-6 py-20 sm:px-10 lg:px-16">
          <div className="grid lg:grid-cols-[1fr_1.15fr] items-center gap-12 lg:gap-14 relative z-10">
            {/* Left Column */}
            <Reveal className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-gradient-to-b from-[#FFFFFF] via-[#F5F8FF] to-[#E8F0FE] shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(21,94,239,0.12),0_8px_20px_-4px_rgba(21,94,239,0.18)] select-none">
                <span className="relative flex size-2.5 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#155EEF] opacity-65" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-[#155EEF]" />
                </span>
                <span className="font-display text-[11px] sm:text-xs font-black uppercase tracking-[0.16em] text-[#155EEF]">
                  # THE PROBLEM
                </span>
              </div>

              <h2 className="mt-6 font-display text-[2.2rem] sm:text-[3rem] lg:text-[3.3rem] font-black tracking-tight leading-[1.1] text-[#101828]">
                <span>Flat Product Photos</span>{' '}
                <span className="block font-editorial italic font-normal text-[#155EEF]">
                  Leave Shoppers Guessing
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-[#667085]">
                Online clothing buyers hesitate when they cannot see how a garment fits their body
                or whether size M or L matches their measurements. Easibie turns your merchant
                dashboard into a complete AI Try-On and sizing engine.
              </p>

              <div className="mt-7 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { icon: ShieldAlert, label: 'No Fit Guesswork', sub: 'Chart-backed' },
                  { icon: Sparkles, label: 'Visual Try-On', sub: 'Shopper photo' },
                  { icon: Ruler, label: 'Size Guard', sub: 'Zone fit check' },
                ].map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <div
                      key={badge.label}
                      className="surface-3d rounded-2xl border-0 p-3.5 text-left transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <span className="icon-3d-blue flex size-8 items-center justify-center rounded-xl text-white">
                        <Icon className="size-4" />
                      </span>
                      <p className="mt-2.5 text-[12.5px] font-bold text-[#101828]">{badge.label}</p>
                      <p className="text-[11px] text-[#667085]">{badge.sub}</p>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {/* Right Column: Actual 3D-Shaded Easibie Merchant Dashboard UI/UX */}
            <Reveal delay={120}>
              <div className="surface-3d overflow-hidden rounded-[24px] border border-slate-200/80 p-4 sm:p-5">
                {/* Top App Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-[0_2px_10px_rgba(16,24,40,0.04)]">
                  <EasibieLogo size="sm" />
                  <div className="flex items-center gap-2">
                    <span className="icon-3d-soft inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#155EEF]">
                      <Wallet className="size-3" />
                      420 Credits
                    </span>
                    <span className="icon-3d-blue rounded-full px-3 py-1 text-[11px] font-bold text-white">
                      Growth Plan
                    </span>
                  </div>
                </div>

                {/* Dashboard Body */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
                  {/* Left Sidebar Navigation */}
                  <div className="sm:col-span-4 rounded-2xl bg-white p-3 shadow-[0_4px_14px_rgba(16,24,40,0.04)] space-y-1">
                    {DASHBOARD_VIEWS.map((view) => {
                      const Icon = view.icon;
                      const active = activeView === view.id;
                      return (
                        <button
                          key={view.id}
                          type="button"
                          onClick={() => setActiveView(view.id)}
                          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-semibold transition-all cursor-pointer ${
                            active
                              ? 'icon-3d-blue text-white'
                              : 'text-[#475467] hover:bg-[#F8FAFC] hover:text-[#101828]'
                          }`}
                        >
                          <Icon className="size-3.5 shrink-0" />
                          <span className="truncate">{view.label}</span>
                        </button>
                      );
                    })}

                    <div className="my-2 border-t border-dashed border-slate-200" />

                    {[
                      { label: 'Products', icon: Shirt },
                      { label: 'Complete Look', icon: Layers },
                      { label: 'Store Sync', icon: Store },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-[11.5px] font-medium text-[#667085]"
                        >
                          <Icon className="size-3.5 shrink-0 text-[#98A2B3]" />
                          <span className="truncate">{item.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Main Dashboard Content Panel */}
                  <div className="sm:col-span-8 space-y-3">
                    <div className="rounded-2xl bg-white p-4 shadow-[0_4px_14px_rgba(16,24,40,0.04)]">
                      <p className="text-[12.5px] font-bold text-[#101828]">{current.title}</p>
                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        <div className="surface-3d rounded-xl p-3">
                          <p className="text-[10.5px] font-medium text-[#667085]">
                            {current.metricA.label}
                          </p>
                          <p className="mt-0.5 text-[16px] font-black text-[#101828]">
                            {current.metricA.value}
                          </p>
                          <p className="text-[10.5px] font-semibold text-[#155EEF]">
                            {current.metricA.sub}
                          </p>
                        </div>
                        <div className="surface-3d rounded-xl p-3">
                          <p className="text-[10.5px] font-medium text-[#667085]">
                            {current.metricB.label}
                          </p>
                          <p className="mt-0.5 text-[16px] font-black text-[#101828]">
                            {current.metricB.value}
                          </p>
                          <p className="text-[10.5px] font-semibold text-[#155EEF]">
                            {current.metricB.sub}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white p-3.5 shadow-[0_4px_14px_rgba(16,24,40,0.04)] space-y-2">
                      {current.rows.map((row) => (
                        <div
                          key={row.name}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-[#101828] truncate">
                              {row.name}
                            </p>
                            <p className="text-[10.5px] text-[#667085] truncate">{row.meta}</p>
                          </div>
                          <span className="icon-3d-soft inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold text-[#155EEF]">
                            <CheckCircle2 className="size-3" />
                            {row.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Shell>
    </section>
  );
}

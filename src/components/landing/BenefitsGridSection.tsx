import { Link } from '@tanstack/react-router';
import {
  Sparkles,
  Ruler,
  ShieldCheck,
  Table2,
  Layers,
  Store,
  Wallet,
  ArrowUpRight,
} from 'lucide-react';
import {
  Shell,
  Node,
  Pill,
  Heading,
  Reveal,
} from '@/components/landing/BlueprintPrimitives';
import { cn } from '@/lib/utils';

const MONITOR_CARDS = [
  {
    label: 'AI Photo Try-On',
    icon: Sparkles,
    top: 'Realistic Outfit',
    bottom: 'Previews in Seconds',
    body: 'Shoppers upload their own photo and inspect garment drape using Slider, Side-by-Side, or Toggle modes—no 3D files needed.',
    to: '/product/ai-photo-try-on',
    kind: 'tryon' as const,
  },
  {
    label: 'Smart Size & Guard',
    icon: Ruler,
    top: 'Chart-Backed',
    bottom: 'Size Recommendations',
    body: 'Calculates personalized sizing from your actual garment measurements and warns shoppers about tight or loose zones before checkout.',
    to: '/product/smart-size',
    kind: 'sizing' as const,
  },
  {
    label: 'Universal Wallet',
    icon: Wallet,
    top: 'One Credit Balance',
    bottom: 'Across All Tools',
    body: 'Spend monthly credits flexibly across AI Photo Try-On and built-in e-commerce utility tools from one shared wallet.',
    to: '/pricing',
    kind: 'wallet' as const,
  },
] as const;

const CAPABILITY_ROW = [
  {
    title: 'Size Chart Management',
    desc: 'Paste supplier text or upload a chart image and reuse charts across products.',
    icon: Table2,
    to: '/product/size-chart-management',
  },
  {
    title: 'Complete Your Look',
    desc: 'Pair matching items from your own catalog right inside the customer try-on view.',
    icon: Layers,
    to: '/product/complete-your-look',
  },
  {
    title: 'E-commerce Integration',
    desc: 'Sync Shopify products or deploy hosted links and storefront buttons anywhere.',
    icon: Store,
    to: '/integrations',
  },
] as const;

function MonitorVisual({ kind }: { kind: 'tryon' | 'sizing' | 'wallet' }) {
  if (kind === 'tryon') {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-[#667085]">
          <span>Before &amp; After Render</span>
          <span className="rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[#155EEF] font-semibold">
            2D Photo AI
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="surface-3d rounded-xl border border-slate-200 p-2.5 text-center">
            <p className="text-[10px] text-[#667085]">Customer</p>
            <p className="mt-1 text-xs font-bold text-[#101828]">Uploaded Photo</p>
          </div>
          <div className="rounded-xl border border-[#D1E0FF] bg-gradient-to-b from-[#EEF4FF] to-[#DBEAFE]/60 p-2.5 text-center shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]">
            <p className="text-[10px] text-[#155EEF] font-semibold">Generated</p>
            <p className="mt-1 text-xs font-bold text-[#101828]">Garment Applied</p>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'sizing') {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-[#667085]">
          <span>Recommended Fit</span>
          <span className="inline-flex items-center gap-1 text-[#155EEF] font-semibold">
            <ShieldCheck className="size-3" />
            Size Guard OK
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {['S', 'M', 'L', 'XL'].map((sz) => (
            <span
              key={sz}
              className={cn(
                'flex-1 rounded-xl py-1.5 text-center text-xs font-bold transition-transform',
                sz === 'M'
                  ? 'icon-3d-blue text-white'
                  : 'surface-3d border border-slate-200 text-[#475467]',
              )}
            >
              {sz}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px] text-[#667085]">
        <span>Growth Plan Wallet</span>
        <span className="font-bold text-[#155EEF]">420 / 500</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EEF4FF] p-0.5 shadow-inner">
        <div className="h-full w-[84%] rounded-full icon-3d-blue animate-caption-pop" />
      </div>
      <p className="text-[11px] text-[#667085]">Shared across Try-On &amp; Utility Tools</p>
    </div>
  );
}

export function BenefitsGridSection() {
  return (
    <section className="relative w-full bg-white text-[#101828]">
      <Shell className="relative border-t border-dashed border-slate-200">
        <div className="grid border-b border-dashed border-slate-200 md:grid-cols-3">
          {[
            {
              t: 'AI Photo Try-On without 3D models',
              s: 'Works directly from standard 2D product photography',
            },
            {
              t: 'Smart Size & Size Guard built in',
              s: 'Uses your actual size chart measurements for every SKU',
            },
            {
              t: 'One universal monthly credit wallet',
              s: 'Clear plan limits across Free, Starter, Growth, and Scale',
            },
          ].map((item, i) => (
            <div
              key={item.t}
              className={cn(
                'relative px-8 py-8 flex flex-col items-center text-center md:items-start md:text-left',
                i < 2 && 'border-b border-dashed border-slate-200 md:border-r md:border-b-0',
              )}
            >
              <p className="text-[0.9rem] font-bold tracking-[-0.015em] text-[#101828]">{item.t}</p>
              <p className="mt-1.5 text-[0.82rem] text-[#667085]">{item.s}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3">
          {MONITOR_CARDS.map((c, i) => (
            <div
              key={c.label}
              className={cn(
                'relative px-8 py-10 flex flex-col items-center text-center md:items-start md:text-left',
                i < 2 && 'border-b border-dashed border-slate-200 md:border-r md:border-b-0',
              )}
            >
              <Node className="left-0 top-0" />
              <Reveal delay={i * 90} className="w-full flex flex-col items-center md:items-start">
                <Pill icon={c.icon}>{c.label}</Pill>
                <div className="surface-3d mt-5 w-full max-w-sm md:max-w-none rounded-2xl border border-slate-200 p-3 sm:p-3.5 transition-transform duration-300 hover:-translate-y-1">
                  <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-center min-h-[144px] shadow-[inset_0_1px_3px_rgba(16,24,40,0.03)]">
                    <span className="absolute top-3.5 right-3.5 size-2 rounded-full bg-[#155EEF] animate-pulse" />
                    <MonitorVisual kind={c.kind} />
                  </div>
                </div>
                <div className="mt-6 flex flex-col items-center text-center md:items-start md:text-left">
                  <Heading top={c.top} bottom={c.bottom} className="text-[1.45rem]" />
                  <p className="mt-3 text-[0.85rem] leading-relaxed text-[#667085]">{c.body}</p>
                  <Link
                    to={c.to}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#155EEF] hover:text-[#104BCC] transition-colors"
                  >
                    Learn more
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </Reveal>
            </div>
          ))}
        </div>

        <div className="grid border-t border-dashed border-slate-200 md:grid-cols-3">
          {CAPABILITY_ROW.map((cap, i) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.title}
                to={cap.to}
                className={cn(
                  'group relative px-8 py-8 flex items-start gap-4 transition-colors hover:bg-[#F8FAFC]',
                  i < 2 && 'border-b border-dashed border-slate-200 md:border-r md:border-b-0',
                )}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                  <Icon className="size-5 stroke-[1.9]" />
                </span>
                <div>
                  <h3 className="text-[0.95rem] font-bold text-[#101828] group-hover:text-[#155EEF] transition-colors">
                    {cap.title}
                  </h3>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-[#667085]">{cap.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}

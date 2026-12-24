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
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span>Before &amp; After Render</span>
          <span className="rounded-full bg-[#155EEF]/20 px-2 py-0.5 text-[#93C5FD] font-semibold">
            2D Photo AI
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 text-center">
            <p className="text-[10px] text-zinc-500">Customer</p>
            <p className="mt-1 text-xs font-bold text-zinc-200">Uploaded Photo</p>
          </div>
          <div className="rounded-lg border border-[#155EEF]/40 bg-[#155EEF]/10 p-2.5 text-center">
            <p className="text-[10px] text-[#93C5FD]">Generated</p>
            <p className="mt-1 text-xs font-bold text-white">Garment Applied</p>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'sizing') {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span>Recommended Fit</span>
          <span className="inline-flex items-center gap-1 text-[#60A5FA] font-semibold">
            <ShieldCheck className="size-3" />
            Size Guard OK
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {['S', 'M', 'L', 'XL'].map((sz) => (
            <span
              key={sz}
              className={cn(
                'flex-1 rounded-lg py-1.5 text-center text-xs font-bold',
                sz === 'M'
                  ? 'bg-[#155EEF] text-white'
                  : 'border border-zinc-800 bg-zinc-950 text-zinc-400',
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
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Growth Plan Wallet</span>
        <span className="font-bold text-[#93C5FD]">420 / 500</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-900">
        <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-[#155EEF] to-[#60A5FA]" />
      </div>
      <p className="text-[11px] text-zinc-500">Shared across Try-On &amp; Utility Tools</p>
    </div>
  );
}

export function BenefitsGridSection() {
  return (
    <section className="relative w-full bg-[#000000] text-white">
      <Shell className="relative border-t border-dashed border-zinc-800">
        {/* Top 3-column dashed summary strip */}
        <div className="grid border-b border-dashed border-zinc-800 md:grid-cols-3">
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
                i < 2 && 'border-b border-dashed border-zinc-800 md:border-r md:border-b-0',
              )}
            >
              <p className="text-[0.9rem] font-bold tracking-[-0.015em] text-white">{item.t}</p>
              <p className="mt-1.5 text-[0.82rem] text-zinc-400">{item.s}</p>
            </div>
          ))}
        </div>

        {/* 3 Monitor Cards */}
        <div className="grid md:grid-cols-3">
          {MONITOR_CARDS.map((c, i) => (
            <div
              key={c.label}
              className={cn(
                'relative px-8 py-10 flex flex-col items-center text-center md:items-start md:text-left',
                i < 2 && 'border-b border-dashed border-zinc-800 md:border-r md:border-b-0',
              )}
            >
              <Node className="left-0 top-0" />
              <Reveal delay={i * 90} className="w-full flex flex-col items-center md:items-start">
                <Pill icon={c.icon}>{c.label}</Pill>
                <div className="mt-5 w-full max-w-sm md:max-w-none rounded-2xl border border-zinc-800/80 bg-black p-3 sm:p-3.5 shadow-2xl">
                  <div className="relative overflow-hidden rounded-xl border border-zinc-800/90 bg-[#050507] p-4 sm:p-5 flex flex-col justify-center min-h-[140px]">
                    <span
                      className={cn(
                        'absolute top-3.5 right-3.5 size-2 rounded-full animate-pulse',
                        i === 1
                          ? 'bg-[#60A5FA] shadow-[0_0_12px_#60A5FA]'
                          : 'bg-[#155EEF] shadow-[0_0_12px_#155EEF]',
                      )}
                    />
                    <MonitorVisual kind={c.kind} />
                  </div>
                </div>
                <div className="mt-6 flex flex-col items-center text-center md:items-start md:text-left">
                  <Heading top={c.top} bottom={c.bottom} className="text-[1.45rem]" />
                  <p className="mt-3 text-[0.85rem] leading-relaxed text-zinc-400">{c.body}</p>
                  <Link
                    to={c.to}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#60A5FA] hover:text-white transition-colors"
                  >
                    Learn more
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </Reveal>
            </div>
          ))}
        </div>

        {/* Bottom 3-Column Capability Row */}
        <div className="grid border-t border-dashed border-zinc-800 md:grid-cols-3">
          {CAPABILITY_ROW.map((cap, i) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.title}
                to={cap.to}
                className={cn(
                  'group relative px-8 py-8 flex items-start gap-4 transition-colors hover:bg-white/[0.03]',
                  i < 2 && 'border-b border-dashed border-zinc-800 md:border-r md:border-b-0',
                )}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-[#60A5FA] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="text-[0.95rem] font-bold text-white group-hover:text-[#93C5FD] transition-colors">
                    {cap.title}
                  </h3>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-zinc-400">{cap.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { ShieldAlert, Sparkles, Ruler, CheckCircle2, RefreshCw } from 'lucide-react';
import { Shell, Node, Reveal } from '@/components/landing/BlueprintPrimitives';
import demoBefore from '@/assets/demo-before.jpg';
import demoAfter from '@/assets/demo-after.jpg';

export function ProblemSolutionSection() {
  const [scanned, setScanned] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => {
      setScanned((prev) => !prev);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section className="relative w-full bg-white border-t border-dashed border-slate-200 overflow-hidden text-[#101828]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 size-[460px] rounded-full bg-[#155EEF]/8 blur-[140px]"
      />

      <Shell className="relative bg-white">
        <Node className="left-0 top-0" />
        <div className="relative px-6 py-20 sm:px-10 lg:px-16">
          <div className="grid lg:grid-cols-[1.1fr_1fr] items-center gap-12 lg:gap-16 relative z-10">
            {/* Left Column: 3D-Shaded Problem Pill + Heading + 3D Feature Badges */}
            <Reveal className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#D1E0FF] bg-gradient-to-b from-[#FFFFFF] via-[#F5F8FF] to-[#E8F0FE] shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(21,94,239,0.12),0_8px_20px_-4px_rgba(21,94,239,0.2)] select-none">
                <span className="relative flex size-2.5 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#155EEF] opacity-65" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-[#155EEF]" />
                </span>
                <span className="font-display text-[11px] sm:text-xs font-black uppercase tracking-[0.16em] text-[#155EEF]">
                  # THE PROBLEM
                </span>
              </div>

              <h2 className="mt-6 font-display text-[2.2rem] sm:text-[3rem] lg:text-[3.4rem] font-black tracking-tight leading-[1.1] text-[#101828]">
                <span>Flat Product Photos</span>{' '}
                <span className="block font-editorial italic font-normal text-[#155EEF]">
                  Leave Shoppers Guessing
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-[#667085]">
                Online clothing buyers hesitate when they cannot see how a garment fits their body
                or whether size M or L matches their measurements. Guesswork leads to abandoned
                carts and avoidable size returns.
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
                      className="surface-3d rounded-2xl border border-slate-200 p-3.5 text-left transition-transform duration-200 hover:-translate-y-0.5"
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

            {/* Right Column: Live 3D-Shaded Scan & Verification Card */}
            <Reveal delay={120}>
              <div className="surface-3d relative overflow-hidden rounded-[24px] border border-slate-200 p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-[#155EEF] animate-pulse" />
                    <span className="text-xs font-bold text-[#101828]">
                      Easibie Fit &amp; Try-On Verification
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScanned((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#475467] hover:text-[#155EEF] cursor-pointer"
                  >
                    <RefreshCw className="size-3" />
                    Toggle State
                  </button>
                </div>

                <div className="mt-4 relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="grid grid-cols-2">
                    <div className="relative border-r border-slate-200">
                      <img
                        src={demoBefore}
                        alt="Before try-on"
                        className="h-[240px] w-full object-cover object-top"
                      />
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-bold text-[#101828] shadow-xs">
                        Flat / Original
                      </span>
                    </div>
                    <div className="relative">
                      <img
                        src={demoAfter}
                        alt="After AI Photo Try-On"
                        className="h-[240px] w-full object-cover object-top"
                      />
                      <span className="absolute right-2.5 top-2.5 rounded-full bg-[#155EEF] px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-xs">
                        AI Try-On
                      </span>
                      {/* Animated vertical scan beam */}
                      <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#155EEF] to-transparent opacity-70 animate-scan" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D1E0FF] bg-[#EEF4FF]/70 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="icon-3d-blue flex size-8 items-center justify-center rounded-lg text-white">
                      <CheckCircle2 className="size-4" />
                    </span>
                    <div>
                      <p className="text-[12.5px] font-bold text-[#101828]">
                        {scanned ? 'Size M Verified • Balanced Drape' : 'Scanning Garment Proportions...'}
                      </p>
                      <p className="text-[11px] text-[#667085]">
                        Smart Size + Size Guard pre-checkout check
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#155EEF] border border-[#D1E0FF]">
                    {scanned ? 'Ready' : 'Active'}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Shell>
    </section>
  );
}

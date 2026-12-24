import { useEffect, useState } from 'react';
import { Upload, Sparkles, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Shell, Node, ShortTag, Heading, Reveal } from '@/components/landing/BlueprintPrimitives';
import { cn } from '@/lib/utils';

function FormatCardVisual() {
  const formats = [
    { label: '9:16 Mobile', w: 40, h: 68 },
    { label: '4:5 Feed', w: 54, h: 66 },
    { label: '1:1 Square', w: 66, h: 66 },
  ];
  return (
    <div className="relative h-[8.5rem] w-full">
      {formats.map((f, i) => (
        <div
          key={f.label}
          className="absolute inset-0 flex items-center justify-center animate-card-swap"
          style={{ animationDelay: `${i * 1.5}s` }}
        >
          <div className="surface-3d rounded-2xl border border-[#D1E0FF] px-4 py-3">
            <div
              className="mx-auto rounded-xl icon-3d-blue"
              style={{ width: f.w, height: f.h }}
            />
            <p className="mt-2 text-center text-[0.7rem] font-bold tracking-wide text-[#155EEF]">
              {f.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function SizeChartParseVisual() {
  return (
    <div className="surface-3d relative mx-auto h-[8.5rem] w-[7.2rem] rounded-2xl border border-[#D1E0FF] p-2.5">
      <div className="relative h-full w-full overflow-hidden rounded-xl bg-white border border-slate-200 p-2">
        <div className="h-2 w-3/4 rounded bg-slate-200" />
        <div className="mt-2 h-2 w-1/2 rounded bg-slate-100" />
        <div className="mt-3 border-t border-dashed border-[#155EEF]/30 pt-2 flex flex-col gap-1.5">
          <span
            className="h-2.5 rounded bg-gradient-to-r from-[#155EEF] to-[#60A5FA] animate-caption-pop"
            style={{ animationDelay: '0s' }}
          />
          <span
            className="h-2.5 w-4/5 rounded bg-gradient-to-r from-[#155EEF] to-[#60A5FA] animate-caption-pop"
            style={{ animationDelay: '0.35s' }}
          />
          <span
            className="h-2.5 w-3/5 rounded bg-gradient-to-r from-[#155EEF] to-[#60A5FA] animate-caption-pop"
            style={{ animationDelay: '0.7s' }}
          />
        </div>
      </div>
    </div>
  );
}

function VerifyCardVisual() {
  return (
    <div className="relative h-[8.5rem] w-full overflow-hidden flex flex-col items-center justify-center">
      <div className="surface-3d relative flex h-[5rem] w-[5rem] items-center justify-center rounded-2xl border border-[#D1E0FF]">
        <div className="rounded-xl bg-[#EEF4FF] p-2.5 text-[#155EEF]">
          <ShieldCheck className="size-6 stroke-[2]" />
        </div>
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          <div className="h-0.5 w-full animate-scan bg-[#155EEF]/70" />
        </div>
      </div>
      <div className="mt-3.5 flex justify-center gap-2">
        {['S', 'M', 'L', 'XL'].map((sz, i) => (
          <span
            key={sz}
            className={cn(
              'inline-flex size-6 items-center justify-center rounded-full text-[10px] font-bold animate-caption-pop',
              sz === 'M'
                ? 'icon-3d-blue text-white'
                : 'border border-slate-200 bg-white text-[#475467]',
            )}
            style={{ animationDelay: `${i * 0.2}s` }}
          >
            {sz}
          </span>
        ))}
      </div>
    </div>
  );
}

export function FlowStripSection() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setStage((s) => (s + 1) % 3), 2000);
    return () => window.clearInterval(id);
  }, []);

  const nodes = [
    { icon: Upload, label: 'Upload Photo & Chart' },
    { icon: Sparkles, label: 'AI Try-On & Smart Size' },
    { icon: CheckCircle2, label: 'Confident Checkout' },
  ];

  return (
    <section className="bg-white text-[#101828] border-t border-dashed border-slate-200">
      <Shell className="relative px-6 py-16 sm:px-10 sm:py-24">
        <Node className="left-0 top-0" />
        <div className="mx-auto max-w-2xl text-center">
          <ShortTag variant="blue">Automated Pipeline</ShortTag>
          <Heading
            top="Three-Stage Commerce Flow"
            bottom="Built for Higher Confidence"
            className="mt-5 mx-auto"
          />
        </div>

        {/* Animated 3-Node Flow Strip */}
        <Reveal>
          <div className="mx-auto mt-12 flex w-full max-w-2xl items-center justify-center">
            {nodes.map((item, i) => {
              const Icon = item.icon;
              const active = stage === i;
              const done = stage > i;
              return (
                <div key={item.label} className="flex flex-1 items-center justify-center last:flex-none">
                  <div className="flex flex-col items-center gap-2.5">
                    <span className="relative grid shrink-0 place-items-center">
                      {active && (
                        <span className="animate-node-pulse absolute inset-0 rounded-full bg-[#155EEF]/20" />
                      )}
                      <span
                        className={cn(
                          'relative grid size-16 place-items-center rounded-2xl border transition-all duration-500 sm:size-20',
                          active
                            ? 'scale-105 border-[#155EEF] bg-[#155EEF] text-white shadow-[0_8px_24px_rgba(21,94,239,0.22)]'
                            : done
                            ? 'border-[#D1E0FF] bg-[#EEF4FF] text-[#155EEF]'
                            : 'border-slate-200 bg-white text-[#667085]',
                        )}
                      >
                        <Icon className="size-6 sm:size-7 stroke-[1.9]" />
                      </span>
                    </span>
                    <span
                      className={cn(
                        'text-[11.5px] font-bold text-center',
                        active ? 'text-[#155EEF]' : 'text-[#667085]',
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                  {i < nodes.length - 1 && (
                    <div className="mx-2 sm:mx-4 h-0.5 flex-1 border-t-2 border-dashed border-slate-300" />
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* 3 Animated 3D-Shaded In-Box Visual Cards */}
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              title: 'Responsive Try-On Framing',
              desc: 'Adapts cleanly across mobile product sheets, desktop drawers, and hosted share links.',
              visual: <FormatCardVisual />,
            },
            {
              title: 'Instant Size Chart Extraction',
              desc: 'Paste supplier text or upload a chart image to build structured garment tables automatically.',
              visual: <SizeChartParseVisual />,
            },
            {
              title: 'Size Guard Fit Verification',
              desc: 'Checks shopper measurements against your saved chart before checkout to prevent sizing surprises.',
              visual: <VerifyCardVisual />,
            },
          ].map((card) => (
            <div
              key={card.title}
              className="surface-3d rounded-[22px] border border-slate-200 p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 flex items-center justify-center">
                {card.visual}
              </div>
              <div className="mt-5 text-center md:text-left">
                <h3 className="text-[17px] font-bold text-[#101828]">{card.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#667085]">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Shell>
    </section>
  );
}

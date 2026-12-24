import { useState, useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Star, Store, TrendingUp, Shirt } from 'lucide-react';
import {
  MovingBorderButton,
  Reveal,
  Counter,
} from '@/components/landing/BlueprintPrimitives';

const CATEGORIES = ['T-Shirts', 'Jackets', 'Dresses', 'Hoodies'] as const;

export function HeroSection() {
  const [catIndex, setCatIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCatIndex((i) => (i + 1) % CATEGORIES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  const activeCategory = CATEGORIES[catIndex];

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

        {/* Proof Metrics Strip */}
        <Reveal delay={140}>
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

import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { MotionConfig } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { FinalCtaSection } from '@/components/landing/FinalCtaSection';
import { ShortTag, MovingBorderButton } from '@/components/landing/BlueprintPrimitives';

type PublicPageLayoutProps = {
  badge?: string;
  title: string;
  description: string;
  primaryCtaLabel?: string;
  primaryCtaTo?: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
  children: ReactNode;
  showFinalCta?: boolean;
};

export function PublicPageLayout({
  badge,
  title,
  description,
  primaryCtaLabel = 'Get Started Free',
  primaryCtaTo = '/signup',
  secondaryCtaLabel = 'View Pricing',
  secondaryCtaTo = '/pricing',
  children,
  showFinalCta = true,
}: PublicPageLayoutProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#101828] selection:bg-[#155EEF]/15 selection:text-[#101828] font-sans antialiased">
        <LandingNavbar />
        <main>
          <section className="relative overflow-hidden border-b border-dashed border-slate-200 bg-gradient-to-b from-[#FFFFFF] to-[#F8FAFC] pt-32 pb-16 sm:pt-36 sm:pb-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[340px] rounded-full bg-[#155EEF]/8 blur-[120px]"
            />
            <div className="relative mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-[780px] text-center">
                {badge && (
                  <div className="mb-4 flex justify-center">
                    <ShortTag variant="blue">{badge}</ShortTag>
                  </div>
                )}
                <h1 className="font-display text-[34px] font-black leading-[1.1] tracking-[-0.03em] text-[#101828] sm:text-[50px]">
                  {title}
                </h1>
                <p className="mx-auto mt-4 max-w-[640px] text-[16px] leading-[1.6] text-[#667085] sm:text-[18px]">
                  {description}
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <MovingBorderButton
                    to={primaryCtaTo}
                    variant="easibie-blue"
                    size="md"
                    icon={<ArrowRight className="size-4 stroke-[2.5]" />}
                  >
                    {primaryCtaLabel}
                  </MovingBorderButton>
                  <Link
                    to={secondaryCtaTo}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-[14.5px] font-semibold text-[#344054] transition-colors hover:border-slate-400 hover:text-[#101828]"
                  >
                    {secondaryCtaLabel}
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {children}

          {showFinalCta && <FinalCtaSection />}
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}

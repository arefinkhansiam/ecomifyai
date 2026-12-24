import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { MotionConfig } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { FinalCtaSection } from '@/components/landing/FinalCtaSection';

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
      <div className="min-h-screen bg-white text-[#101828] font-sans antialiased">
        <LandingNavbar />
        <main>
          <section className="border-b border-[#EAECF0] bg-gradient-to-b from-[#FFFFFF] to-[#F5F7FA] py-14 sm:py-20">
            <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-[780px] text-center">
                {badge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3.5 py-1 text-[12px] font-semibold text-[#155EEF]">
                    {badge}
                  </span>
                )}
                <h1 className="mt-4 text-[34px] font-bold leading-[1.12] tracking-[-0.03em] text-[#101828] sm:text-[48px]">
                  {title}
                </h1>
                <p className="mx-auto mt-4 max-w-[640px] text-[16px] leading-[1.6] text-[#667085] sm:text-[18px]">
                  {description}
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                  <Link
                    to={primaryCtaTo}
                    className="inline-flex items-center gap-2 rounded-[10px] bg-[#155EEF] px-6 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#104BCC]"
                  >
                    {primaryCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to={secondaryCtaTo}
                    className="inline-flex items-center gap-2 rounded-[10px] border border-[#D0D5DD] bg-white px-6 py-3 text-[14.5px] font-semibold text-[#344054] transition-colors hover:bg-[#F9FAFB]"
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

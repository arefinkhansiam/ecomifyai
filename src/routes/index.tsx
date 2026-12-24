import { createFileRoute } from '@tanstack/react-router';
import { MotionConfig } from 'framer-motion';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { IntegrationStripSection } from '@/components/landing/IntegrationStripSection';
import { BenefitsGridSection } from '@/components/landing/BenefitsGridSection';
import { DashboardShowcaseSection } from '@/components/landing/DashboardShowcaseSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { SolutionsEditorialSection } from '@/components/landing/SolutionsEditorialSection';
import { UtilityToolsShowcaseSection } from '@/components/landing/UtilityToolsShowcaseSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { TestimonialCarouselSection } from '@/components/landing/TestimonialCarouselSection';
import { FaqSection } from '@/components/landing/FaqSection';
import { FinalCtaSection } from '@/components/landing/FinalCtaSection';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { AiChatbot } from '@/components/AiChatbot';

export const Route = createFileRoute('/')({
  component: LandingPage,
});

function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#000000] text-white selection:bg-[#155EEF]/35 selection:text-white font-sans antialiased">
        <LandingNavbar />
        <main>
          <HeroSection />
          <IntegrationStripSection />
          <BenefitsGridSection />
          <DashboardShowcaseSection />
          <HowItWorksSection />
          <SolutionsEditorialSection />
          <UtilityToolsShowcaseSection />
          <PricingSection />
          <TestimonialCarouselSection />
          <FaqSection />
          <FinalCtaSection />
        </main>
        <LandingFooter />
        <AiChatbot />
      </div>
    </MotionConfig>
  );
}

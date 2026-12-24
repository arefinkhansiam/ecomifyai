import { createFileRoute } from '@tanstack/react-router';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';
import { PricingCards } from '@/components/PricingCards';
import { FaqSection } from '@/components/landing/FaqSection';

export const Route = createFileRoute('/pricing')({
  component: PricingPage,
});

function PricingPage() {
  return (
    <PublicPageLayout
      badge="Pricing"
      title="Simple Plans. One Universal Credit Wallet."
      description="Choose a monthly plan that fits your catalog size and try-on volume. Start free with 10 monthly credits and upgrade anytime."
      showFinalCta={false}
    >
      <section className="bg-[#000000] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <PricingCards />
        </div>
      </section>
      <FaqSection />
    </PublicPageLayout>
  );
}

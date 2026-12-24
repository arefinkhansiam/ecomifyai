import { createFileRoute } from '@tanstack/react-router';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';
import { FaqSection } from '@/components/landing/FaqSection';

export const Route = createFileRoute('/help')({
  component: HelpPage,
});

function HelpPage() {
  return (
    <PublicPageLayout
      badge="Help Center"
      title="How Can We Help?"
      description="Browse answers about AI Photo Try-On, Smart Size, universal monthly credits, and storefront integration."
      primaryCtaLabel="Contact Support"
      primaryCtaTo="/contact"
    >
      <FaqSection />
    </PublicPageLayout>
  );
}

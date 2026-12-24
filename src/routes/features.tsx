import { createFileRoute } from '@tanstack/react-router';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';
import { BenefitsGridSection } from '@/components/landing/BenefitsGridSection';
import { UtilityToolsShowcaseSection } from '@/components/landing/UtilityToolsShowcaseSection';

export const Route = createFileRoute('/features')({
  component: FeaturesPage,
});

function FeaturesPage() {
  return (
    <PublicPageLayout
      badge="Features"
      title="Everything You Need for AI Photo Try-On & Smart Sizing"
      description="Explore every customer-facing and merchant capability included in Easibie—from AI Photo Try-On and Size Guard to reusable size charts and utility tools."
    >
      <BenefitsGridSection />
      <UtilityToolsShowcaseSection />
    </PublicPageLayout>
  );
}

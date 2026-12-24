import { createFileRoute } from '@tanstack/react-router';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { SolutionsEditorialSection } from '@/components/landing/SolutionsEditorialSection';

export const Route = createFileRoute('/how-it-works')({
  component: HowItWorksPage,
});

function HowItWorksPage() {
  return (
    <PublicPageLayout
      badge="How It Works"
      title="Go From Product Photo to Live AI Try-On in Three Steps"
      description="Upload your garment photos, attach a reusable size chart, and publish to your storefront or shareable link without 3D modeling."
    >
      <HowItWorksSection />
      <SolutionsEditorialSection />
    </PublicPageLayout>
  );
}

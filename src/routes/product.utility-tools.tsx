import { createFileRoute } from '@tanstack/react-router';
import { UtilityToolsShowcaseSection } from '@/components/landing/UtilityToolsShowcaseSection';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';
import { UNIVERSAL_CREDIT_RULE_COPY } from '@/lib/plans';

export const Route = createFileRoute('/product/utility-tools')({
  component: UtilityToolsPage,
});

function UtilityToolsPage() {
  return (
    <PublicPageLayout
      badge="E-commerce Utility Tools"
      title="Built-In Merchant Utilities Under One Universal Credit Wallet"
      description={UNIVERSAL_CREDIT_RULE_COPY}
    >
      <UtilityToolsShowcaseSection />
    </PublicPageLayout>
  );
}

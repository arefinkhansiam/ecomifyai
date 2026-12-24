import { createFileRoute, Link } from '@tanstack/react-router';
import {
  Sparkles,
  Ruler,
  ShieldCheck,
  Table2,
  Layers,
  Wrench,
  ArrowRight,
  Store,
} from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/product/')({
  component: ProductOverviewPage,
});

const MODULES = [
  {
    title: 'AI Photo Try-On',
    description:
      'Shoppers upload their own photo and preview clothing items with realistic rendering and before-and-after comparison.',
    to: '/product/ai-photo-try-on',
    icon: Sparkles,
  },
  {
    title: 'Smart Size',
    description:
      'Personalized size recommendations calculated from shopper inputs and your real garment size chart.',
    to: '/product/smart-size',
    icon: Ruler,
  },
  {
    title: 'Size Guard',
    description:
      'Fit-risk protection that highlights tight or loose zones before a customer places an order.',
    to: '/product/size-guard',
    icon: ShieldCheck,
  },
  {
    title: 'Size Chart Management',
    description:
      'Paste text or upload a size chart image to build reusable charts across your catalog.',
    to: '/product/size-chart-management',
    icon: Table2,
  },
  {
    title: 'Complete Your Look',
    description:
      'Surface matching tops, bottoms, and accessories from your own store catalog inside the try-on view.',
    to: '/product/complete-your-look',
    icon: Layers,
  },
  {
    title: 'E-commerce Utility Tools',
    description:
      'Profit margin calculators, image optimizers, and merchant helpers powered by your universal credit wallet.',
    to: '/product/utility-tools',
    icon: Wrench,
  },
] as const;

function ProductOverviewPage() {
  return (
    <PublicPageLayout
      badge="Easibie Platform"
      title="One Platform for AI Photo Try-On, Smart Sizing & Store Utilities"
      description="Give fashion shoppers visual confidence and clear fit guidance across every product page, powered by one universal credit wallet."
    >
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.to}
                  to={mod.to}
                  className="group flex flex-col justify-between rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6 transition-all hover:-translate-y-0.5 hover:border-[#D1E0FF] hover:bg-white hover:shadow-[0_12px_32px_rgba(16,24,40,0.06)]"
                >
                  <div>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="mt-5 text-[19px] font-semibold text-[#101828] group-hover:text-[#155EEF] transition-colors">
                      {mod.title}
                    </h2>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#667085]">
                      {mod.description}
                    </p>
                  </div>

                  <span className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#155EEF]">
                    Explore {mod.title}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-12 rounded-2xl border border-[#EAECF0] bg-[#F5F7FA] p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-[#EAECF0] text-[#155EEF]">
                <Store className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-[17px] font-semibold text-[#101828]">
                  Ready to connect your online store?
                </h3>
                <p className="mt-1 text-[14px] text-[#667085]">
                  Sync products via Shopify or deploy hosted try-on links and storefront embeds.
                </p>
              </div>
            </div>
            <Link
              to="/integrations"
              className="inline-flex shrink-0 items-center gap-2 rounded-[10px] bg-[#155EEF] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#104BCC]"
            >
              E-commerce Integration
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}

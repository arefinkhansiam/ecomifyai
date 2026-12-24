import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Ruler,
  ShieldCheck,
  Table2,
  Layers,
  Store,
  Wallet,
  Link2,
  SlidersHorizontal,
  Palette,
  Wrench,
  BarChart3,
  ArrowUpRight,
} from 'lucide-react';

const BENEFIT_CARDS = [
  {
    title: 'AI Photo Try-On',
    description: 'Shoppers upload a photo and preview garments on themselves in seconds.',
    badge: 'Core Engine',
    metric: 'Before & After',
    icon: Sparkles,
    to: '/product/ai-photo-try-on',
  },
  {
    title: 'Smart Size',
    description: 'Calculates personalized size recommendations from real garment measurements.',
    badge: 'Fit Engine',
    metric: 'XS – XXL / EU / US',
    icon: Ruler,
    to: '/product/smart-size',
  },
  {
    title: 'Size Guard',
    description: 'Highlights fit risk and tight/loose zones before a shopper checks out.',
    badge: 'Return Reduction',
    metric: 'Pre-Checkout Check',
    icon: ShieldCheck,
    to: '/product/size-guard',
  },
  {
    title: 'Size Chart Management',
    description: 'Paste text, upload a chart image, or manage reusable charts across products.',
    badge: 'Workflow',
    metric: 'Paste or Upload',
    icon: Table2,
    to: '/product/size-chart-management',
  },
  {
    title: 'Complete Your Look',
    description: 'Suggests matching products from your own catalog right inside the try-on view.',
    badge: 'Merchandising',
    metric: 'Catalog Upsells',
    icon: Layers,
    to: '/product/complete-your-look',
  },
  {
    title: 'E-commerce Integration',
    description: 'Connect your Shopify catalog or embed Easibie on any modern storefront.',
    badge: 'Storefront',
    metric: 'Sync & Embed',
    icon: Store,
    to: '/integrations',
  },
  {
    title: 'Universal Credit Wallet',
    description: 'One shared monthly credit balance across AI Photo Try-On and Utility Tools.',
    badge: 'Transparent Usage',
    metric: '1 Wallet',
    icon: Wallet,
    to: '/pricing',
  },
  {
    title: 'Hosted Try-On Links',
    description: 'Share direct product try-on URLs and QR codes without touching store code.',
    badge: 'Instant Share',
    metric: 'No Login Required',
    icon: Link2,
    to: '/how-it-works',
  },
  {
    title: 'Before & After Comparison',
    description: 'Switch smoothly between slider, side-by-side, and toggle comparison modes.',
    badge: 'Customer UX',
    metric: '3 View Modes',
    icon: SlidersHorizontal,
    to: '/product/ai-photo-try-on',
  },
  {
    title: 'Multi-Variant Colors & Sizes',
    description: 'Present available garment colors and size options directly in the try-on flow.',
    badge: 'Catalog Ready',
    metric: 'Variants Synced',
    icon: Palette,
    to: '/features',
  },
  {
    title: 'E-commerce Utility Tools',
    description: 'Built-in calculators, image helpers, and store utilities included with your plan.',
    badge: 'Toolkit',
    metric: 'Free + Pro Tools',
    icon: Wrench,
    to: '/product/utility-tools',
  },
  {
    title: 'Try-On Analytics',
    description: 'Track customer try-on engagement, popular products, and credit usage clearly.',
    badge: 'Insights',
    metric: 'Real Events',
    icon: BarChart3,
    to: '/features',
  },
] as const;

export function BenefitsGridSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[720px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#155EEF]" />
            Features
          </span>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
            Distinct Benefits &amp; Core Capabilities for Fashion Commerce
          </h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[#667085]">
            Everything merchants need to turn static product pages into confident buying
            experiences without manual 3D workflows.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {BENEFIT_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.25) }}
              >
                <Link
                  to={card.to}
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#155EEF]/40 hover:bg-white hover:shadow-[0_14px_34px_rgba(21,94,239,0.08)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF] transition-colors group-hover:bg-[#155EEF] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-[#EAECF0] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#475467] group-hover:border-[#D1E0FF] group-hover:text-[#155EEF] transition-colors">
                        {card.metric}
                      </span>
                    </div>

                    <h3 className="mt-4 text-[16px] font-semibold text-[#101828] group-hover:text-[#155EEF] transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#667085]">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#EAECF0] pt-3 text-[12px] font-medium text-[#475467]">
                    <span>{card.badge}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#98A2B3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#155EEF]" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

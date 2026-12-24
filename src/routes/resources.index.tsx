import { createFileRoute, Link } from '@tanstack/react-router';
import { BookOpen, FileText, HelpCircle, Mail, ArrowRight } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/resources/')({
  component: ResourcesHubPage,
});

const RESOURCE_CARDS = [
  {
    title: 'Easibie Blog',
    description: 'Practical articles on AI Photo Try-On, fit confidence, and apparel merchandising.',
    to: '/resources/blog',
    icon: FileText,
  },
  {
    title: 'Implementation Guides',
    description: 'Step-by-step walkthroughs for size charts, storefront embeds, and product setup.',
    to: '/resources/guides',
    icon: BookOpen,
  },
  {
    title: 'Help Center',
    description: 'Answers about monthly credits, plans, image requirements, and integrations.',
    to: '/help',
    icon: HelpCircle,
  },
  {
    title: 'Contact Support',
    description: 'Need help onboarding your catalog? Reach out directly to the Easibie team.',
    to: '/contact',
    icon: Mail,
  },
] as const;

function ResourcesHubPage() {
  return (
    <PublicPageLayout
      badge="Resources"
      title="Guides, Articles & Help for Fashion Merchants"
      description="Everything you need to launch AI Photo Try-On, structure accurate size charts, and get the most from your Easibie workspace."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {RESOURCE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group flex flex-col justify-between rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6 transition-all hover:border-[#D1E0FF] hover:bg-white hover:shadow-[0_12px_32px_rgba(16,24,40,0.06)]"
                >
                  <div>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-[19px] font-semibold text-[#101828] group-hover:text-[#155EEF] transition-colors">
                      {card.title}
                    </h2>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#667085]">
                      {card.description}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#155EEF]">
                    Open {card.title}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}

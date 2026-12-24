import { createFileRoute } from '@tanstack/react-router';
import { Store, Code2, Link2, CheckCircle2 } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/integrations')({
  component: IntegrationsPage,
});

function IntegrationsPage() {
  return (
    <PublicPageLayout
      badge="E-commerce Integration"
      title="Connect Your Storefront Without Rebuilding Your Theme"
      description="Sync products from Shopify or deploy Easibie on any custom storefront using embeddable Try-On buttons, hosted links, and QR codes."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Store,
                title: 'Shopify Catalog Sync',
                desc: 'Connect your Shopify store to import clothing products, variants, prices, and destination URLs directly into Easibie.',
                points: ['OAuth store connection', 'Product & variant sync', 'Direct checkout URLs'],
              },
              {
                icon: Code2,
                title: 'Storefront Button & Embed',
                desc: 'Add a lightweight Try-On button on any product page with customizable button text, colors, and placement.',
                points: ['Custom branding', 'Works on custom sites', 'Zero theme lock-in'],
              },
              {
                icon: Link2,
                title: 'Hosted Try-On Links & QR',
                desc: 'Every published product receives a shareable try-on URL and QR code for social campaigns, WhatsApp, or in-store displays.',
                points: ['No shopper login needed', 'Mobile-first flow', 'QR code with brand logo'],
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#155EEF]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-[18px] font-semibold text-[#101828]">{item.title}</h2>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#667085]">{item.desc}</p>
                  </div>

                  <ul className="mt-5 space-y-2 border-t border-[#EAECF0] pt-4">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2 text-[13px] text-[#344054]">
                        <CheckCircle2 className="h-4 w-4 text-[#155EEF]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}

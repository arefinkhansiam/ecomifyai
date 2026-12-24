import { createFileRoute } from '@tanstack/react-router';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/resources/guides')({
  component: GuidesPage,
});

const GUIDES = [
  {
    step: 'Guide 01',
    title: 'Preparing Clean Garment Photos for AI Photo Try-On',
    body: 'Use well-lit front-facing product images with clear garment boundaries so AI Photo Try-On preserves fabric color, pattern, and neckline details.',
  },
  {
    step: 'Guide 02',
    title: 'Importing Supplier Size Charts in Commerce & Sizing',
    body: 'Paste raw text from WhatsApp, Excel, or supplier sheets—or upload a chart image—then verify units (cm/in) and save the chart to your reusable library.',
  },
  {
    step: 'Guide 03',
    title: 'Adding Easibie to Your Storefront',
    body: 'Connect Shopify for catalog sync or copy your hosted Try-On link / embeddable button snippet from Embed & Share.',
  },
] as const;

function GuidesPage() {
  return (
    <PublicPageLayout
      badge="Implementation Guides"
      title="Step-by-Step Setup Guides"
      description="Get your catalog, size charts, and storefront Try-On button live cleanly."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 space-y-5">
          {GUIDES.map((g) => (
            <div
              key={g.step}
              className="rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6 sm:p-7"
            >
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#155EEF]">
                {g.step}
              </span>
              <h2 className="mt-2 text-[20px] font-semibold text-[#101828]">{g.title}</h2>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-[#667085]">{g.body}</p>
            </div>
          ))}
        </div>
      </section>
    </PublicPageLayout>
  );
}

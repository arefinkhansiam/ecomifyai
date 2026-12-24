import { createFileRoute } from '@tanstack/react-router';
import { Layers, CheckCircle2 } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/product/complete-your-look')({
  component: CompleteYourLookPage,
});

function CompleteYourLookPage() {
  return (
    <PublicPageLayout
      badge="Complete Your Look"
      title="Recommend Matching Items Directly Inside the Try-On Experience"
      description="Pair complementary garments from your own store catalog so shoppers can discover full outfits and click straight to product pages."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-[28px] font-bold tracking-[-0.02em] text-[#101828]">
                Catalog-powered outfit upsells
              </h2>
              <p className="text-[15.5px] leading-[1.6] text-[#667085]">
                Configure upsell pairings in your dedicated Upsell workspace using real product
                images, names, prices, and destination links from your own merchant catalog.
              </p>
              <ul className="space-y-3">
                {[
                  'Displays real product images, titles, prices, and direct product links',
                  'Strictly scoped to your merchant catalog—never third-party ads',
                  'Works cleanly on mobile and desktop customer try-on views',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[14.5px] text-[#344054]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#155EEF]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#EAECF0] bg-[#F9FAFB] p-6">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#101828]">
                  <Layers className="h-4 w-4 text-[#155EEF]" />
                  Complete Your Look &mdash; Merchant Catalog Pairings
                </div>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { name: 'Tailored Cotton Chinos', price: '$58.00', tag: 'Bottoms' },
                    { name: 'Relaxed Linen Overshirt', price: '$74.00', tag: 'Outerwear' },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl border border-[#EAECF0] bg-white p-4 flex flex-col justify-between"
                    >
                      <div>
                        <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#155EEF]">
                          {item.tag}
                        </span>
                        <p className="mt-3 text-[14.5px] font-semibold text-[#101828]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-[13.5px] font-medium text-[#667085]">
                          {item.price}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center justify-center rounded-lg border border-[#D1E0FF] bg-[#EEF4FF]/60 py-1.5 text-[12px] font-semibold text-[#155EEF]">
                        View Product
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}

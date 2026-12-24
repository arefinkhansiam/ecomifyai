import { createFileRoute } from '@tanstack/react-router';
import { Ruler, CheckCircle2 } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/product/smart-size')({
  component: SmartSizePage,
});

function SmartSizePage() {
  return (
    <PublicPageLayout
      badge="Smart Size"
      title="Help Every Shopper Pick the Right Size First Time"
      description="Smart Size combines customer measurements and fit preference with your product's actual size chart to recommend a confident size."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-[28px] font-bold tracking-[-0.02em] text-[#101828]">
                Product-specific sizing, never generic guesses
              </h2>
              <p className="text-[15.5px] leading-[1.6] text-[#667085]">
                Different garments fit differently. Smart Size uses the exact size chart assigned
                to each product—supporting XS–XXL, numeric, EU, US, and UK systems.
              </p>
              <ul className="space-y-3">
                {[
                  'Supports height, weight, chest, waist, hips, shoulder width, and fit preference',
                  'Shows primary size recommendation plus looser/tighter alternative',
                  'Explains why the size was recommended using measurement ranges',
                  'Asks for extra measurements if data is insufficient rather than guessing',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[14.5px] text-[#344054]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#155EEF]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#EAECF0] bg-[#F9FAFB] p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                      <Ruler className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[14px] font-semibold text-[#101828]">Smart Size Output</p>
                      <p className="text-[12px] text-[#667085]">Based on Merchant Size Chart</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
                    Regular Fit
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#D1E0FF] bg-white p-4">
                    <p className="text-[12px] text-[#667085]">Recommended Size</p>
                    <p className="mt-1 text-[30px] font-bold text-[#155EEF]">M</p>
                    <p className="mt-1 text-[12px] text-[#475467]">Chest 98–102 cm match</p>
                  </div>
                  <div className="rounded-xl border border-[#EAECF0] bg-white p-4">
                    <p className="text-[12px] text-[#667085]">Alternative</p>
                    <p className="mt-1 text-[30px] font-bold text-[#101828]">L</p>
                    <p className="mt-1 text-[12px] text-[#475467]">For a looser drape</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}

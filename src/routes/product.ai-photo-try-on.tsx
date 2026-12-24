import { createFileRoute } from '@tanstack/react-router';
import { Sparkles, CheckCircle2, SlidersHorizontal, Download } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';
import demoBefore from '@/assets/demo-before.jpg';
import demoAfter from '@/assets/demo-after.jpg';

export const Route = createFileRoute('/product/ai-photo-try-on')({
  component: AiPhotoTryOnPage,
});

function AiPhotoTryOnPage() {
  return (
    <PublicPageLayout
      badge="AI Photo Try-On"
      title="Let Shoppers Preview Your Clothing on Their Own Photo"
      description="Customers upload a photo without logging in and view realistic AI-generated outfit previews with slider, side-by-side, and toggle comparisons."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-[#F9FAFB]">
                <div className="border-b border-[#EAECF0] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#344054]">
                  Original Photo
                </div>
                <img
                  src={demoBefore}
                  alt="Customer original photo"
                  className="h-[320px] w-full object-cover object-top"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#D1E0FF] bg-[#F9FBFF]">
                <div className="border-b border-[#D1E0FF] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#155EEF]">
                  AI Photo Try-On Result
                </div>
                <img
                  src={demoAfter}
                  alt="AI Photo Try-On generated preview"
                  className="h-[320px] w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="text-[28px] font-bold tracking-[-0.02em] text-[#101828]">
                Built for real clothing stores
              </h2>
              <p className="text-[15.5px] leading-[1.6] text-[#667085]">
                No 3D scans or complex camera calibration. Upload your regular garment photography
                and let shoppers preview how tops, shirts, jackets, dresses, and outfits look on
                them.
              </p>

              <div className="space-y-3.5">
                {[
                  {
                    icon: Sparkles,
                    title: 'Preserves Shopper Identity & Background',
                    desc: 'Generated previews keep customer features natural while adapting garment drape and proportions.',
                  },
                  {
                    icon: SlidersHorizontal,
                    title: 'Before & After Comparison Modes',
                    desc: 'Customers can inspect results using Slider, Side-by-Side, or Toggle views.',
                  },
                  {
                    icon: Download,
                    title: 'Share & Add to Store Cart',
                    desc: 'Customers can save their preview or jump straight to your product checkout URL.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3.5 rounded-xl border border-[#EAECF0] bg-[#FCFCFD] p-4"
                    >
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#155EEF]" />
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#101828]">{item.title}</h3>
                        <p className="mt-1 text-[13.5px] text-[#667085]">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 text-[13.5px] font-medium text-[#344054]">
                <CheckCircle2 className="h-4 w-4 text-[#155EEF]" />
                Available on Free, Starter, Growth, and Scale plans
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}

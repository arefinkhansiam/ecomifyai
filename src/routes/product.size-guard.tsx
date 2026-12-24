import { createFileRoute } from '@tanstack/react-router';
import { ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { PublicPageLayout } from '@/components/landing/PublicPageLayout';

export const Route = createFileRoute('/product/size-guard')({
  component: SizeGuardPage,
});

function SizeGuardPage() {
  return (
    <PublicPageLayout
      badge="Size Guard"
      title="Prevent Sizing Surprises Before Customers Check Out"
      description="Size Guard compares customer measurements against garment tolerances to highlight fit confidence and potential tight or loose areas."
    >
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-[#D1E0FF] bg-[#F9FBFF] p-6">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6 text-[#155EEF]" />
                  <div>
                    <p className="text-[15px] font-semibold text-[#101828]">
                      Size M &mdash; Good Fit Confidence
                    </p>
                    <p className="text-[13px] text-[#667085]">
                      Chest, shoulder, and length fall within standard tolerance.
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-6 w-6 text-[#475467]" />
                  <div>
                    <p className="text-[15px] font-semibold text-[#101828]">
                      Size S &mdash; Snug Across Shoulders
                    </p>
                    <p className="text-[13px] text-[#667085]">
                      Size Guard alerts the shopper before checkout so they can size up to M.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-[28px] font-bold tracking-[-0.02em] text-[#101828]">
                Clear fit warnings without blocking checkout
              </h2>
              <p className="text-[15.5px] leading-[1.6] text-[#667085]">
                Instead of letting shoppers order two sizes and return one, Size Guard shows
                transparent zone-by-zone guidance right inside the try-on and sizing flow.
              </p>
              <ul className="space-y-3">
                {[
                  'Highlights tight, regular, or relaxed zones by measurement area',
                  'Works automatically from your saved product size charts',
                  'Helps shoppers choose between two close sizes confidently',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[14.5px] text-[#344054]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#155EEF]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}

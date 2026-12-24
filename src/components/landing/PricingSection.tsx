import { PricingCards } from '@/components/PricingCards';

export function PricingSection() {
  return (
    <section id="pricing" className="bg-[#F5F7FA] py-16 sm:py-24 border-y border-[#EAECF0]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[700px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
            Pricing
          </span>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
            Simple Plans. One Universal Credit Wallet.
          </h2>
          <p className="mt-3 text-[16px] leading-[1.6] text-[#667085]">
            Start free or scale with monthly credits that work across AI Photo Try-On and
            e-commerce utility tools.
          </p>
        </div>

        <div className="mt-12">
          <PricingCards />
        </div>
      </div>
    </section>
  );
}

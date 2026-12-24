import { PricingCards } from '@/components/PricingCards';
import { Shell, ShortTag, Heading } from '@/components/landing/BlueprintPrimitives';

export function PricingSection() {
  return (
    <section id="pricing" className="bg-[#000000] text-white border-t border-dashed border-zinc-800">
      <Shell className="px-6 py-16 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-[700px] text-center">
          <ShortTag variant="blue">Pricing</ShortTag>
          <Heading
            top="Simple Plans."
            bottom="One Universal Credit Wallet."
            className="mt-5 mx-auto"
          />
          <p className="mt-3 text-[15.5px] leading-[1.6] text-zinc-400">
            Start free or scale with monthly credits that work across AI Photo Try-On and
            e-commerce utility tools.
          </p>
        </div>

        <div className="mt-12">
          <PricingCards />
        </div>
      </Shell>
    </section>
  );
}

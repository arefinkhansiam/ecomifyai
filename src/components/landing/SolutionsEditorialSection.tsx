import { ArrowRight } from 'lucide-react';
import {
  Shell,
  Node,
  ShortTag,
  Heading,
  MovingBorderButton,
} from '@/components/landing/BlueprintPrimitives';
import { cn } from '@/lib/utils';

type AudienceBlockProps = {
  reverse?: boolean;
  tag: string;
  top: string;
  bottom: string;
  intro: string;
  ctaLabel: string;
  ctaTo: string;
  items: { t: string; s: string; k: string }[];
};

function AudienceBlock({
  reverse,
  tag,
  top,
  bottom,
  intro,
  ctaLabel,
  ctaTo,
  items,
}: AudienceBlockProps) {
  return (
    <Shell className="relative border-t border-dashed border-slate-200">
      <div className="grid lg:grid-cols-12">
        <div
          className={cn(
            'lg:col-span-5 px-8 py-12 flex flex-col justify-between border-b border-dashed border-slate-200 lg:border-b-0',
            reverse ? 'lg:order-2 lg:border-l' : 'lg:border-r',
          )}
        >
          <Node className="left-0 top-0" />
          <div>
            <ShortTag variant={reverse ? 'sky' : 'blue'}>{tag}</ShortTag>
            <Heading top={top} bottom={bottom} className="mt-5" />
            <p className="mt-4 text-[0.92rem] leading-relaxed text-[#667085]">{intro}</p>
          </div>
          <div className="mt-8">
            <MovingBorderButton
              to={ctaTo}
              variant={reverse ? 'dark-glass' : 'easibie-blue'}
              size="md"
              icon={<ArrowRight className="size-4 stroke-[2.5]" />}
            >
              {ctaLabel}
            </MovingBorderButton>
          </div>
        </div>

        <div className={cn('lg:col-span-7 grid sm:grid-cols-2', reverse && 'lg:order-1')}>
          {items.map((item, idx) => (
            <div
              key={item.t}
              className={cn(
                'relative px-8 py-9 flex flex-col justify-between',
                idx < 2 && 'border-b border-dashed border-slate-200',
                idx % 2 === 0 && 'sm:border-r border-dashed border-slate-200',
              )}
            >
              <div>
                <span className="inline-block rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-bold text-[#155EEF]">
                  {item.k}
                </span>
                <h3 className="mt-4 text-[1.05rem] font-bold text-[#101828]">{item.t}</h3>
                <p className="mt-2 text-[0.85rem] leading-relaxed text-[#667085]">{item.s}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

export function SolutionsEditorialSection() {
  return (
    <section className="bg-white text-[#101828]">
      <AudienceBlock
        tag="For merchants"
        top="Everything a fashion store"
        bottom="needs to convert safely"
        intro="Upload product photos once, reuse size charts across your catalog, and embed try-on without rebuilding your storefront."
        ctaLabel="Get Started Free"
        ctaTo="/signup"
        items={[
          {
            t: 'Simple Product Setup',
            s: 'Upload garment images, choose category, add available colors and sizes, and link your checkout URL.',
            k: 'Minutes to live',
          },
          {
            t: 'Reusable Size Chart Library',
            s: 'Paste supplier text or upload a chart image inside Commerce & Sizing and assign across multiple products.',
            k: 'Paste or upload',
          },
          {
            t: 'Shopify & Custom Embeds',
            s: 'Connect your Shopify catalog or place the customizable Try-On button and QR code anywhere.',
            k: 'Storefront ready',
          },
          {
            t: 'Complete Your Look',
            s: 'Recommend matching tops, bottoms, and outerwear from your own catalog inside the try-on view.',
            k: 'Catalog upsells',
          },
        ]}
      />

      <AudienceBlock
        reverse
        tag="For shoppers"
        top="Everything a buyer needs"
        bottom="to pick the right size"
        intro="No account walls, no confusing sizing guesswork—just visual try-on and measurement-backed fit guidance."
        ctaLabel="Explore Product"
        ctaTo="/product"
        items={[
          {
            t: 'Zero Login Friction',
            s: 'Shoppers open your Try-On link or storefront button directly without creating an account.',
            k: 'Instant access',
          },
          {
            t: 'AI Photo Try-On',
            s: 'Upload a photo and compare before-and-after results using Slider, Side-by-Side, or Toggle views.',
            k: '3 compare modes',
          },
          {
            t: 'Smart Size + Size Guard',
            s: 'Receive a primary size match and zone-by-zone fit guidance backed by your actual garment chart.',
            k: 'Fit confidence',
          },
          {
            t: 'Direct Cart & Product Links',
            s: 'Jump straight to the merchant product page or WhatsApp order destination with variant details intact.',
            k: 'Seamless handoff',
          },
        ]}
      />
    </section>
  );
}

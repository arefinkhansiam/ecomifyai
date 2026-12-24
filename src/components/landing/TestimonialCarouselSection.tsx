import { Quote } from 'lucide-react';
import { Shell, Node, Heading, Reveal } from '@/components/landing/BlueprintPrimitives';
import { cn } from '@/lib/utils';

const TESTIMONIALS = [
  {
    name: 'Sample Boutique Owner',
    role: 'Apparel Merchant (Editable Placeholder)',
    brand: 'Storefront A',
    top: 'Faster sizing',
    bottom: 'decisions on mobile',
    body: 'Shoppers spend far less time guessing between M and L when Smart Size and AI Photo Try-On appear together.',
  },
  {
    name: 'Sample Fashion Lead',
    role: 'D2C Clothing Brand (Editable Placeholder)',
    brand: 'Storefront B',
    top: 'Two-minute',
    bottom: 'size chart setup',
    body: 'Uploading our existing size chart took two minutes and immediately made product pages clearer across all tops.',
  },
  {
    name: 'Sample E-commerce Lead',
    role: 'Online Apparel Store (Editable Placeholder)',
    brand: 'Storefront C',
    top: 'Predictable',
    bottom: 'credit usage',
    body: 'Having one universal credit wallet for AI Photo Try-On and daily utility tools keeps our monthly costs simple.',
  },
] as const;

export function TestimonialCarouselSection() {
  return (
    <section className="bg-white text-[#101828]">
      <Shell className="relative border-t border-dashed border-slate-200">
        <div className="border-b border-dashed border-slate-200 px-8 py-16 text-center">
          <Reveal>
            <Heading top="What merchants" bottom="say about Easibie" className="mx-auto" />
            <p className="mx-auto mt-4 max-w-lg text-[0.95rem] text-[#667085]">
              Sample preview quotes below are editable placeholders for verified merchant stories.
            </p>
          </Reveal>
        </div>

        <div className="grid md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={t.name}
              className={cn(
                'relative px-8 py-10 flex flex-col items-center text-center md:items-start md:text-left',
                i < 2 && 'border-b border-dashed border-slate-200 md:border-r md:border-b-0',
              )}
            >
              <Node className="left-0 top-0" />
              <Reveal delay={i * 90} className="w-full flex flex-col items-center md:items-start">
                <div className="flex w-full items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-[#EEF4FF] text-[#155EEF]">
                    <Quote className="size-5" />
                  </span>
                  <span className="text-[0.8rem] font-semibold text-[#667085]">{t.brand}</span>
                </div>
                <p className="mt-6 text-[0.85rem] font-bold text-[#101828]">
                  {t.name}{' '}
                  <span className="font-editorial text-[0.85rem] font-normal text-[#667085]">
                    &middot; {t.role}
                  </span>
                </p>
                <div className="mt-6 flex flex-col items-center text-center md:items-start md:text-left">
                  <Heading top={t.top} bottom={t.bottom} className="text-[1.35rem]" />
                  <p className="mt-3 text-[0.85rem] leading-relaxed text-[#667085]">{t.body}</p>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </Shell>
    </section>
  );
}

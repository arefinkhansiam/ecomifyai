import { Quote } from 'lucide-react';

const LEFT_TESTIMONIALS = [
  {
    name: 'Sample Boutique Owner',
    role: 'Apparel Merchant (Editable Placeholder)',
    quote:
      'Shoppers spend far less time guessing between M and L when Smart Size and AI Photo Try-On appear together.',
  },
  {
    name: 'Sample Store Lead',
    role: 'Fashion Brand Manager (Editable Placeholder)',
    quote:
      'Uploading our existing size chart took two minutes and immediately made product pages clearer on mobile.',
  },
] as const;

const RIGHT_TESTIMONIALS = [
  {
    name: 'Sample E-commerce Director',
    role: 'Online Clothing Store (Editable Placeholder)',
    quote:
      'Having one credit wallet for AI Photo Try-On and daily utility tools keeps our monthly costs predictable.',
  },
  {
    name: 'Sample Merchandising Lead',
    role: 'D2C Apparel Team (Editable Placeholder)',
    quote:
      'Complete Your Look lets us pair tops and bottoms from our own catalog right inside the try-on view.',
  },
] as const;

export function TestimonialCarouselSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[740px] text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D1E0FF] bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
            Merchant Feedback
          </span>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[40px]">
            Built to Help Shoppers Feel Confident Before Checkout
          </h2>
          <p className="mt-2.5 text-[13px] text-[#667085]">
            Sample preview quotes below are editable placeholders for merchant case studies.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
          {/* Left 2 stacked cards */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {LEFT_TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="flex-1 rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6"
              >
                <Quote className="h-5 w-5 text-[#155EEF]" />
                <p className="mt-3 text-[14.5px] leading-[1.6] text-[#344054]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="mt-5 border-t border-[#EAECF0] pt-3">
                  <p className="text-[13.5px] font-semibold text-[#101828]">{item.name}</p>
                  <p className="text-[12px] text-[#667085]">{item.role}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Center Highlighted Card */}
          <div className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between rounded-[24px] border-2 border-[#D1E0FF] bg-gradient-to-b from-[#EEF4FF] to-white p-7 shadow-[0_16px_44px_rgba(21,94,239,0.08)]">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#155EEF] px-3 py-1 text-[11.5px] font-semibold text-white">
                    Featured Workflow
                  </span>
                  <span className="text-[11.5px] font-medium text-[#667085]">
                    Editable Placeholder
                  </span>
                </div>

                <Quote className="mt-6 h-7 w-7 text-[#155EEF]" />
                <p className="mt-4 text-[17px] font-medium leading-[1.6] text-[#101828]">
                  &ldquo;Combining AI Photo Try-On with Smart Size and Size Guard gives shoppers a
                  clear visual and measurement answer before they click buy.&rdquo;
                </p>
              </div>

              <div className="mt-8 border-t border-[#D1E0FF] pt-5">
                <p className="text-[14px] font-semibold text-[#101828]">
                  Sample Fashion Merchant
                </p>
                <p className="text-[12.5px] text-[#667085]">
                  Multi-Category Apparel Storefront
                </p>
              </div>
            </div>
          </div>

          {/* Right 2 stacked cards */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {RIGHT_TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="flex-1 rounded-2xl border border-[#EAECF0] bg-[#FCFCFD] p-6"
              >
                <Quote className="h-5 w-5 text-[#155EEF]" />
                <p className="mt-3 text-[14.5px] leading-[1.6] text-[#344054]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="mt-5 border-t border-[#EAECF0] pt-3">
                  <p className="text-[13.5px] font-semibold text-[#101828]">{item.name}</p>
                  <p className="text-[12px] text-[#667085]">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

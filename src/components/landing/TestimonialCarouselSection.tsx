const PLACEHOLDER_TESTIMONIALS = [
  {
    id: "placeholder-1",
    quote:
      "Replace with verified merchant feedback once published. Shoppers can preview outfits directly on product pages before checkout.",
    author: "Merchant Name (Placeholder)",
    role: "Fashion Store Owner · Editable Placeholder",
  },
  {
    id: "placeholder-2",
    quote:
      "Replace with verified shopper feedback. Smart Size and Size Guard help customers pick the right size with confidence.",
    author: "Merchant Name (Placeholder)",
    role: "E-commerce Brand · Editable Placeholder",
  },
];

export function TestimonialCarouselSection() {
  return (
    <section className="bg-[#F8FAFC] py-16 lg:py-20 border-y border-[#E4E4E7]">
      <div className="mx-auto max-w-[1140px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.35fr] gap-8 items-center">
          {/* Left Metrics & Heading */}
          <div>
            <h2 className="text-[28px] sm:text-[34px] font-bold leading-[1.14] tracking-[-0.025em] text-[#09090B]">
              Helping shoppers feel confident before they buy.
            </h2>

            <div className="mt-7 grid grid-cols-2 gap-6">
              <div>
                <div className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#09090B]">
                  1 Credit
                </div>
                <div className="mt-1 text-[12.5px] text-[#52525B]">
                  Per new AI Try-On image
                </div>
              </div>
              <div>
                <div className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#09090B]">
                  4 Plans
                </div>
                <div className="mt-1 text-[12.5px] text-[#52525B]">
                  Free, Starter, Growth &amp; Scale
                </div>
              </div>
            </div>
          </div>

          {/* Right Two Editable Testimonial Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PLACEHOLDER_TESTIMONIALS.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E4E4E7] bg-white p-6 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <span className="text-[24px] leading-none font-serif text-[#155EEF]">“</span>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#09090B] font-medium m-0">
                    “{item.quote}”
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#F4F4F5]">
                  <div className="text-[13px] font-semibold text-[#09090B]">{item.author}</div>
                  <div className="text-[11.5px] text-[#71717A]">{item.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

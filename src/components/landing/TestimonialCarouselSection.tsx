import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

const SAMPLE_CARDS = [
  {
    id: "sample-1",
    quote:
      "Shoppers can preview how our linen shirts drape before ordering, and Smart Size flags tight chest fits right on the product page.",
    author: "Sample Apparel Store",
    role: "Illustrative Merchant Preview",
    tag: "AI Photo Try-On · Smart Size",
  },
  {
    id: "sample-2",
    quote:
      "Having Mix & Match trousers appear right below the try-on result makes it effortless for customers to build a full outfit from our catalog.",
    author: "Sample Menswear Brand",
    role: "Illustrative Merchant Preview",
    tag: "Same-Store Mix & Match",
  },
  {
    id: "sample-3",
    quote:
      "We pasted the Shopify snippet in minutes. Shoppers love comparing Before & After photos and sharing their look with QR cards.",
    author: "Sample Streetwear Label",
    role: "Illustrative Merchant Preview",
    tag: "Shopify · Shareable Cards",
  },
];

export function TestimonialCarouselSection() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SAMPLE_CARDS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused]);

  const prev = () => setIndex((i) => (i - 1 + SAMPLE_CARDS.length) % SAMPLE_CARDS.length);
  const next = () => setIndex((i) => (i + 1) % SAMPLE_CARDS.length);
  const current = SAMPLE_CARDS[index];

  return (
    <section className="bg-[#F8FAFC] py-20 lg:py-24 border-y border-[#E4E4E7]">
      <div className="mx-auto max-w-[1000px] px-5 sm:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="inline-flex items-center rounded-full bg-[#EEF4FF] px-3 py-1 text-[11.5px] font-semibold text-[#155EEF] mb-3">
            Illustrative Customer &amp; Merchant Preview
          </span>
          <h2 className="text-[28px] sm:text-[36px] font-bold leading-[1.15] tracking-[-0.025em] text-[#111111]">
            Designed for modern clothing brands.
          </h2>
          <p className="mt-3 text-[14.5px] text-[#52525B]">
            Sample preview cards demonstrating how Easibie showcases moderated reviews and merchant
            workflows.
          </p>
        </div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative rounded-2xl border border-[#E4E4E7] bg-white p-6 sm:p-10 shadow-sm"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 text-amber-500" aria-label="Sample 5 star rating">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} size={15} fill="currentColor" />
                  ))}
                  <span className="ml-2 text-[11px] font-medium text-[#71717A]">
                    Illustrative demo card
                  </span>
                </div>
                <span className="rounded-md bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-medium text-[#52525B]">
                  {current.tag}
                </span>
              </div>

              <blockquote className="text-[18px] sm:text-[21px] font-medium leading-[1.5] text-[#111111] m-0">
                “{current.quote}”
              </blockquote>

              <div className="pt-2 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] font-semibold text-[#111111]">{current.author}</div>
                  <div className="text-[12px] text-[#71717A]">{current.role}</div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous preview card"
                    className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] grid place-items-center text-[#111111]"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next preview card"
                    className="w-9 h-9 rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] grid place-items-center text-[#111111]"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-center gap-1.5">
            {SAMPLE_CARDS.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                aria-label={`Show preview card ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === index ? "w-6 bg-[#155EEF]" : "w-1.5 bg-[#D4D4D8]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

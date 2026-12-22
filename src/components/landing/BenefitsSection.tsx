import { motion } from "framer-motion";
import { Layers, Camera, BarChart2 } from "lucide-react";

const BENEFIT_ROWS = [
  {
    title: "More interactive product discovery",
    subtitle: "Browser-based flow",
    icon: Layers,
    heading: "Let shoppers test products without leaving your store",
    description:
      "Instead of scrolling past static product galleries, visitors can open the Easibie viewer directly from a storefront button or QR code and preview items against their own photo.",
  },
  {
    title: "A visual shopping experience",
    subtitle: "Single-photo AI compositing",
    icon: Camera,
    heading: "Turn existing catalog images into try-on previews",
    description:
      "Upload standard product photographs with optional extra angles. Easibie generates a clean hero preview and composites the item onto a shopper's uploaded or captured photo.",
  },
  {
    title: "Better understanding of shopper engagement",
    subtitle: "Built-in session tracking",
    icon: BarChart2,
    heading: "See which products attract views, tries, and saves",
    description:
      "Review session counts, try-on completions, likes, shares, device splits, and dwell time inside your merchant dashboard, with CSV export available on Growth plans.",
  },
];

export function BenefitsSection() {
  return (
    <section className="bg-[#F6F7F9] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
            Better product experiences start here.
          </h2>
          <p className="mt-4 text-[16px] text-[#595959]">
            Designed around how e-commerce teams actually upload, embed, and measure product
            try-ons.
          </p>
        </div>

        <div className="mt-14 space-y-6">
          {BENEFIT_ROWS.map((row, idx) => {
            const Icon = row.icon;
            return (
              <motion.div
                key={row.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="grid grid-cols-1 lg:grid-cols-[0.42fr_0.58fr] gap-6 lg:gap-12 items-center"
              >
                <div className="lg:pr-6">
                  <div className="text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[#111111] leading-snug">
                    {row.title}
                  </div>
                  <div className="mt-1.5 text-[13px] font-medium text-[#595959]">
                    {row.subtitle}
                  </div>
                </div>

                <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }} className="rounded-xl bg-white border border-[#E8EBF0] p-6 sm:p-8 shadow-[0_2px_12px_-4px_rgba(17,17,17,0.05)]">
                  <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#111111] font-medium m-0">
                    “{row.description}”
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#EEF4FF] text-[#155EEF] grid place-items-center shrink-0">
                      <Icon size={17} aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[13px] font-semibold text-[#111111]">{row.heading}</div>
                      <div className="text-[12px] text-[#595959]">Easibie Platform Capability</div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

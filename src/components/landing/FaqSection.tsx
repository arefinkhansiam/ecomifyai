import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "What is Easibie?",
    a: "Easibie is an AI Clothing Virtual Try-On SaaS platform for e-commerce stores. It turns standard clothing product photos into interactive AI Photo Try-On and 2D Live Camera Try-On experiences.",
  },
  {
    q: "How do AI Photo Try-On and 2D Live Camera Try-On work?",
    a: "For AI Photo Try-On, shoppers upload or capture a photo and AI composites the selected garment onto them with a Before & After comparison. For 2D Live Camera Try-On, Easibie aligns a transparent 2D garment overlay to the shopper's shoulders and hips in real time—no 3D models or 3D AR required.",
  },
  {
    q: "Which product categories are supported?",
    a: "Easibie focuses on clothing and apparel, including tops, shirts, jackets, dresses, knitwear, and trousers.",
  },
  {
    q: "How do Smart Size and Size Guard work?",
    a: "Merchants configure product-specific size charts (XS–XXL, numeric, EU, US, or UK). Shoppers enter their height, preferred fit, or body measurements to get a recommended size, confidence level, and Size Guard warnings when a selected size may be too tight or loose.",
  },
  {
    q: "How do AI Mix & Match and same-store upselling work?",
    a: "Easibie recommends complementary clothing items strictly from your own store catalog—using merchant-selected pairings, AI-assisted matching, or a hybrid of both.",
  },
  {
    q: "Do shoppers need to install an app?",
    a: "No. Everything runs directly in the shopper's mobile or desktop web browser via your storefront widget or hosted try-on link.",
  },
  {
    q: "Does Easibie support Shopify?",
    a: "Yes. Easibie includes Shopify OAuth product sync, a Liquid snippet for product templates, and universal <script> embed code for custom storefronts.",
  },
  {
    q: "Can I track shopper engagement?",
    a: "Yes. Easibie logs session views, try-on completions, Smart Size usage, Mix & Match clicks, share cards, and reviews inside your merchant dashboard.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[820px] px-5 sm:px-8">
        <div className="text-center">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
            Expert answers to your questions.
          </h2>
          <p className="mt-4 text-[16px] text-[#595959]">
            Clear details on how Easibie works, what categories are supported, and how to embed it.
          </p>
        </div>

        <div className="mt-12 divide-y divide-[#E8EBF0] border-t border-b border-[#E8EBF0]">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-button-${idx}`;
            return (
              <div key={item.q}>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full min-h-[56px] py-5 flex items-center justify-between gap-4 text-left hover:text-[#155EEF] transition-colors"
                >
                  <span className="text-[16px] font-semibold text-[#111111]">{item.q}</span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`shrink-0 text-[#595959] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#155EEF]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-5 pr-8 text-[15px] leading-[1.6] text-[#595959]"
                  >
                    {item.a}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

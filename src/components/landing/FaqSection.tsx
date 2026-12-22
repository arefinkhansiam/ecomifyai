import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "What is Easibie?",
    a: "Easibie is a SaaS platform for e-commerce merchants that turns standard product photographs into interactive AI virtual try-on and room placement experiences.",
  },
  {
    q: "How does AI Virtual Try-On work?",
    a: "You upload product images (and optional extra angles) in the dashboard. Shoppers open the viewer on your product page, capture or upload a photo, and our AI compositing pipeline generates a preview wearing or placing the item.",
  },
  {
    q: "Which product categories are supported?",
    a: "Easibie supports clothing (tops, bottoms, outerwear), accessories and jewellery (eyewear, watches, bags, necklaces), cosmetics (lipstick, blush, eyeshadow), and furniture or home decor.",
  },
  {
    q: "Do shoppers need to install an app?",
    a: "No. Everything runs directly in the shopper's mobile or desktop web browser via a responsive modal or hosted try-on link.",
  },
  {
    q: "How do I integrate Easibie into my store?",
    a: "Copy the universal <script> widget snippet, iframe code, direct try-on URL, or PNG QR code from your Easibie dashboard and paste it into any product template.",
  },
  {
    q: "Does Easibie support Shopify?",
    a: "Easibie includes a Shopify Liquid snippet you can paste into product templates (such as sections/main-product.liquid), alongside Shopify OAuth and catalog sync tools in the dashboard.",
  },
  {
    q: "Can I track shopper engagement?",
    a: "Yes. Easibie logs session views, try-on starts and completions, likes, shares, device types, countries, and dwell time in the Analytics and Customers views.",
  },
  {
    q: "How do I get started?",
    a: "Create a free account, upload your first product photo in the dashboard, and copy your embed snippet or QR code to test the try-on flow.",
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

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "What is Easibie?",
    a: "Easibie is an AI virtual try-on and intelligent sizing SaaS platform for e-commerce stores, featuring AI Photo Try-On, Smart Size, Size Guard, Size Chart Management, Complete Your Look, and Utility Tools.",
  },
  {
    q: "How does AI Photo Try-On work?",
    a: "Shoppers upload a photo or capture one in their browser, and Easibie generates a realistic AI Try-On preview showing the garment on them with a Before & After comparison.",
  },
  {
    q: "Do customers need an Easibie account?",
    a: "No. Customers can open your storefront Try-On link or widget and try on products without creating an account or signing in.",
  },
  {
    q: "How does the credit system work?",
    a: "Easibie uses one universal credit wallet across your workspace. 1 successful new AI Try-On image costs 1 credit, and utility tools deduct credits per completed execution according to their configured cost.",
  },
  {
    q: "Can I manage different size charts?",
    a: "Yes. You can create, paste from spreadsheets, extract from images, save reusable size charts, and assign different charts to specific products or categories.",
  },
  {
    q: "What are E-commerce Utility Tools?",
    a: "Built-in merchant tools including Profit Calculator, ROAS Calculator, Shipping Calculator, Discount Calculator, Product Pricing Calculator, Size Converter, and Title/Description Generators—powered by your universal credit wallet.",
  },
  {
    q: "Which e-commerce platforms are supported?",
    a: "Easibie supports direct store connection via OAuth as well as a Universal Embed Script and direct shareable Try-On links & QR codes for custom web storefronts.",
  },
  {
    q: "Can I change my subscription?",
    a: "Yes. You can upgrade or downgrade between Free, Starter, Growth, and Scale anytime from your dashboard Billing & Plans page while preserving your product data.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section id="faq" className="bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1060px] px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-bold leading-[1.14] tracking-[-0.025em] text-[#09090B]">
            Expert answers to your questions.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="border-b border-[#E4E4E7]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-[14.5px] font-medium text-[#09090B]">{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 text-[#52525B] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#155EEF]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="pb-4 text-[13.5px] leading-[1.6] text-[#52525B]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

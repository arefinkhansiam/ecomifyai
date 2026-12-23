import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import {
  Upload,
  Shirt,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Sliders,
  Lock,
} from "lucide-react";

const FUNNEL_STAGES = [
  { step: "Product Discovery", detail: "Shopper lands on product page" },
  { step: "Virtual Try-On", detail: "Photo or 2D live camera preview" },
  { step: "Size Guidance", detail: "Smart Size & Size Guard check" },
  { step: "Recommendations", detail: "Same-store Mix & Match upsells" },
  { step: "Purchase Decision", detail: "More confident checkout" },
];

const HOW_IT_WORKS = [
  {
    num: "01",
    title: "Upload Your Photo",
    desc: "Customers upload a photo or use the available 2D live camera preview right in their browser.",
    icon: Upload,
  },
  {
    num: "02",
    title: "Try On Clothing",
    desc: "AI helps customers visualize selected garments on their own photo with interactive Before & After comparison.",
    icon: Shirt,
  },
  {
    num: "03",
    title: "Shop With Confidence",
    desc: "Customers check Smart Size recommendations, browse matching items from your store, and make informed decisions.",
    icon: ShoppingBag,
  },
];

const TRUST_BADGES = [
  { label: "Secure Integration", icon: Lock },
  { label: "Shopify Integration", icon: Store },
  { label: "Privacy-Conscious Try-On", icon: ShieldCheck },
  { label: "AI-Powered Experience", icon: Sparkles },
  { label: "Mobile-Friendly Experience", icon: Smartphone },
  { label: "Merchant-Controlled Recommendations", icon: Sliders },
];

export function BenefitsSection() {
  return (
    <>
      {/* How It Works */}
      <section id="how-it-works" className="bg-[#F8FAFC] py-20 lg:py-24 border-b border-[#E4E4E7]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
              How Easibie works in three simple steps.
            </h2>
            <p className="mt-4 text-[16px] text-[#52525B]">
              No app download. No 3D modeling. Designed for modern clothing storefronts.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.num}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="rounded-xl border border-[#E4E4E7] bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold tracking-wider text-[#155EEF]">
                        STEP {item.num}
                      </span>
                      <span className="w-9 h-9 rounded-lg bg-[#EEF4FF] text-[#155EEF] grid place-items-center">
                        <Icon size={17} />
                      </span>
                    </div>
                    <h3 className="mt-4 text-[19px] font-semibold text-[#111111]">{item.title}</h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#52525B]">{item.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sales & Conversion Showcase + Shopify Integration + Trust */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 space-y-16">
          <div>
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-[#111111]">
                Turn Product Browsing Into Buying Confidence.
              </h2>
              <p className="mt-4 text-[16px] text-[#52525B]">
                Connect visual try-on, size guidance, and same-store product discovery in one guided
                shopping flow.
              </p>
            </div>

            {/* Animated 5-Stage Funnel */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {FUNNEL_STAGES.map((stage, idx) => (
                <motion.div
                  key={stage.step}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="relative rounded-xl border border-[#E4E4E7] bg-[#F8FAFC] p-4"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#155EEF]">
                    <span>0{idx + 1}</span>
                    {idx < FUNNEL_STAGES.length - 1 && (
                      <ArrowRight size={13} className="hidden lg:inline text-[#A1A1AA]" />
                    )}
                  </div>
                  <div className="mt-2 text-[14px] font-semibold text-[#111111]">{stage.step}</div>
                  <div className="mt-1 text-[12px] text-[#52525B]">{stage.detail}</div>
                </motion.div>
              ))}
            </div>

            {/* Shopify Integration Banner */}
            <div className="mt-10 rounded-2xl border border-[#E4E4E7] bg-[#F8FAFC] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="max-w-xl">
                <span className="rounded-md bg-[#EEF4FF] px-2.5 py-1 text-[11.5px] font-semibold text-[#155EEF]">
                  Storefront &amp; Shopify Integration
                </span>
                <h3 className="mt-3 text-[22px] font-bold text-[#111111]">
                  Connect your Shopify store or any custom storefront
                </h3>
                <p className="mt-2 text-[14.5px] text-[#52525B]">
                  Sync clothing products via Shopify OAuth, embed a single script tag or Liquid
                  snippet, and manage every recommendation directly in your Easibie dashboard.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/dashboard/shopify"
                  className="rounded-lg bg-[#111111] hover:bg-[#262626] text-white text-[13.5px] font-medium px-5 py-2.5 transition-colors"
                >
                  Connect Shopify
                </Link>
                <Link
                  to="/how-it-works"
                  className="rounded-lg border border-[#E4E4E7] bg-white hover:bg-[#FAFAFA] text-[#111111] text-[13.5px] font-medium px-5 py-2.5 transition-colors"
                >
                  Integration guide
                </Link>
              </div>
            </div>
          </div>

          {/* Truthful Trust Badges */}
          <div className="border-t border-[#E4E4E7] pt-12">
            <div className="text-center text-[12px] font-semibold uppercase tracking-wider text-[#71717A] mb-6">
              Built for reliability, privacy &amp; merchant control
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {TRUST_BADGES.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.label}
                    className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-3.5 flex flex-col items-center text-center gap-2"
                  >
                    <Icon size={17} className="text-[#155EEF]" aria-hidden="true" />
                    <span className="text-[12px] font-medium text-[#111111] leading-snug">
                      {b.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

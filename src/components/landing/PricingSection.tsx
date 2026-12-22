import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Check, Sparkles, Zap, Crown } from "lucide-react";
import { SkyBackdrop } from "./SkyBackdrop";
import { useAuth } from "@/lib/use-auth";

const PRICING_TIERS = [
  {
    id: "free" as const,
    name: "Free",
    tagline: "Perfect to get started",
    price: "$0",
    unit: "/month",
    limit: "1 Try-On product",
    icon: Sparkles,
    recommended: false,
    features: [
      "1 Try-On product",
      "Shareable link & QR code",
      "Works on mobile & desktop",
      "Photo upload & camera capture",
    ],
    cta: "Start for free",
  },
  {
    id: "starter" as const,
    name: "Starter",
    tagline: "Elevate your storefront",
    price: "$10",
    unit: "/month",
    limit: "10 Try-On products",
    icon: Zap,
    recommended: true,
    features: [
      "10 Try-On products",
      "Remove Easibie branding",
      "Analytics dashboard",
      "Shareable link & QR code",
      "Email support",
    ],
    cta: "Start Starter Plan",
  },
  {
    id: "growth" as const,
    name: "Growth",
    tagline: "Scalability for growing stores",
    price: "$39",
    unit: "/month",
    limit: "50 Try-On products",
    icon: Crown,
    recommended: false,
    features: [
      "50 Try-On products",
      "Custom brand colours & gradient",
      "Remove Easibie branding",
      "Analytics & CSV export",
      "Same-category recommendations",
    ],
    cta: "Start Growth Plan",
  },
];

export function PricingSection() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSelect = (planId: "free" | "starter" | "growth") => {
    if (planId === "free") {
      navigate({ to: "/auth", search: { mode: "signup" } });
      return;
    }
    const target = `/checkout?plan=${planId}`;
    if (!user) {
      navigate({ to: "/auth", search: { mode: "signup", redirect: target } });
      return;
    }
    window.location.href = target;
  };

  return (
    <section id="pricing">
      <SkyBackdrop scrim className="py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-white">
              Simple pricing for smarter shopping.
            </h2>
            <p className="mt-4 text-[16px] text-[#EFF6FF]">
              Choose a plan that fits your store and start creating more interactive shopping
              experiences.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_TIERS.map((tier, idx) => {
              const Icon = tier.icon;
              return (
                <motion.div
                  key={tier.id}
                  whileHover={{ y: -4 }}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className={`rounded-2xl bg-white p-7 sm:p-8 flex flex-col justify-between ${
                    tier.recommended
                      ? "border-2 border-[#111111] shadow-[0_28px_60px_-24px_rgba(17,17,17,0.35)]"
                      : "border border-[#E8EBF0] shadow-[0_16px_40px_-24px_rgba(17,17,17,0.22)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#155EEF] text-white grid place-items-center shrink-0">
                          <Icon size={16} aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className="text-[16px] font-semibold text-[#111111] m-0">
                            {tier.name}
                          </h3>
                          <p className="text-[12px] text-[#595959] m-0">{tier.tagline}</p>
                        </div>
                      </div>
                      {tier.recommended && (
                        <span className="rounded-md bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#155EEF]">
                          Recommended
                        </span>
                      )}
                    </div>

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="text-[36px] font-bold tracking-tight text-[#111111]">
                        {tier.price}
                      </span>
                      <span className="text-[14px] text-[#595959]">{tier.unit}</span>
                    </div>
                    <div className="mt-1 text-[12px] font-medium text-[#595959]">{tier.limit}</div>

                    <button
                      type="button"
                      onClick={() => handleSelect(tier.id)}
                      className={`mt-6 w-full min-h-[44px] inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-[14px] font-medium transition-colors ${
                        tier.recommended
                          ? "bg-[#111111] hover:bg-[#262626] text-white"
                          : "bg-[#F6F7F9] hover:bg-[#E8EBF0] text-[#111111] border border-[#E8EBF0]"
                      }`}
                    >
                      {tier.cta}
                    </button>

                    <div className="mt-6 pt-6 border-t border-[#E8EBF0]">
                      <div className="text-[12px] font-semibold text-[#111111] mb-3">
                        What's included
                      </div>
                      <ul className="space-y-2.5">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5 text-[13px] text-[#595959]">
                            <Check
                              size={15}
                              className="text-[#155EEF] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </SkyBackdrop>
    </section>
  );
}

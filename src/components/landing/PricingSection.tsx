import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Check, Sparkles, Zap, Crown, Rocket } from "lucide-react";
import { SkyBackdrop } from "./SkyBackdrop";
import { useAuth } from "@/lib/use-auth";
import {
  SUBSCRIPTION_PLANS,
  UNIVERSAL_CREDIT_RULE_COPY,
  type PlanId,
} from "@/lib/plans";

const ICONS: Record<PlanId, typeof Sparkles> = {
  free: Sparkles,
  starter: Zap,
  growth: Crown,
  scale: Rocket,
};

export function PricingSection() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSelect = (planId: PlanId) => {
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
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-[28px] sm:text-[36px] lg:text-[42px] font-bold leading-[1.14] tracking-[-0.025em] text-white">
              Simple plans. Smarter shopping experiences.
            </h2>
            <p className="mt-4 text-[16px] text-[#EFF6FF]">
              {UNIVERSAL_CREDIT_RULE_COPY}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {SUBSCRIPTION_PLANS.map((tier, idx) => {
              const Icon = ICONS[tier.id];
              return (
                <motion.div
                  key={tier.id}
                  whileHover={{ y: -4 }}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className={`rounded-2xl bg-white p-6 flex flex-col justify-between ${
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

                    <div className="mt-5 flex items-baseline gap-1.5">
                      <span className="text-[34px] font-bold tracking-tight text-[#111111]">
                        {tier.priceLabel}
                      </span>
                      <span className="text-[13px] text-[#595959]">{tier.unit}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11.5px] font-semibold">
                      <span className="rounded-md bg-[#EEF4FF] px-2 py-0.5 text-[#155EEF]">
                        {tier.monthlyCredits.toLocaleString()} credits/mo
                      </span>
                      <span className="rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[#111111]">
                        {tier.productLimit} products
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelect(tier.id)}
                      className={`mt-5 w-full min-h-[42px] inline-flex items-center justify-center rounded-lg px-4 py-2 text-[13.5px] font-medium transition-colors ${
                        tier.recommended
                          ? "bg-[#111111] hover:bg-[#262626] text-white"
                          : "bg-[#F6F7F9] hover:bg-[#E8EBF0] text-[#111111] border border-[#E8EBF0]"
                      }`}
                    >
                      {tier.cta}
                    </button>

                    <div className="mt-5 pt-5 border-t border-[#E8EBF0]">
                      <div className="text-[12px] font-semibold text-[#111111] mb-3">
                        What&apos;s included
                      </div>
                      <ul className="space-y-2">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-[12.5px] text-[#595959]">
                            <Check
                              size={14}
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

import { useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useAuth } from "@/lib/use-auth";
import {
  SUBSCRIPTION_PLANS,
  UNIVERSAL_CREDIT_RULE_COPY,
  type PlanId,
} from "@/lib/plans";

export type Plan = {
  id: PlanId;
  name: string;
  tagline: string;
  price: string;
  unit: string;
  monthlyCredits: number;
  productLimit: number;
  features: string[];
  excluded?: string[];
  cta: string;
  href: string;
  badge?: "best";
  badgeText?: string;
};

export const PLANS: Plan[] = SUBSCRIPTION_PLANS.map((p) => ({
  id: p.id,
  name: p.name,
  tagline: p.tagline,
  price: p.priceLabel,
  unit: p.unit,
  monthlyCredits: p.monthlyCredits,
  productLimit: p.productLimit,
  features: p.features,
  cta: p.cta,
  href: p.href,
  badge: p.recommended ? "best" : undefined,
  badgeText: p.badgeText,
}));

const OCEAN_DEEP = "#155EEF";

export function PricingCards() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const go = (p: Plan) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (p.id === "free") {
      navigate({ to: "/auth", search: { mode: "signup" } });
      return;
    }
    if (!user) {
      navigate({ to: "/auth", search: { mode: "signup", redirect: p.href } as any });
      return;
    }
    window.location.href = p.href;
  };

  return (
    <div className="mx-auto max-w-[1280px]">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-5 items-stretch">
        {PLANS.map((p) => {
          const isBest = p.badge === "best";

          return (
            <div key={p.id} className="relative flex group">
              {isBest && p.badgeText && (
                <div
                  className="absolute left-1/2 -translate-x-1/2 -top-3.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white px-4 py-1 rounded-full z-10 whitespace-nowrap bg-[#155EEF] shadow-md"
                >
                  {p.badgeText}
                </div>
              )}

              <div
                className="relative flex flex-col w-full bg-white rounded-2xl overflow-hidden transition-all duration-300 group-hover:-translate-y-1"
                style={{
                  border: isBest ? `2px solid ${OCEAN_DEEP}` : "1px solid #E4E4E7",
                  boxShadow: isBest
                    ? "0 24px 60px -24px rgba(21,94,239,0.28)"
                    : "0 4px 20px -12px rgba(9,9,11,0.08)",
                }}
              >
                <div className="p-6 lg:p-7 flex flex-col flex-1">
                  <h3 className="font-display text-[14px] font-bold uppercase tracking-[0.14em] text-[#09090B]">
                    {p.name}
                  </h3>
                  <p className="text-[12.5px] text-[#71717A] mt-1">{p.tagline}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-[36px] font-extrabold tracking-tight text-[#09090B]">
                      {p.price}
                    </span>
                    <span className="text-[13px] text-[#71717A]">{p.unit}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11.5px] font-semibold">
                    <span className="rounded-md bg-[#EEF4FF] text-[#155EEF] px-2.5 py-1">
                      {p.monthlyCredits.toLocaleString()} credits/mo
                    </span>
                    <span className="rounded-md bg-[#F4F4F5] text-[#09090B] px-2.5 py-1">
                      {p.productLimit} products
                    </span>
                  </div>

                  <a
                    href={p.href}
                    onClick={go(p)}
                    className={`mt-5 w-full min-h-[42px] inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                      isBest
                        ? "bg-[#155EEF] text-white hover:bg-[#1149C7]"
                        : "bg-[#09090B] text-white hover:bg-[#27272A]"
                    }`}
                  >
                    {p.cta}
                  </a>

                  <ul className="mt-6 pt-5 border-t border-[#E4E4E7] space-y-2.5 flex-1">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[12.5px] text-[#09090B]">
                        <Check size={14} className="text-[#155EEF] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-center text-[12.5px] text-[#52525B]">
        {UNIVERSAL_CREDIT_RULE_COPY}
      </p>
    </div>
  );
}

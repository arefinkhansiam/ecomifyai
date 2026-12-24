import { useNavigate } from '@tanstack/react-router';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/use-auth';
import {
  SUBSCRIPTION_PLANS,
  UNIVERSAL_CREDIT_RULE_COPY,
  type PlanId,
} from '@/lib/plans';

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
  badge?: 'best';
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
  badge: p.recommended ? 'best' : undefined,
  badgeText: p.badgeText,
}));

export function PricingCards() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const paidPlans = PLANS.filter((p) => p.id !== 'free');
  const freePlan = PLANS.find((p) => p.id === 'free');

  const go = (p: Plan) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (p.id === 'free') {
      navigate({ to: '/auth', search: { mode: 'signup' } });
      return;
    }
    if (user) {
      navigate({ to: '/checkout', search: { plan: p.id } });
    } else {
      navigate({ to: '/auth', search: { mode: 'signup', redirect: `/checkout?plan=${p.id}` } });
    }
  };

  return (
    <div className="space-y-6">
      {/* Row 1: 3 Premium Cards (Starter $29, Growth $49 Recommended, Scale $99) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {paidPlans.map((plan) => {
          const isRecommended = plan.id === 'growth' || plan.badge === 'best';
          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between overflow-hidden rounded-[22px] bg-white p-7 transition-all duration-200 ${
                isRecommended
                  ? 'border-2 border-[#155EEF] shadow-[0_24px_56px_rgba(21,94,239,0.14)]'
                  : 'border border-[#EAECF0] shadow-[0_6px_24px_rgba(16,24,40,0.04)] hover:border-[#D1E0FF] hover:shadow-[0_14px_36px_rgba(16,24,40,0.07)]'
              }`}
            >
              {isRecommended && (
                <div className="absolute inset-x-0 top-0 h-1.5 bg-[#155EEF]" />
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold uppercase tracking-wide text-[#344054]">
                    {plan.name}
                  </span>
                  {isRecommended && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FF] px-3 py-1 text-[11.5px] font-semibold text-[#155EEF]">
                      <Sparkles className="h-3 w-3" />
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-[42px] font-bold tracking-[-0.03em] text-[#101828]">
                    {plan.price}
                  </span>
                  <span className="text-[14px] text-[#667085]">{plan.unit}</span>
                </div>

                <p className="mt-2 text-[14px] leading-[1.55] text-[#667085]">{plan.tagline}</p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-xl border border-[#EAECF0] bg-[#F9FAFB] p-3.5">
                  <div>
                    <p className="text-[11px] font-medium text-[#667085]">Monthly Credits</p>
                    <p className="text-[16px] font-bold text-[#101828]">
                      {plan.monthlyCredits.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-[#667085]">Product Limit</p>
                    <p className="text-[16px] font-bold text-[#101828]">
                      Up to {plan.productLimit}
                    </p>
                  </div>
                </div>

                <div className="my-6 border-t border-[#EAECF0]" />

                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#667085]">
                  What&apos;s Included
                </p>
                <ul className="mt-3.5 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[13.5px] text-[#344054]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#155EEF]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={go(plan)}
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-3 text-[14px] font-semibold transition-all cursor-pointer ${
                  isRecommended
                    ? 'bg-[#155EEF] text-white hover:bg-[#104BCC] shadow-[0_4px_12px_rgba(21,94,239,0.28)]'
                    : 'border border-[#D0D5DD] bg-white text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF]'
                }`}
              >
                {plan.cta || `Choose ${plan.name}`}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Row 2: Wide Horizontal Free Plan Banner */}
      {freePlan && (
        <div className="rounded-[22px] border border-[#EAECF0] bg-white p-6 sm:p-8 shadow-[0_6px_24px_rgba(16,24,40,0.04)] transition-colors hover:border-[#D1E0FF]">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3 lg:max-w-[780px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-[#EEF4FF] px-3 py-1 text-[12px] font-semibold text-[#155EEF]">
                  Free Plan
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[28px] font-bold tracking-[-0.02em] text-[#101828]">
                    {freePlan.price}
                  </span>
                  <span className="text-[13.5px] text-[#667085]">{freePlan.unit}</span>
                </div>
                <span className="text-[13.5px] font-medium text-[#475467]">
                  &bull; {freePlan.monthlyCredits} monthly credits &bull; Up to{' '}
                  {freePlan.productLimit} products
                </span>
              </div>

              <p className="text-[14.5px] text-[#667085]">{freePlan.tagline}</p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                {freePlan.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#344054]"
                  >
                    <Check className="h-4 w-4 text-[#155EEF]" />
                    {feat}
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={go(freePlan)}
                className="inline-flex w-full lg:w-auto items-center justify-center gap-2 rounded-[10px] border border-[#155EEF] bg-[#EEF4FF] px-6 py-3 text-[14px] font-semibold text-[#155EEF] transition-colors hover:bg-[#155EEF] hover:text-white cursor-pointer"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="text-center text-[13px] text-[#667085]">{UNIVERSAL_CREDIT_RULE_COPY}</p>
    </div>
  );
}

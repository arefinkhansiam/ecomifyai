import { useNavigate } from '@tanstack/react-router';
import { Check, ArrowRight, Sparkles, Zap, Rocket, Crown } from 'lucide-react';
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

const PLAN_ICONS: Record<string, typeof Zap> = {
  starter: Zap,
  growth: Rocket,
  scale: Crown,
};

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
      {/* Row 1: 3D-Shaded Premium Cards (Starter $29, Growth $49 Recommended, Scale $99) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {paidPlans.map((plan) => {
          const isRecommended = plan.id === 'growth' || plan.badge === 'best';
          const PlanIcon = PLAN_ICONS[plan.id] || Sparkles;
          return (
            <div
              key={plan.id}
              className={`surface-3d relative flex flex-col justify-between overflow-hidden rounded-[24px] p-7 transition-all duration-200 hover:-translate-y-1 ${
                isRecommended
                  ? 'border-2 border-[#155EEF] shadow-[0_24px_60px_rgba(21,94,239,0.16)]'
                  : 'border border-slate-200 hover:border-[#D1E0FF]'
              }`}
            >
              {isRecommended && (
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#155EEF] via-[#60A5FA] to-[#155EEF]" />
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex size-10 items-center justify-center rounded-xl ${
                        isRecommended
                          ? 'icon-3d-blue text-white'
                          : 'icon-3d-soft border border-[#D1E0FF] text-[#155EEF]'
                      }`}
                    >
                      <PlanIcon className="size-5" />
                    </span>
                    <span className="text-[14px] font-bold uppercase tracking-[0.1em] text-[#101828]">
                      {plan.name}
                    </span>
                  </div>
                  {isRecommended && (
                    <span className="icon-3d-soft inline-flex items-center gap-1 rounded-full border border-[#D1E0FF] px-3 py-1 text-[11px] font-bold text-[#155EEF]">
                      <Sparkles className="h-3 w-3" />
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-[42px] font-black tracking-[-0.03em] text-[#101828]">
                    {plan.price}
                  </span>
                  <span className="text-[14px] text-[#667085]">{plan.unit}</span>
                </div>

                <p className="mt-2 text-[14px] leading-[1.55] text-[#667085]">{plan.tagline}</p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-[inset_0_1px_3px_rgba(16,24,40,0.03)]">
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

                <div className="my-6 border-t border-dashed border-slate-200" />

                <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#667085]">
                  What&apos;s Included
                </p>
                <ul className="mt-3.5 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[13.5px] text-[#344054]"
                    >
                      <span className="icon-3d-soft mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-[#D1E0FF] text-[#155EEF]">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={go(plan)}
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-[14px] font-bold transition-all cursor-pointer ${
                  isRecommended
                    ? 'icon-3d-blue text-white hover:opacity-95'
                    : 'surface-3d border border-slate-200 text-[#101828] hover:border-[#155EEF] hover:text-[#155EEF]'
                }`}
              >
                {plan.cta || `Choose ${plan.name}`}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Row 2: Wide 3D-Shaded Horizontal Free Plan Banner */}
      {freePlan && (
        <div className="surface-3d rounded-[24px] border border-dashed border-[#D1E0FF] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3 lg:max-w-[780px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="icon-3d-blue rounded-full px-3.5 py-1 text-[12px] font-bold text-white">
                  Free Plan
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[28px] font-black tracking-[-0.02em] text-[#101828]">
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
                className="icon-3d-soft inline-flex w-full lg:w-auto items-center justify-center gap-2 rounded-full border border-[#D1E0FF] px-6 py-3 text-[14px] font-bold text-[#155EEF] transition-all hover:scale-[1.02] cursor-pointer"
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

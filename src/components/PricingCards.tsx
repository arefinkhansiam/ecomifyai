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
              className={`relative flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#09090b] p-7 transition-all duration-200 ${
                isRecommended
                  ? 'border-2 border-[#155EEF] shadow-[0_24px_64px_rgba(21,94,239,0.22)]'
                  : 'border border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {isRecommended && (
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#155EEF] via-[#60A5FA] to-[#155EEF]" />
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-zinc-300">
                    {plan.name}
                  </span>
                  {isRecommended && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#155EEF]/20 border border-[#155EEF]/40 px-3 py-1 text-[11px] font-bold text-[#93C5FD]">
                      <Sparkles className="h-3 w-3" />
                      Recommended
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-[42px] font-black tracking-[-0.03em] text-white">
                    {plan.price}
                  </span>
                  <span className="text-[14px] text-zinc-400">{plan.unit}</span>
                </div>

                <p className="mt-2 text-[14px] leading-[1.55] text-zinc-400">{plan.tagline}</p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-xl border border-zinc-800 bg-black p-3.5">
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500">Monthly Credits</p>
                    <p className="text-[16px] font-bold text-white">
                      {plan.monthlyCredits.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500">Product Limit</p>
                    <p className="text-[16px] font-bold text-white">
                      Up to {plan.productLimit}
                    </p>
                  </div>
                </div>

                <div className="my-6 border-t border-dashed border-zinc-800" />

                <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-zinc-500">
                  What&apos;s Included
                </p>
                <ul className="mt-3.5 space-y-2.5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[13.5px] text-zinc-300"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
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
                    ? 'bg-[#155EEF] text-white hover:bg-[#104BCC] shadow-[0_8px_24px_rgba(21,94,239,0.4)]'
                    : 'border border-zinc-700 bg-zinc-900 text-white hover:border-[#155EEF] hover:bg-[#155EEF]'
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
        <div className="rounded-[22px] border border-dashed border-zinc-700 bg-[#09090b] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-3 lg:max-w-[780px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-[#155EEF]/20 border border-[#155EEF]/40 px-3 py-1 text-[12px] font-bold text-[#93C5FD]">
                  Free Plan
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-[28px] font-black tracking-[-0.02em] text-white">
                    {freePlan.price}
                  </span>
                  <span className="text-[13.5px] text-zinc-400">{freePlan.unit}</span>
                </div>
                <span className="text-[13.5px] font-medium text-zinc-400">
                  &bull; {freePlan.monthlyCredits} monthly credits &bull; Up to{' '}
                  {freePlan.productLimit} products
                </span>
              </div>

              <p className="text-[14.5px] text-zinc-400">{freePlan.tagline}</p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
                {freePlan.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-300"
                  >
                    <Check className="h-4 w-4 text-[#60A5FA]" />
                    {feat}
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={go(freePlan)}
                className="inline-flex w-full lg:w-auto items-center justify-center gap-2 rounded-full border border-[#155EEF] bg-[#155EEF]/15 px-6 py-3 text-[14px] font-bold text-[#93C5FD] transition-colors hover:bg-[#155EEF] hover:text-white cursor-pointer"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="text-center text-[13px] text-zinc-500">{UNIVERSAL_CREDIT_RULE_COPY}</p>
    </div>
  );
}

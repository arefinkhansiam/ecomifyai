import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { switchWorkspacePlan } from "@/lib/billing.functions";
import { PLANS, type Plan } from "@/components/PricingCards";
import { normalizePlanId, UNIVERSAL_CREDIT_RULE_COPY, type PlanId } from "@/lib/plans";
import { PageHeader } from "@/components/dashboard/SaasPrimitives";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Loader2,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/plans")({
  component: ChangePlanPage,
});

const ICONS: Record<PlanId, typeof Sparkles> = {
  free: Sparkles,
  starter: Zap,
  growth: Crown,
  scale: Rocket,
};

function ChangePlanPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const switchPlanFn = useServerFn(switchWorkspacePlan);
  const [currentPlan, setCurrentPlan] = useState<PlanId>("free");
  const [selected, setSelected] = useState<PlanId>("free");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("user_plans")
      .select("plan")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        const p = normalizePlanId(data?.plan);
        setCurrentPlan(p);
        setSelected(p);
        setLoading(false);
      });
  }, [user]);

  const applyPlan = async (targetPlan: Plan["id"]) => {
    if (!user || targetPlan === currentPlan) return;
    setBusy(true);
    try {
      await switchPlanFn({ data: { plan: targetPlan } });
      toast.success(`Switched to ${PLANS.find((p) => p.id === targetPlan)?.name ?? targetPlan} plan`);
      navigate({ to: "/dashboard/billing" });
    } catch (e: any) {
      toast.error(e?.message || "Could not change plan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardShell title="Change Plan">
      <PageHeader
        title="Choose Your Workspace Plan"
        description={UNIVERSAL_CREDIT_RULE_COPY}
        actions={
          <Link
            to="/dashboard/billing"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
          >
            <ArrowLeft size={14} /> Back to Billing
          </Link>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-xl border border-[#E4E4E7] bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((p) => {
            const Icon = ICONS[p.id];
            const isCurrent = p.id === currentPlan;
            const isSelected = p.id === selected;
            return (
              <div
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={`rounded-xl border bg-white p-5 flex flex-col justify-between cursor-pointer transition-all ${
                  isSelected
                    ? "border-[#155EEF] ring-1 ring-[#155EEF]"
                    : "border-[#E4E4E7] hover:border-[#D4D4D8]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-9 h-9 rounded-lg grid place-items-center shrink-0 ${
                        isSelected ? "bg-[#155EEF] text-white" : "bg-[#F4F4F5] text-[#52525B]"
                      }`}
                    >
                      <Icon size={16} />
                    </span>
                    {isCurrent ? (
                      <span className="rounded-md bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#155EEF]">
                        Current Plan
                      </span>
                    ) : p.badge ? (
                      <span className="rounded-md bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#155EEF]">
                        {p.badgeText || "Recommended"}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4">
                    <h3 className="text-[16px] font-semibold text-[#09090B] m-0">{p.name}</h3>
                    <p className="text-[12px] text-[#71717A] mt-0.5 m-0">{p.tagline}</p>
                  </div>

                  <div className="mt-4 pb-4 border-b border-[#E4E4E7]">
                    <div className="flex items-baseline gap-1">
                      <span className="text-[30px] font-bold text-[#09090B]">{p.price}</span>
                      <span className="text-[12.5px] text-[#71717A]">{p.unit}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      <span className="rounded bg-[#EEF4FF] px-2 py-0.5 text-[#155EEF]">
                        {p.monthlyCredits.toLocaleString()} credits/mo
                      </span>
                      <span className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#09090B]">
                        {p.productLimit} products
                      </span>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[12.5px] text-[#09090B]">
                        <Check size={13} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent || busy}
                  onClick={(e) => {
                    e.stopPropagation();
                    applyPlan(p.id);
                  }}
                  className={`mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors ${
                    isCurrent
                      ? "bg-[#F4F4F5] text-[#71717A] cursor-default"
                      : "bg-[#155EEF] text-white hover:bg-[#1149C7]"
                  } disabled:opacity-60`}
                >
                  {busy && isSelected ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : isCurrent ? (
                    "Active Plan"
                  ) : (
                    <>
                      Switch to {p.name} <ArrowRight size={13} />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}

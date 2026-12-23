import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { downgradeToFreePlan } from "@/lib/billing.functions";
import {
  CheckCircle2,
  CreditCard,
  Sparkles,
  Crown,
  Zap,
  Gem,
  X,
  Check,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { PLANS, type Plan } from "@/components/PricingCards";
import { PageHeader, SectionCard, StatusBadge } from "@/components/dashboard/SaasPrimitives";

export const Route = createFileRoute("/_authenticated/dashboard/billing")({
  component: BillingPage,
});

const ICONS: Record<Plan["id"], typeof Sparkles> = {
  free: Sparkles,
  starter: Zap,
  growth: Crown,
  pro: Gem,
};

function BillingPage() {
  const { user } = useAuth();
  const [plan, setPlan] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  const refresh = async () => {
    if (!user) return;
    const { data: p } = await supabase
      .from("user_plans")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();
    setPlan(p);
    const { data: h } = await supabase
      .from("payment_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setHistory(h ?? []);
  };

  useEffect(() => {
    refresh();
  }, [user]);

  const current = PLANS.find((p) => p.id === (plan?.plan ?? "free")) ?? PLANS[0];
  const billingStatus = plan?.billing_status ?? "active";

  return (
    <DashboardShell title="Billing">
      <PageHeader
        title="Plan & Billing"
        description="View your active workspace plan, feature limits, and plan history."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1149C7] transition-colors"
          >
            Change plan <ArrowRight size={14} />
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard
          title="Current plan"
          className="lg:col-span-2"
          actions={
            <StatusBadge
              status={billingStatus === "active" || billingStatus === "trialing" ? "ready" : "processing"}
              label={billingStatus}
            />
          }
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#E4E4E7]">
            <div>
              <div className="text-[26px] font-bold tracking-tight text-[#09090B]">{current.name}</div>
              <div className="text-[13px] text-[#71717A] mt-0.5">{current.tagline}</div>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-[28px] font-bold text-[#09090B]">{current.price}</span>
              <span className="text-[13px] text-[#71717A]">/ month</span>
            </div>
          </div>

          <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4">
            {current.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-[13px] text-[#09090B]">
                <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Billing Status">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#09090B]">
            <CreditCard size={15} className="text-[#155EEF]" />
            <span>Workspace Preview Mode</span>
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[#71717A]">
            External payment processing is not enabled in this build. Plan tiers are managed
            through your workspace records.
          </p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 w-full rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA] transition-colors"
          >
            Compare plans
          </button>
        </SectionCard>
      </div>

      <SectionCard title="Plan & Billing History" className="mt-5">
        {history.length === 0 ? (
          <p className="text-[13px] text-[#71717A] m-0">No billing records yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-5 -my-5">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11.5px] text-[#71717A]">
                <tr>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Plan</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {history.map((h) => (
                  <tr key={h.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-5 py-3 text-[#09090B]">
                      {new Date(h.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-[#09090B] capitalize">{h.plan}</td>
                    <td className="px-5 py-3 text-[#09090B]">${h.amount_usd}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status="ready" label={h.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {open && (
        <ChangePlanModal
          current={current.id}
          onClose={() => setOpen(false)}
          onChanged={() => {
            setOpen(false);
            refresh();
          }}
        />
      )}
    </DashboardShell>
  );
}

function ChangePlanModal({
  current,
  onClose,
  onChanged,
}: {
  current: Plan["id"];
  onClose: () => void;
  onChanged: () => void;
}) {
  const { user } = useAuth();
  const downgradeFree = useServerFn(downgradeToFreePlan);
  const [selected, setSelected] = useState<Plan["id"]>(current);
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    if (!user || selected === current) return onClose();
    setBusy(true);
    try {
      if (selected === "free") {
        await downgradeFree();
        toast.success("Switched to Free plan");
        onChanged();
      } else {
        window.location.href = `/checkout?plan=${selected}`;
      }
    } catch (e: any) {
      toast.error(e.message ?? "Could not change plan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#E4E4E7] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 flex items-center justify-between border-b border-[#E4E4E7] bg-[#FAFAFA]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717A]">
              Choose your plan
            </div>
            <div className="text-[17px] font-bold text-[#09090B]">Change workspace plan</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg border border-[#E4E4E7] bg-white grid place-items-center text-[#52525B] hover:bg-[#F4F4F5]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PLANS.map((p) => {
            const Icon = ICONS[p.id];
            const isCurrent = p.id === current;
            const isSelected = p.id === selected;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p.id)}
                className={`text-left rounded-xl p-4 border transition relative ${
                  isSelected
                    ? "border-[#155EEF] bg-[#EEF4FF]/60"
                    : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA]"
                }`}
              >
                {isCurrent && (
                  <span className="absolute top-3 right-3 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EEF4FF] text-[#155EEF]">
                    Current
                  </span>
                )}
                <div className="flex items-start gap-3">
                  <span
                    className={`w-9 h-9 rounded-lg grid place-items-center shrink-0 ${
                      isSelected ? "bg-[#155EEF] text-white" : "bg-[#F4F4F5] text-[#52525B]"
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-[14px] text-[#09090B]">{p.name}</div>
                    <div className="text-[20px] font-bold text-[#09090B] mt-0.5">
                      {p.price}
                      <span className="text-[11px] font-normal text-[#71717A]"> /mo</span>
                    </div>
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-1.5 text-[12px] text-[#52525B]">
                      <Check size={12} className="mt-0.5 shrink-0 text-emerald-600" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        <div className="px-5 py-4 border-t border-[#E4E4E7] bg-[#FAFAFA] flex items-center justify-between gap-3 flex-wrap">
          <div className="text-[12px] text-[#71717A]">
            Workspace preview mode — no external card charges are processed.
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-4 py-2 rounded-lg border border-[#E4E4E7] bg-white text-[12.5px] font-medium text-[#52525B] hover:bg-[#F4F4F5]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={apply}
              disabled={busy || selected === current}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#155EEF] hover:bg-[#1149C7] text-[12.5px] font-semibold text-white disabled:opacity-50"
            >
              {busy ? <Loader2 size={13} className="animate-spin" /> : <ArrowRight size={13} />}
              {selected === current
                ? "Already on this plan"
                : selected === "free"
                  ? "Switch to Free"
                  : "Select plan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

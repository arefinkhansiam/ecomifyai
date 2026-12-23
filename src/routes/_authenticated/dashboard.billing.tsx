import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { CheckCircle2, CreditCard, ArrowRight } from "lucide-react";
import { PLANS } from "@/components/PricingCards";
import { PageHeader, SectionCard, StatusBadge } from "@/components/dashboard/SaasPrimitives";

export const Route = createFileRoute("/_authenticated/dashboard/billing")({
  component: BillingPage,
});

function BillingPage() {
  const { user } = useAuth();
  const [plan, setPlan] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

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
          <Link
            to="/dashboard/plans"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1149C7] transition-colors"
          >
            Change plan <ArrowRight size={14} />
          </Link>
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
          <Link
            to="/dashboard/plans"
            className="mt-4 w-full inline-flex items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA] transition-colors"
          >
            Compare plans
          </Link>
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

    </DashboardShell>
  );
}

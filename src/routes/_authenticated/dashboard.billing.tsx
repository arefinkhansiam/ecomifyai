import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { getCreditWalletOverviewFn } from "@/lib/credits.functions";
import type { CreditLedgerEntry, CreditWalletState } from "@/lib/credits";
import { PLANS } from "@/components/PricingCards";
import { UNIVERSAL_CREDIT_RULE_COPY, normalizePlanId } from "@/lib/plans";
import {
  PageHeader,
  MetricCard,
  SectionCard,
  StatusBadge,
} from "@/components/dashboard/SaasPrimitives";
import {
  CheckCircle2,
  Coins,
  Calendar,
  Box,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/billing")({
  component: BillingPage,
});

function BillingPage() {
  const { user } = useAuth();
  const getOverviewFn = useServerFn(getCreditWalletOverviewFn);
  const [wallet, setWallet] = useState<CreditWalletState | null>(null);
  const [ledger, setLedger] = useState<CreditLedgerEntry[]>([]);
  const [capacity, setCapacity] = useState<{
    activeCount: number;
    productLimit: number;
    planName: string;
  } | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const loadBillingData = async () => {
      try {
        const [overview, payRes] = await Promise.all([
          getOverviewFn(),
          supabase
            .from("payment_history")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        ]);
        if (cancelled) return;
        setWallet(overview.wallet);
        setLedger(overview.ledger);
        setCapacity({
          activeCount: overview.capacity.activeCount,
          productLimit: overview.capacity.productLimit,
          planName: overview.capacity.planName,
        });
        setHistory(payRes.data ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadBillingData();

    const channel = supabase
      .channel(`billing-credits-${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "credit_wallets", filter: `merchant_id=eq.${user.id}` },
        () => loadBillingData(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "credit_ledger", filter: `merchant_id=eq.${user.id}` },
        () => loadBillingData(),
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [user, getOverviewFn]);

  const currentPlanId = normalizePlanId(wallet?.planId);
  const current = PLANS.find((p) => p.id === currentPlanId) ?? PLANS[0];
  const billingStatus = wallet?.subscriptionStatus ?? "active";
  const availableCredits = wallet?.availableCredits ?? current.monthlyCredits;
  const monthlyCredits = wallet?.monthlyAllocatedCredits ?? current.monthlyCredits;
  const usedCredits = wallet?.monthlyUsedCredits ?? 0;
  const resetDateLabel = wallet?.billingCycleEnd
    ? new Date(wallet.billingCycleEnd).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  const activeProducts = capacity?.activeCount ?? 0;
  const productLimit = capacity?.productLimit ?? current.productLimit;

  return (
    <DashboardShell title="Billing & Credits">
      <PageHeader
        title="Plan, Credits & Billing"
        description={UNIVERSAL_CREDIT_RULE_COPY}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/dashboard/tools"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
            >
              Utility Tools
            </Link>
            <Link
              to="/dashboard/plans"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1149C7] transition-colors"
            >
              Change plan <ArrowRight size={14} />
            </Link>
          </div>
        }
      />

      {/* Universal Credit Wallet Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <MetricCard
          label="Available Credits"
          value={loading ? "—" : availableCredits.toLocaleString()}
          sublabel="Universal wallet balance"
          icon={<Coins size={15} />}
        />
        <MetricCard
          label="Monthly Credits"
          value={loading ? "—" : monthlyCredits.toLocaleString()}
          sublabel={`${usedCredits.toLocaleString()} used · ${availableCredits.toLocaleString()} remaining`}
          icon={<TrendingUp size={15} />}
        />
        <MetricCard
          label="Next Credit Reset"
          value={loading ? "—" : resetDateLabel}
          sublabel={`${current.name} billing cycle`}
          icon={<Calendar size={15} />}
        />
        <MetricCard
          label="Product Capacity"
          value={loading ? "—" : `${activeProducts} / ${productLimit}`}
          sublabel="Separate from credit balance"
          icon={<Box size={15} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard
          title="Current Subscription Plan"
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
              <div className="text-[26px] font-bold tracking-tight text-[#09090B]">
                {current.name}
              </div>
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

        <SectionCard title="Product Capacity & Credits">
          <div className="space-y-4 text-[12.5px]">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-medium text-[#09090B]">Credits Remaining</span>
                <span className="font-semibold text-[#09090B] tabular-nums">
                  {availableCredits} / {monthlyCredits}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#155EEF]"
                  style={{
                    width: `${Math.min(100, (availableCredits / Math.max(1, monthlyCredits)) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-medium text-[#09090B]">Active Products</span>
                <span className="font-semibold text-[#09090B] tabular-nums">
                  {activeProducts} / {productLimit}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#09090B]"
                  style={{
                    width: `${Math.min(100, (activeProducts / Math.max(1, productLimit)) * 100)}%`,
                  }}
                />
              </div>
              <p className="mt-1.5 text-[11.5px] text-[#71717A] m-0">
                Adding, editing, or deleting products does not consume or restore credits.
              </p>
            </div>

            <Link
              to="/dashboard/plans"
              className="w-full inline-flex items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA] transition-colors"
            >
              Compare plans
            </Link>
          </div>
        </SectionCard>
      </div>

      {/* Real Credit Usage History */}
      <SectionCard
        title="Credit Usage History"
        description="Real-time ledger of AI Photo Try-On generations, utility tool runs, refunds, and monthly resets."
        className="mt-5"
      >
        {ledger.length === 0 ? (
          <p className="text-[13px] text-[#71717A] m-0">
            No credit transactions recorded yet. Generating an AI Photo Try-On or running a utility tool will appear here.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-5 -my-5">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11.5px] text-[#71717A]">
                <tr>
                  <th className="px-5 py-3 font-medium">Date &amp; Time</th>
                  <th className="px-5 py-3 font-medium">Tool / Feature</th>
                  <th className="px-5 py-3 font-medium">Operation</th>
                  <th className="px-5 py-3 font-medium text-right">Credits</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Reference / Session ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {ledger.map((row) => (
                  <tr key={row.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-5 py-3 text-[#52525B] whitespace-nowrap">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 font-medium text-[#09090B]">{row.featureLabel}</td>
                    <td className="px-5 py-3 text-[#52525B] capitalize">
                      {row.operationType.replace(/_/g, " ")}
                    </td>
                    <td
                      className={`px-5 py-3 text-right font-semibold tabular-nums ${
                        row.creditsChanged < 0 ? "text-[#09090B]" : "text-emerald-700"
                      }`}
                    >
                      {row.creditsChanged > 0 ? `+${row.creditsChanged}` : row.creditsChanged}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        status={
                          row.transactionStatus === "completed"
                            ? "ready"
                            : row.transactionStatus === "refunded"
                              ? "processing"
                              : "failed"
                        }
                        label={row.transactionStatus}
                      />
                    </td>
                    <td className="px-5 py-3 font-mono text-[11.5px] text-[#71717A] max-w-[180px] truncate">
                      {row.referenceId || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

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

import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/lib/use-auth";
import { useLanguage } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { getCreditWalletOverviewFn } from "@/lib/credits.functions";
import type { CreditLedgerEntry, CreditWalletState } from "@/lib/credits";
import {
  Box,
  Eye,
  Upload,
  ArrowRight,
  TrendingUp,
  Check,
  Sparkles,
  ShoppingBag,
  BarChart2,
  Camera,
  Coins,
} from "lucide-react";
import {
  PageHeader,
  MetricCard,
  SectionCard,
  StatusBadge,
} from "@/components/dashboard/SaasPrimitives";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const getOverviewFn = useServerFn(getCreditWalletOverviewFn);
  const [stats, setStats] = useState<{
    total_products: number;
    ready_products: number;
    total_views: number;
    total_embeds: number;
    plan: string;
    plan_limit: number;
    ar_slots_used: number;
    sessions_this_month: number;
    available_credits?: number;
    monthly_allocated_credits?: number;
    monthly_used_credits?: number;
    billing_cycle_end?: string;
  } | null>(null);
  const [wallet, setWallet] = useState<CreditWalletState | null>(null);
  const [recentLedger, setRecentLedger] = useState<CreditLedgerEntry[]>([]);
  const [customizedCount, setCustomizedCount] = useState(0);
  const [sessionBreakdown, setSessionBreakdown] = useState<{ total: number; ai: number; live: number }>({
    total: 0,
    ai: 0,
    live: 0,
  });

  const refreshCreditOverview = useCallback(() => {
    if (!user) return;
    getOverviewFn()
      .then((overview) => {
        setWallet(overview.wallet);
        setRecentLedger(overview.ledger.slice(0, 6));
      })
      .catch(() => {});
  }, [user, getOverviewFn]);

  useEffect(() => {
    if (!user) return;
    supabase.rpc("get_user_dashboard_stats", { uid: user.id }).then(({ data }) => {
      if (data) setStats(data as any);
    });
    refreshCreditOverview();
    supabase
      .from("tryon_branding")
      .select("user_id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .then(({ count }) => setCustomizedCount(count ?? 0));

    supabase
      .from("ar_sessions")
      .select("ar_mode, ar_products!inner(user_id)")
      .eq("ar_products.user_id", user.id)
      .limit(500)
      .then(({ data }) => {
        const rows = (data ?? []) as any[];
        const live = rows.filter((r) => r.ar_mode === "live_2d").length;
        setSessionBreakdown({
          total: rows.length,
          live,
          ai: Math.max(0, rows.length - live),
        });
      });

    const channel = supabase
      .channel(`dashboard-credits-${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "credit_wallets", filter: `merchant_id=eq.${user.id}` },
        () => refreshCreditOverview(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "credit_ledger", filter: `merchant_id=eq.${user.id}` },
        () => refreshCreditOverview(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, refreshCreditOverview]);

  const plan = wallet?.planId ?? stats?.plan ?? "free";
  const availableCredits = wallet?.availableCredits ?? stats?.available_credits ?? 0;
  const allocatedCredits = wallet?.monthlyAllocatedCredits ?? stats?.monthly_allocated_credits ?? 10;
  const usedCredits = wallet?.monthlyUsedCredits ?? stats?.monthly_used_credits ?? 0;
  const cycleEnd = wallet?.billingCycleEnd ?? stats?.billing_cycle_end;
  const cycleEndLabel = cycleEnd
    ? new Date(cycleEnd).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "—";
  const slotsUsed = stats?.ar_slots_used ?? 0;
  const slotLimit = stats?.plan_limit ?? 1;
  const pct = Math.min(100, (slotsUsed / Math.max(1, slotLimit)) * 100);
  const firstName = user?.user_metadata?.full_name?.split(" ")[0];

  const setupSteps = [
    {
      to: "/dashboard/upload",
      title: t("overview.check1_title", "Upload your first product"),
      body: t("overview.check1_desc", "Add a clean product photo for AI Try-On."),
      done: (stats?.total_products ?? 0) > 0,
    },
    {
      to: "/dashboard/products",
      title: t("overview.check2_title", "Customize your storefront"),
      body: t("overview.check2_desc", "Fine-tune branding, colors, and try-on settings."),
      done: customizedCount > 0,
    },
    {
      to: "/dashboard/shopify",
      title: t("overview.check3_title", "Connect your storefront"),
      body: t("overview.check3_desc", "Install via Shopify OAuth or embed script."),
      done: (stats?.total_views ?? 0) > 0,
    },
    {
      to: "/dashboard/analytics",
      title: t("overview.check4_title", "Monitor shopper engagement"),
      body: t("overview.check4_desc", "Track AI try-on generations and shopper views."),
      done: (stats?.sessions_this_month ?? 0) > 0,
    },
  ];
  const doneCount = setupSteps.filter((s) => s.done).length;

  return (
    <DashboardShell title={t("nav.overview", "Overview")}>
      <PageHeader
        title={`${t("overview.welcome", "Welcome back")}${firstName ? `, ${firstName}` : ""}`}
        description={t("overview.subtitle", "Real-time overview of your AI Virtual Try-On catalog.")}
        actions={
          <>
            <Link
              to="/dashboard/health"
              className="rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5] transition-colors"
            >
              {t("overview.store_health", "Store Health")}
            </Link>
            <Link
              to="/dashboard/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] transition-colors"
            >
              <Upload size={14} /> {t("topbar.new_tryon", "New Try-On")}
            </Link>
          </>
        }
      />

      {/* 3-Step Quick Workflow Guide */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <Link
          to="/dashboard/upload"
          className="group flex items-start gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 hover:border-[#155EEF]/40 hover:shadow-sm transition-all"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF] font-semibold text-[13px]">
            1
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-[#09090B] group-hover:text-[#155EEF] transition-colors">
              {t("overview.step1_title", "Upload Product")}
            </div>
            <p className="mt-0.5 text-[12px] text-[#71717A] m-0">
              {t("overview.step1_desc", "Add a product photo for instant AI Photo Try-On.")}
            </p>
          </div>
          <ArrowRight size={14} className="mt-1 text-[#A1A1AA] group-hover:text-[#155EEF] shrink-0" />
        </Link>

        <Link
          to="/dashboard/commerce"
          className="group flex items-start gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 hover:border-[#155EEF]/40 hover:shadow-sm transition-all"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF] font-semibold text-[13px]">
            2
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-[#09090B] group-hover:text-[#155EEF] transition-colors">
              {t("overview.step2_title", "Set Size & Upsells")}
            </div>
            <p className="mt-0.5 text-[12px] text-[#71717A] m-0">
              {t("overview.step2_desc", "Configure Smart Size charts, product links, and Mix & Match.")}
            </p>
          </div>
          <ArrowRight size={14} className="mt-1 text-[#A1A1AA] group-hover:text-[#155EEF] shrink-0" />
        </Link>

        <Link
          to="/dashboard/embed"
          search={{ product: undefined }}
          className="group flex items-start gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4 hover:border-[#155EEF]/40 hover:shadow-sm transition-all"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF] font-semibold text-[13px]">
            3
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-[#09090B] group-hover:text-[#155EEF] transition-colors">
              {t("overview.step3_title", "Share & Embed")}
            </div>
            <p className="mt-0.5 text-[12px] text-[#71717A] m-0">
              {t("overview.step3_desc", "Copy your Try-On link, QR code, or Shopify storefront widget.")}
            </p>
          </div>
          <ArrowRight size={14} className="mt-1 text-[#A1A1AA] group-hover:text-[#155EEF] shrink-0" />
        </Link>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label={t("overview.total_products", "Total products")}
          value={(stats?.total_products ?? 0).toLocaleString()}
          sublabel={`${stats?.ready_products ?? 0} ${t("overview.ready", "ready")} · ${slotsUsed}/${slotLimit} ${t("overview.plan_slots", "plan slots")}`}
          icon={<Box size={15} />}
        />
        <MetricCard
          label={t("overview.tryon_views", "Try-on views")}
          value={(stats?.total_views ?? 0).toLocaleString()}
          sublabel={t("overview.impressions", "Total storefront impressions")}
          icon={<Eye size={15} />}
        />
        <MetricCard
          label={t("overview.sessions_month", "Sessions this month")}
          value={(stats?.sessions_this_month ?? 0).toLocaleString()}
          sublabel={`${sessionBreakdown.total} ${t("overview.ai", "AI Try-On")}`}
          icon={<TrendingUp size={15} />}
        />
        <MetricCard
          label={t("overview.storefront_embeds", "Storefront embeds")}
          value={(stats?.total_embeds ?? 0).toLocaleString()}
          sublabel={t("overview.active_widgets", "Active widget installations")}
          icon={<Sparkles size={15} />}
        />
        <MetricCard
          label={t("overview.available_credits", "Available credits")}
          value={availableCredits.toLocaleString()}
          sublabel={`${usedCredits.toLocaleString()} / ${allocatedCredits.toLocaleString()} used · Resets ${cycleEndLabel}`}
          icon={<Coins size={15} />}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard
          title={t("overview.setup_checklist", "Setup checklist")}
          description={t("overview.completed_of", "{done} of {total} completed")
            .replace("{done}", String(doneCount))
            .replace("{total}", String(setupSteps.length))}
        >
          <div className="mb-4 h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#155EEF] transition-all"
              style={{ width: `${(doneCount / setupSteps.length) * 100}%` }}
            />
          </div>
          <div className="space-y-2.5">
            {setupSteps.map((s, idx) => (
              <Link
                key={s.to}
                to={s.to}
                className="flex items-start gap-3 rounded-lg border border-[#E4E4E7] p-3 hover:bg-[#FAFAFA] transition-colors"
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                    s.done
                      ? "bg-emerald-600 text-white"
                      : "border border-dashed border-[#A1A1AA] text-[#71717A]"
                  }`}
                >
                  {s.done ? <Check size={11} strokeWidth={3} /> : idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className={`text-[12.5px] font-medium ${s.done ? "line-through text-[#71717A]" : "text-[#09090B]"}`}>
                    {s.title}
                  </div>
                  <div className="text-[11.5px] text-[#71717A] mt-0.5">{s.body}</div>
                </div>
                <ArrowRight size={14} className="mt-0.5 text-[#A1A1AA] shrink-0" />
              </Link>
            ))}
          </div>
        </SectionCard>

        <SectionCard title={t("overview.quick_actions", "Quick actions")}>
          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/dashboard/shopify"
              className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
            >
              <ShoppingBag size={14} className="text-[#155EEF]" /> {t("overview.action_store_setup", "Store setup")}
            </Link>
            <Link
              to="/dashboard/analytics"
              className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
            >
              <BarChart2 size={14} className="text-[#155EEF]" /> {t("overview.action_analytics", "Analytics")}
            </Link>
            <Link
              to="/dashboard/products"
              className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
            >
              <Camera size={14} className="text-[#155EEF]" /> {t("overview.action_products", "Products")}
            </Link>
            <Link
              to="/dashboard/billing"
              className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
            >
              <Sparkles size={14} className="text-[#155EEF]" /> {t("overview.action_plan", "Plan")}: {plan}
            </Link>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E4E4E7]">
            <div className="flex items-center justify-between text-[11.5px] text-[#71717A] mb-1.5">
              <span>{t("overview.slots_used", "Product slots used")}</span>
              <span className="font-medium text-[#09090B]">{slotsUsed} / {slotLimit}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
              <div className="h-full rounded-full bg-[#09090B]" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Recent Credit Consumption History */}
      <SectionCard
        title={t("overview.recent_credits", "Recent credit activity")}
        description={`${availableCredits.toLocaleString()} of ${allocatedCredits.toLocaleString()} monthly credits remaining · Resets ${cycleEndLabel}`}
        className="mt-5"
        actions={
          <Link
            to="/dashboard/billing"
            className="text-[12px] font-medium text-[#155EEF] hover:underline inline-flex items-center gap-1"
          >
            View full ledger <ArrowRight size={12} />
          </Link>
        }
      >
        {recentLedger.length === 0 ? (
          <p className="text-[12.5px] text-[#71717A] m-0">
            No credit activity recorded yet. AI Photo Try-On generations and utility tool runs will appear here in real time.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-5 -my-5">
            <table className="w-full text-left text-[12.5px]">
              <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[11.5px] text-[#71717A]">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Time</th>
                  <th className="px-5 py-2.5 font-medium">Feature</th>
                  <th className="px-5 py-2.5 font-medium text-right">Cost</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {recentLedger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-5 py-2.5 text-[#52525B] whitespace-nowrap">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-2.5 font-medium text-[#09090B]">
                      {entry.featureLabel}
                    </td>
                    <td
                      className={`px-5 py-2.5 text-right font-semibold tabular-nums ${
                        entry.creditsChanged < 0 ? "text-[#09090B]" : "text-emerald-700"
                      }`}
                    >
                      {entry.creditsChanged > 0 ? `+${entry.creditsChanged}` : entry.creditsChanged}
                    </td>
                    <td className="px-5 py-2.5">
                      <StatusBadge
                        status={
                          entry.transactionStatus === "completed"
                            ? "ready"
                            : entry.transactionStatus === "refunded"
                              ? "processing"
                              : "failed"
                        }
                        label={entry.transactionStatus}
                      />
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

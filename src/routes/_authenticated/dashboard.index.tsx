import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/lib/use-auth";
import { supabase } from "@/integrations/supabase/client";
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
} from "lucide-react";
import {
  PageHeader,
  MetricCard,
  SectionCard,
  StatusBadge,
  EmptyState,
} from "@/components/dashboard/SaasPrimitives";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<{
    total_products: number;
    ready_products: number;
    total_views: number;
    total_embeds: number;
    plan: string;
    plan_limit: number;
    ar_slots_used: number;
    sessions_this_month: number;
  } | null>(null);
  const [customizedCount, setCustomizedCount] = useState(0);
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [sessionBreakdown, setSessionBreakdown] = useState<{ total: number; ai: number; live: number }>({
    total: 0,
    ai: 0,
    live: 0,
  });

  useEffect(() => {
    if (!user) return;
    supabase.rpc("get_user_dashboard_stats", { uid: user.id }).then(({ data }) => {
      if (data) setStats(data as any);
    });
    supabase
      .from("tryon_branding")
      .select("user_id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .then(({ count }) => setCustomizedCount(count ?? 0));

    supabase
      .from("ar_products")
      .select("id, product_name, ar_mode, ar_subtype, status, is_public, views_count, created_at, ar_customization")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5)
      .then(({ data }) => setRecentProducts(data ?? []));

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
  }, [user]);

  const plan = stats?.plan ?? "free";
  const slotsUsed = stats?.ar_slots_used ?? 0;
  const slotLimit = stats?.plan_limit ?? 1;
  const pct = Math.min(100, (slotsUsed / Math.max(1, slotLimit)) * 100);
  const firstName = user?.user_metadata?.full_name?.split(" ")[0];

  const setupSteps = [
    {
      to: "/dashboard/upload",
      title: "Upload your first product",
      body: "Add a product image or transparent 2D overlay.",
      done: (stats?.total_products ?? 0) > 0,
    },
    {
      to: "/dashboard/products",
      title: "Calibrate & customize widget",
      body: "Fine-tune 2D alignment, branding, and try-on modes.",
      done: customizedCount > 0,
    },
    {
      to: "/dashboard/shopify",
      title: "Connect your storefront",
      body: "Install via Shopify OAuth or embed script.",
      done: (stats?.total_views ?? 0) > 0,
    },
    {
      to: "/dashboard/analytics",
      title: "Monitor shopper engagement",
      body: "Track AI generations and live camera sessions.",
      done: (stats?.sessions_this_month ?? 0) > 0,
    },
  ];
  const doneCount = setupSteps.filter((s) => s.done).length;

  return (
    <DashboardShell title="Overview">
      <PageHeader
        title={`Welcome back${firstName ? `, ${firstName}` : ""}`}
        description="Real-time overview of your 2D and AI Virtual Try-On catalog."
        actions={
          <>
            <Link
              to="/dashboard/studio"
              className="rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5] transition-colors"
            >
              Open Try-On Studio
            </Link>
            <Link
              to="/dashboard/health"
              className="rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5] transition-colors"
            >
              Store Health
            </Link>
            <Link
              to="/dashboard/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] transition-colors"
            >
              <Upload size={14} /> New Try-On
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
              Upload Product
            </div>
            <p className="mt-0.5 text-[12px] text-[#71717A] m-0">
              Add a photo or transparent PNG for instant AI &amp; 2D Live try-on.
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
              Set Size &amp; Upsells
            </div>
            <p className="mt-0.5 text-[12px] text-[#71717A] m-0">
              Configure Smart Size charts, product links, and Mix &amp; Match.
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
              Share &amp; Embed
            </div>
            <p className="mt-0.5 text-[12px] text-[#71717A] m-0">
              Copy your Try-On link, QR code, or Shopify storefront widget.
            </p>
          </div>
          <ArrowRight size={14} className="mt-1 text-[#A1A1AA] group-hover:text-[#155EEF] shrink-0" />
        </Link>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Total products"
          value={(stats?.total_products ?? 0).toLocaleString()}
          sublabel={`${stats?.ready_products ?? 0} ready · ${slotsUsed}/${slotLimit} plan slots`}
          icon={<Box size={15} />}
        />
        <MetricCard
          label="Try-on views"
          value={(stats?.total_views ?? 0).toLocaleString()}
          sublabel="Total storefront impressions"
          icon={<Eye size={15} />}
        />
        <MetricCard
          label="Sessions this month"
          value={(stats?.sessions_this_month ?? 0).toLocaleString()}
          sublabel={`${sessionBreakdown.ai} AI · ${sessionBreakdown.live} Live 2D`}
          icon={<TrendingUp size={15} />}
        />
        <MetricCard
          label="Storefront embeds"
          value={(stats?.total_embeds ?? 0).toLocaleString()}
          sublabel="Active widget installations"
          icon={<Sparkles size={15} />}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Products */}
        <SectionCard
          title="Recent products"
          description="Latest items in your virtual try-on catalog."
          className="lg:col-span-2"
          actions={
            <Link
              to="/dashboard/products"
              className="text-[12px] font-medium text-[#155EEF] hover:underline"
            >
              View all →
            </Link>
          }
        >
          {recentProducts.length === 0 ? (
            <EmptyState
              icon={<Box size={18} />}
              title="No products yet"
              description="Upload your first product image to enable AI Photo Try-On and Live 2D Camera tracking."
              action={
                <Link
                  to="/dashboard/upload"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
                >
                  <Upload size={14} /> Upload product
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-[#E4E4E7] -mx-5 -my-5">
              {recentProducts.map((p) => {
                const cat = p.ar_customization?.ar_meta?.category || p.ar_mode || "clothing";
                return (
                  <div key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#FAFAFA] transition-colors">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-medium text-[#09090B] truncate">
                          {p.product_name}
                        </span>
                        <StatusBadge status={p.is_public ? p.status : "hidden"} />
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-[#71717A] capitalize">
                        {cat}
                        {p.ar_subtype ? ` · ${p.ar_subtype}` : ""} · {(p.views_count ?? 0).toLocaleString()} views
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`/ar/view/${p.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#155EEF] hover:bg-[#EEF4FF]"
                      >
                        Preview
                      </a>
                      <Link
                        to="/dashboard/products/$id/calibrate"
                        params={{ id: p.id }}
                        className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
                      >
                        Calibrate
                      </Link>
                      <Link
                        to="/dashboard/products/$id/customize"
                        params={{ id: p.id }}
                        className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>

        {/* Right Column: Setup Guide & Plan */}
        <div className="space-y-5">
          <SectionCard
            title="Setup checklist"
            description={`${doneCount} of ${setupSteps.length} completed`}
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

          <SectionCard title="Quick actions">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/dashboard/shopify"
                className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                <ShoppingBag size={14} className="text-[#155EEF]" /> Store setup
              </Link>
              <Link
                to="/dashboard/analytics"
                className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                <BarChart2 size={14} className="text-[#155EEF]" /> Analytics
              </Link>
              <Link
                to="/dashboard/studio"
                className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                <Camera size={14} className="text-[#155EEF]" /> Try-On Studio
              </Link>
              <Link
                to="/dashboard/billing"
                className="flex items-center gap-2 rounded-lg border border-[#E4E4E7] p-2.5 text-[12px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
              >
                <Sparkles size={14} className="text-[#155EEF]" /> Plan: {plan}
              </Link>
            </div>
            <div className="mt-4 pt-3 border-t border-[#E4E4E7]">
              <div className="flex items-center justify-between text-[11.5px] text-[#71717A] mb-1.5">
                <span>Product slots used</span>
                <span className="font-medium text-[#09090B]">{slotsUsed} / {slotLimit}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#F4F4F5] overflow-hidden">
                <div className="h-full rounded-full bg-[#09090B]" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </DashboardShell>
  );
}

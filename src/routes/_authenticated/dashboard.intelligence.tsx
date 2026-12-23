import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { computeProductReadiness } from "@/lib/ar/readiness";
import { PageHeader, MetricCard, SectionCard, StatusBadge } from "@/components/dashboard/SaasPrimitives";
import { AnalyticsSubnav } from "@/components/dashboard/AnalyticsSubnav";
import { BarChart3, Sparkles, Camera, Activity, AlertTriangle, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/intelligence")({
  component: ProductIntelligencePage,
});

function ProductIntelligencePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    Promise.all([
      supabase.from("ar_products").select("*").eq("user_id", user.id).order("views_count", { ascending: false }),
      supabase.from("ar_sessions").select("product_id, ar_mode, created_at").eq("vendor_id", user.id).gte("created_at", since).limit(5000),
      supabase.from("tryon_events" as any).select("product_id, event_type, created_at").eq("vendor_id", user.id).gte("created_at", since).limit(5000),
    ]).then(([pRes, sRes, eRes]) => {
      setProducts(pRes.data ?? []);
      setSessions(sRes.data ?? []);
      setEvents((eRes.data as any) ?? []);
      setLoading(false);
    });
  }, [user]);

  const intelligenceRows = useMemo(() => {
    return products.map((p) => {
      const readiness = computeProductReadiness(p);
      const pSessions = sessions.filter((s) => s.product_id === p.id);
      const liveSessions = pSessions.filter((s) => s.ar_mode === "live_2d").length;
      const aiSessions = Math.max(0, pSessions.length - liveSessions);
      const completions = events.filter((e) => e.product_id === p.id && e.event_type === "tryon_completed").length;
      const failures = events.filter((e) => e.product_id === p.id && e.event_type === "tryon_failed").length;
      return {
        product: p,
        readiness,
        totalSessions: pSessions.length,
        liveSessions,
        aiSessions,
        completions,
        failures,
      };
    });
  }, [products, sessions, events]);

  const insights = useMemo(() => {
    const list: Array<{ title: string; detail: string; to: string; severity: "info" | "warn" }> = [];
    for (const row of intelligenceRows) {
      if (row.readiness.status !== "ready" && row.readiness.recommendedAction) {
        list.push({
          title: `${row.product.product_name}: Readiness ${row.readiness.score}/100`,
          detail: row.readiness.missingRequirements[0] || "Configuration needs attention.",
          to: row.readiness.recommendedAction.to,
          severity: "warn",
        });
      }
      if (row.failures >= 3) {
        list.push({
          title: `${row.product.product_name}: ${row.failures} failed try-on events (30d)`,
          detail: "Inspect errors in Store Health Center or verify asset quality.",
          to: "/dashboard/health",
          severity: "warn",
        });
      }
      if ((row.product.views_count ?? 0) >= 10 && row.completions === 0) {
        list.push({
          title: `${row.product.product_name}: High views (${row.product.views_count}), 0 completions`,
          detail: "Consider improving widget button visibility or sharing options.",
          to: "/dashboard/embed",
          severity: "info",
        });
      }
    }
    return list.slice(0, 8);
  }, [intelligenceRows]);

  const aiEnabledCount = intelligenceRows.filter((r) => r.readiness.aiStatus === "ready").length;
  const liveEnabledCount = intelligenceRows.filter((r) => r.readiness.liveStatus === "ready").length;
  const commerceSignals = useMemo(() => {
    const countType = (t: string) => events.filter((e) => e.event_type === t).length;
    return {
      smartSize: countType("smart_size_used"),
      sizeGuardWarnings: countType("size_guard_warning"),
      upsellClicks: countType("mix_match_click") + countType("upsell_click") + countType("product_link_click"),
      shareCards: countType("share_card_created"),
      reviews: countType("review_submitted"),
    };
  }, [events]);

  return (
    <DashboardShell title="Product Intelligence">
      <AnalyticsSubnav />
      <PageHeader
        title="Product Intelligence"
        description="Real 30-day engagement metrics, AI vs Live 2D usage, and data-backed product insights."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard label="Total products" value={products.length} sublabel="In catalog" icon={<BarChart3 size={15} />} />
        <MetricCard label="AI Photo ready" value={aiEnabledCount} sublabel="Products with AI try-on" icon={<Sparkles size={15} />} />
        <MetricCard label="Live 2D ready" value={liveEnabledCount} sublabel="Calibrated for live camera" icon={<Camera size={15} />} />
        <MetricCard label="30d sessions" value={sessions.length} sublabel="Recorded try-on sessions" icon={<Activity size={15} />} />
      </div>

      <SectionCard title="Commerce & AI Shopping Signals (30d)" className="mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
            <div className="text-[11px] text-[#71717A]">Smart Size Used</div>
            <div className="text-[20px] font-semibold text-[#09090B] mt-0.5">{commerceSignals.smartSize}</div>
          </div>
          <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
            <div className="text-[11px] text-[#71717A]">Size Guard Alerts</div>
            <div className="text-[20px] font-semibold text-[#09090B] mt-0.5">{commerceSignals.sizeGuardWarnings}</div>
          </div>
          <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
            <div className="text-[11px] text-[#71717A]">Upsell &amp; Link Clicks</div>
            <div className="text-[20px] font-semibold text-[#09090B] mt-0.5">{commerceSignals.upsellClicks}</div>
          </div>
          <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
            <div className="text-[11px] text-[#71717A]">Share Cards Created</div>
            <div className="text-[20px] font-semibold text-[#09090B] mt-0.5">{commerceSignals.shareCards}</div>
          </div>
          <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3">
            <div className="text-[11px] text-[#71717A]">Reviews Submitted</div>
            <div className="text-[20px] font-semibold text-[#09090B] mt-0.5">{commerceSignals.reviews}</div>
          </div>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard title="Product Performance (30d)" className="lg:col-span-2">
          {loading ? (
            <div className="h-48 animate-pulse rounded-lg bg-[#F4F4F5]" />
          ) : intelligenceRows.length === 0 ? (
            <p className="text-[13px] text-[#71717A] m-0">No products found yet.</p>
          ) : (
            <div className="overflow-x-auto -mx-5 -my-5">
              <table className="w-full text-left text-[12.5px]">
                <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Readiness</th>
                    <th className="px-4 py-3 font-medium">Sessions</th>
                    <th className="px-4 py-3 font-medium">AI / Live 2D</th>
                    <th className="px-4 py-3 font-medium">Completions</th>
                    <th className="px-4 py-3 font-medium">Errors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7]">
                  {intelligenceRows.map((r) => (
                    <tr key={r.product.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3 font-medium text-[#09090B]">{r.product.product_name}</td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          status={r.readiness.status === "ready" ? "ready" : r.readiness.status === "needs_attention" ? "processing" : "failed"}
                          label={`${r.readiness.score}%`}
                        />
                      </td>
                      <td className="px-4 py-3 tabular-nums">{r.totalSessions}</td>
                      <td className="px-4 py-3 tabular-nums text-[#52525B]">{r.aiSessions} / {r.liveSessions}</td>
                      <td className="px-4 py-3 tabular-nums">{r.completions}</td>
                      <td className="px-4 py-3 tabular-nums text-red-600">{r.failures}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <SectionCard title="Data-Backed Insights" description="Generated strictly from recorded events and readiness.">
          {insights.length === 0 ? (
            <p className="text-[12.5px] text-[#71717A] m-0">
              No issues or anomalies detected from current catalog and 30-day session data.
            </p>
          ) : (
            <div className="space-y-2.5">
              {insights.map((ins, i) => (
                <Link
                  key={i}
                  to={ins.to}
                  className="block rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 hover:border-[#155EEF] transition-colors"
                >
                  <div className="flex items-start gap-2">
                    {ins.severity === "warn" ? (
                      <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <TrendingUp size={14} className="text-[#155EEF] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="text-[12px] font-semibold text-[#09090B]">{ins.title}</div>
                      <div className="text-[11.5px] text-[#71717A] mt-0.5">{ins.detail}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </DashboardShell>
  );
}

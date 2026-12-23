import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { getShopifyOverview } from "@/lib/shopify.functions";
import { detectDeviceCapabilities } from "@/lib/ar/capabilities";
import { computeProductReadiness } from "@/lib/ar/readiness";
import { PageHeader, SectionCard, StatusBadge, MetricCard } from "@/components/dashboard/SaasPrimitives";
import { AnalyticsSubnav } from "@/components/dashboard/AnalyticsSubnav";
import { Activity, RefreshCw, ShoppingBag, Globe, Camera, AlertCircle, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/health")({
  component: StoreHealthPage,
});

type HealthStatus = "operational" | "needs_attention" | "degraded" | "disconnected" | "unknown";

function mapBadgeStatus(s: HealthStatus) {
  if (s === "operational") return "active";
  if (s === "needs_attention") return "processing";
  if (s === "degraded" || s === "disconnected") return "failed";
  return "draft";
}

function StoreHealthPage() {
  const { user } = useAuth();
  const shopifyOverviewFn = useServerFn(getShopifyOverview);

  const [checking, setChecking] = useState(true);
  const [lastChecked, setLastChecked] = useState<string>("");
  const [shopifyState, setShopifyState] = useState<{ status: HealthStatus; detail: string }>({
    status: "unknown",
    detail: "Checking Shopify connection…",
  });
  const [widgetApiState, setWidgetApiState] = useState<{ status: HealthStatus; detail: string }>({
    status: "unknown",
    detail: "Checking public widget API…",
  });
  const [catalogHealth, setCatalogHealth] = useState<{
    total: number;
    ready: number;
    needsAttention: number;
    incomplete: number;
  }>({ total: 0, ready: 0, needsAttention: 0, incomplete: 0 });
  const [browserState, setBrowserState] = useState<{ status: HealthStatus; detail: string }>({
    status: "unknown",
    detail: "Checking camera & WebAssembly…",
  });
  const [recentErrors, setRecentErrors] = useState<Array<{ id: string; product_id: string; event_type: string; created_at: string; metadata: any }>>([]);

  const runHealthCheck = useCallback(async () => {
    if (!user) return;
    setChecking(true);
    try {
      const [shopifyRes, prodsRes, errsRes, caps] = await Promise.all([
        shopifyOverviewFn().catch(() => null),
        supabase
          .from("ar_products")
          .select("id, product_name, status, is_public, ar_mode, ar_subtype, original_image_url, processed_image_url, ar_customization")
          .eq("user_id", user.id),
        supabase
          .from("tryon_events" as any)
          .select("id, product_id, event_type, created_at, metadata")
          .eq("vendor_id", user.id)
          .eq("event_type", "tryon_failed")
          .order("created_at", { ascending: false })
          .limit(10),
        detectDeviceCapabilities(),
      ]);

      // 1. Shopify connection
      const activeShop = (shopifyRes as any)?.stores?.find((s: any) => s.status === "connected" || s.is_active);
      if (activeShop) {
        setShopifyState({
          status: "operational",
          detail: `Connected to ${activeShop.shop_domain || "Shopify store"}.`,
        });
      } else {
        setShopifyState({
          status: "disconnected",
          detail: "No active Shopify store connected. You can still use Universal Embed scripts.",
        });
      }

      // 2. Catalog readiness
      const prods = (prodsRes.data ?? []) as any[];
      let ready = 0;
      let needsAttention = 0;
      let incomplete = 0;
      for (const p of prods) {
        const r = computeProductReadiness(p);
        if (r.status === "ready") ready++;
        else if (r.status === "needs_attention") needsAttention++;
        else incomplete++;
      }
      setCatalogHealth({ total: prods.length, ready, needsAttention, incomplete });

      // 3. Public Widget API live probe
      const sampleProd = prods.find((p) => p.is_public && (p.status === "ready" || p.status === "published"));
      if (sampleProd) {
        const t0 = performance.now();
        try {
          const resp = await fetch(`/api/public/widget-config?productId=${sampleProd.id}`);
          const ms = Math.round(performance.now() - t0);
          if (resp.ok) {
            setWidgetApiState({
              status: "operational",
              detail: `Public widget endpoint responded HTTP 200 in ${ms}ms.`,
            });
          } else {
            setWidgetApiState({
              status: "degraded",
              detail: `Widget endpoint returned HTTP ${resp.status}.`,
            });
          }
        } catch {
          setWidgetApiState({
            status: "degraded",
            detail: "Could not reach /api/public/widget-config.",
          });
        }
      } else {
        setWidgetApiState({
          status: "needs_attention",
          detail: "Publish at least one ready product to test the public widget API.",
        });
      }

      // 4. Browser capabilities
      if (caps.isSecureContext && caps.hasCameraApi && caps.hasWasm) {
        setBrowserState({
          status: "operational",
          detail: `HTTPS, Camera API, and WebAssembly active (WebGL v${caps.webglVersion}).`,
        });
      } else {
        setBrowserState({
          status: "needs_attention",
          detail: "Camera or WebAssembly restricted on this browser; AI Photo Try-On remains available.",
        });
      }

      setRecentErrors(((errsRes as any)?.data ?? []) as any[]);
      setLastChecked(new Date().toLocaleTimeString());
    } finally {
      setChecking(false);
    }
  }, [user, shopifyOverviewFn]);

  useEffect(() => {
    runHealthCheck();
  }, [runHealthCheck]);

  return (
    <DashboardShell title="Store Health">
      <AnalyticsSubnav />
      <PageHeader
        title="Store Health Center"
        description="Real-time diagnostics for storefront widget API, store integration, catalog readiness, and recent try-on errors."
        actions={
          <button
            type="button"
            disabled={checking}
            onClick={runHealthCheck}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[#27272A] disabled:opacity-60"
          >
            <RefreshCw size={13} className={checking ? "animate-spin" : ""} />
            {checking ? "Checking…" : "Run Health Check"}
          </button>
        }
      />

      {lastChecked && (
        <p className="mb-4 text-[11.5px] text-[#71717A]">
          Last checked: <span className="font-medium text-[#09090B]">{lastChecked}</span>
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard label="Total catalog" value={catalogHealth.total} sublabel={`${catalogHealth.ready} ready for shoppers`} icon={<Activity size={15} />} />
        <MetricCard label="Needs attention" value={catalogHealth.needsAttention} sublabel="Missing overlay or calibration" icon={<AlertCircle size={15} />} />
        <MetricCard label="Incomplete" value={catalogHealth.incomplete} sublabel="Missing required product image" icon={<AlertCircle size={15} />} />
        <MetricCard label="Recent failures" value={recentErrors.length} sublabel="Latest 10 tryon_failed events" icon={<CheckCircle2 size={15} />} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <SectionCard
          title="Public Widget API"
          actions={<StatusBadge status={mapBadgeStatus(widgetApiState.status)} label={widgetApiState.status.replace("_", " ")} />}
        >
          <div className="flex items-start gap-3">
            <Globe size={18} className="text-[#155EEF] shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] text-[#09090B] m-0">{widgetApiState.detail}</p>
              <Link to="/dashboard/embed" search={{ product: undefined }} className="mt-2 inline-block text-[12px] font-medium text-[#155EEF] hover:underline">
                Open Embed & Share →
              </Link>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Shopify Store Integration"
          actions={<StatusBadge status={mapBadgeStatus(shopifyState.status)} label={shopifyState.status.replace("_", " ")} />}
        >
          <div className="flex items-start gap-3">
            <ShoppingBag size={18} className="text-[#155EEF] shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] text-[#09090B] m-0">{shopifyState.detail}</p>
              <Link to="/dashboard/shopify" className="mt-2 inline-block text-[12px] font-medium text-[#155EEF] hover:underline">
                Manage Store Integration →
              </Link>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Camera & Landmark Runtime"
          actions={<StatusBadge status={mapBadgeStatus(browserState.status)} label={browserState.status.replace("_", " ")} />}
        >
          <div className="flex items-start gap-3">
            <Camera size={18} className="text-[#155EEF] shrink-0 mt-0.5" />
            <div>
              <p className="text-[13px] text-[#09090B] m-0">{browserState.detail}</p>
              <Link to="/dashboard/upload" className="mt-2 inline-block text-[12px] font-medium text-[#155EEF] hover:underline">
                Test in New Try-On →
              </Link>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Catalog Readiness"
          actions={
            <StatusBadge
              status={catalogHealth.needsAttention + catalogHealth.incomplete > 0 ? "processing" : "active"}
              label={catalogHealth.needsAttention + catalogHealth.incomplete > 0 ? "needs attention" : "operational"}
            />
          }
        >
          <p className="text-[13px] text-[#09090B] m-0">
            {catalogHealth.ready} ready, {catalogHealth.needsAttention} needing calibration/overlay, {catalogHealth.incomplete} incomplete.
          </p>
          <Link to="/dashboard/products" className="mt-2 inline-block text-[12px] font-medium text-[#155EEF] hover:underline">
            Manage in Products →
          </Link>
        </SectionCard>
      </div>

      <SectionCard title="Recent Try-On Errors" description="Last 10 failed try-on events reported by customer browsers.">
        {recentErrors.length === 0 ? (
          <p className="text-[13px] text-[#71717A] m-0">No recent try-on errors recorded.</p>
        ) : (
          <div className="divide-y divide-[#E4E4E7] -mx-5 -my-5">
            {recentErrors.map((err) => (
              <div key={err.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <div>
                  <span className="font-medium text-[#09090B]">
                    {err.metadata?.error || "Try-on failed"}
                  </span>
                  <span className="ml-2 text-[#71717A]">
                    · {new Date(err.created_at).toLocaleString()}
                  </span>
                </div>
                <Link
                  to="/dashboard/products/$id/customize"
                  params={{ id: err.product_id }}
                  className="text-[12px] font-medium text-[#155EEF] hover:underline"
                >
                  Inspect Product →
                </Link>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </DashboardShell>
  );
}

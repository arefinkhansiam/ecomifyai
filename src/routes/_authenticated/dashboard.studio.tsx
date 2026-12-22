import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { computeProductReadiness } from "@/lib/ar/readiness";
import {
  loadWorkspacePreferences,
  recordRecentProduct,
  togglePinnedProduct,
} from "@/lib/workspace-preferences";
import { CustomerTryOnRuntime } from "@/components/ar/CustomerTryOnRuntime";
import { AiProductAssistant } from "@/components/dashboard/AiProductAssistant";
import { PageHeader, StatusBadge, EmptyState } from "@/components/dashboard/SaasPrimitives";
import {
  Box,
  Camera,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Pin,
  Search,
  Sliders,
  Sparkles,
  Upload,
  AlertTriangle,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/studio")({
  component: TryOnStudioPage,
});

function TryOnStudioPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>("");
  const [previewMode, setPreviewMode] = useState<"asset" | "live">("asset");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [savingToggle, setSavingToggle] = useState(false);

  const loadProducts = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("ar_products")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    const list = data ?? [];
    setProducts(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
    setPinnedIds(loadWorkspacePreferences(user).pinnedProductIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const selected = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId],
  );

  useEffect(() => {
    if (!selected) {
      setImageUrl(null);
      return;
    }
    setPreviewMode("asset");
    if (user) {
      recordRecentProduct(user, selected.id).catch(() => {});
    }
    const raw = selected.processed_image_url || selected.original_image_url;
    if (!raw) {
      setImageUrl(null);
      return;
    }
    if (/^https?:\/\//i.test(raw)) {
      setImageUrl(raw);
    } else {
      supabase.storage
        .from("product-images")
        .createSignedUrl(raw, 3600)
        .then(({ data }) => setImageUrl(data?.signedUrl ?? null));
    }
  }, [selected, user]);

  const readinessMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeProductReadiness>>();
    for (const p of products) {
      map.set(p.id, computeProductReadiness(p));
    }
    return map;
  }, [products]);

  const selectedReadiness = selected ? readinessMap.get(selected.id) ?? null : null;
  const attentionCount = useMemo(
    () => Array.from(readinessMap.values()).filter((r) => r.status !== "ready").length,
    [readinessMap],
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => !q || p.product_name.toLowerCase().includes(q));
    return [...list].sort((a, b) => {
      const aPin = pinnedIds.includes(a.id) ? 0 : 1;
      const bPin = pinnedIds.includes(b.id) ? 0 : 1;
      return aPin - bPin;
    });
  }, [products, search, pinnedIds]);

  const updateProductMeta = async (patch: { live_enabled?: boolean; ai_enabled?: boolean; is_public?: boolean }) => {
    if (!selected || !user) return;
    setSavingToggle(true);
    try {
      const prevCust = (selected.ar_customization || {}) as Record<string, any>;
      const prevMeta = (prevCust.ar_meta || {}) as Record<string, any>;
      const nextMeta = {
        ...prevMeta,
        ...(patch.live_enabled !== undefined ? { live_enabled: patch.live_enabled } : {}),
        ...(patch.ai_enabled !== undefined ? { ai_enabled: patch.ai_enabled } : {}),
      };
      const { error } = await supabase
        .from("ar_products")
        .update({
          ...(patch.is_public !== undefined ? { is_public: patch.is_public } : {}),
          ar_customization: { ...prevCust, ar_meta: nextMeta },
        } as any)
        .eq("id", selected.id)
        .eq("user_id", user.id);
      if (error) throw error;
      toast.success("Product configuration updated");
      await loadProducts();
    } catch (e: any) {
      toast.error(e?.message || "Failed to update product");
    } finally {
      setSavingToggle(false);
    }
  };

  const handleTogglePin = async (productId: string) => {
    try {
      const next = await togglePinnedProduct(user, productId);
      setPinnedIds(next.pinnedProductIds);
      toast.success(next.pinnedProductIds.includes(productId) ? "Pinned to workspace" : "Unpinned");
    } catch {
      toast.error("Could not save workspace preference");
    }
  };

  const meta = (selected?.ar_customization?.ar_meta ?? {}) as Record<string, any>;

  return (
    <DashboardShell title="Try-On Studio">
      <PageHeader
        title="Virtual Try-On Studio"
        description="Preview products, inspect smart readiness, configure 2D try-on modes, and troubleshoot with Easibie AI."
        actions={
          <Link
            to="/dashboard/upload"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
          >
            <Upload size={14} /> New Try-On
          </Link>
        }
      />

      {loading ? (
        <div className="h-[520px] rounded-xl border border-[#E4E4E7] bg-white animate-pulse" />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={20} />}
          title="Your Try-On Studio is ready"
          description="Upload your first product photo to preview AI Photo Try-On, configure 2D live camera overlays, and check readiness."
          action={
            <Link
              to="/dashboard/upload"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              <Upload size={14} /> Upload Product
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Panel: Product Selector + Readiness */}
          <div className="lg:col-span-3 rounded-xl border border-[#E4E4E7] bg-white flex flex-col overflow-hidden max-h-[680px]">
            <div className="p-3 border-b border-[#E4E4E7]">
              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter products…"
                  className="w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] pl-8 pr-2.5 py-1.5 text-[12px] text-[#09090B] outline-none focus:border-[#155EEF]"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#F4F4F5]">
              {filteredProducts.map((p) => {
                const r = readinessMap.get(p.id)!;
                const active = p.id === selectedId;
                const pinned = pinnedIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`p-3 cursor-pointer transition-colors flex items-start justify-between gap-2 ${
                      active ? "bg-[#EEF4FF]/60" : "hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12.5px] font-semibold text-[#09090B] truncate">
                          {p.product_name}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#71717A] capitalize">
                        {r.category}{r.subtype ? ` · ${r.subtype}` : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                          r.status === "ready"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : r.status === "needs_attention"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {r.score}%
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePin(p.id);
                        }}
                        aria-label={pinned ? "Unpin product" : "Pin product"}
                        className={`p-1 rounded hover:bg-white ${pinned ? "text-[#155EEF]" : "text-[#A1A1AA]"}`}
                      >
                        <Pin size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Workspace: Preview-First Canvas + Smart Readiness */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
              <div className="border-b border-[#E4E4E7] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("asset")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] font-medium ${
                      previewMode === "asset" ? "bg-white text-[#09090B] shadow-xs" : "text-[#71717A]"
                    }`}
                  >
                    <ImageIcon size={13} /> Product Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("live")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-[12px] font-medium ${
                      previewMode === "live" ? "bg-white text-[#09090B] shadow-xs" : "text-[#71717A]"
                    }`}
                  >
                    <Camera size={13} /> Try-On Runtime
                  </button>
                </div>

                {selected && (
                  <div className="flex items-center gap-2">
                    <Link
                      to="/dashboard/products/$id/calibrate"
                      params={{ id: selected.id }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      <Sliders size={12} /> Calibrate
                    </Link>
                    <a
                      href={`/ar/view/${selected.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-[#27272A]"
                    >
                      <ExternalLink size={12} /> Customer View
                    </a>
                  </div>
                )}
              </div>

              {selected && previewMode === "live" ? (
                <div className="h-[480px]">
                  <CustomerTryOnRuntime
                    productId={selected.id}
                    productName={selected.product_name}
                    arMode={meta.category || selected.ar_mode}
                    arSubtype={selected.ar_subtype}
                    imageUrl={imageUrl}
                    overlayUrl={imageUrl}
                    liveEnabled={meta.live_enabled !== false}
                    aiEnabled={meta.ai_enabled !== false}
                    debugOverlay
                    calibration={
                      meta.transform || meta.clothingAnchors || meta.category_params
                        ? {
                            productId: selected.id,
                            category: (selectedReadiness?.category ?? "clothing") as any,
                            subtype: selected.ar_subtype,
                            anchorType: meta.anchor_type || "default",
                            transform: meta.transform || { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
                            eyewear: meta.category_params,
                            jewellery: meta.category_params,
                            clothingAnchors: meta.category_params?.clothingAnchors || meta.clothingAnchors,
                            status: "published",
                            versionNumber: 1,
                          }
                        : null
                    }
                  />
                </div>
              ) : (
                <div className="h-[360px] bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:16px_16px] flex items-center justify-center p-6">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={selected?.product_name || "Product preview"}
                      className="max-h-full max-w-full object-contain drop-shadow-sm"
                    />
                  ) : (
                    <div className="text-center text-[#71717A] text-[13px]">
                      <Box size={32} className="mx-auto mb-2 text-[#A1A1AA]" />
                      No product image uploaded
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Smart Readiness Card */}
            {selected && selectedReadiness && (
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F4F4F5]">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[#09090B]">
                        Smart Readiness Score: {selectedReadiness.score}/100
                      </span>
                      <StatusBadge
                        status={selectedReadiness.status === "ready" ? "ready" : selectedReadiness.status === "needs_attention" ? "processing" : "failed"}
                        label={selectedReadiness.status.replace("_", " ")}
                      />
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#71717A] m-0">
                      AI Photo: <strong className="text-[#09090B]">{selectedReadiness.aiStatus}</strong> · Live 2D Camera:{" "}
                      <strong className="text-[#09090B]">{selectedReadiness.liveStatus.replace("_", " ")}</strong>
                    </p>
                  </div>
                  {selectedReadiness.recommendedAction && (
                    <Link
                      to={selectedReadiness.recommendedAction.to}
                      className="rounded-lg bg-[#155EEF] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#1149C7]"
                    >
                      {selectedReadiness.recommendedAction.label}
                    </Link>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedReadiness.checks.map((c) => (
                    <div
                      key={c.key}
                      className="flex items-start gap-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 text-[11.5px]"
                    >
                      {c.status === "complete" ? (
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-[#09090B]">{c.label}</div>
                        <div className="text-[#71717A]">{c.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Contextual Controls + AI Assistant */}
          <div className="lg:col-span-3 space-y-4">
            {selected && (
              <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-3">
                <div className="text-[13px] font-semibold text-[#09090B]">Try-On Controls</div>
                <label className="flex items-center justify-between text-[12px] text-[#52525B] cursor-pointer">
                  <span>AI Photo Try-On</span>
                  <input
                    type="checkbox"
                    disabled={savingToggle}
                    checked={meta.ai_enabled !== false}
                    onChange={(e) => updateProductMeta({ ai_enabled: e.target.checked })}
                    className="h-4 w-4"
                  />
                </label>
                {selectedReadiness?.category !== "furniture" && (
                  <label className="flex items-center justify-between text-[12px] text-[#52525B] cursor-pointer">
                    <span>Live 2D Camera</span>
                    <input
                      type="checkbox"
                      disabled={savingToggle}
                      checked={meta.live_enabled !== false}
                      onChange={(e) => updateProductMeta({ live_enabled: e.target.checked })}
                      className="h-4 w-4"
                    />
                  </label>
                )}
                <label className="flex items-center justify-between text-[12px] text-[#52525B] cursor-pointer">
                  <span>Published on Storefront</span>
                  <input
                    type="checkbox"
                    disabled={savingToggle}
                    checked={selected.is_public !== false}
                    onChange={(e) => updateProductMeta({ is_public: e.target.checked })}
                    className="h-4 w-4"
                  />
                </label>
              </div>
            )}

            <AiProductAssistant
              product={selected}
              readiness={selectedReadiness}
              attentionCount={attentionCount}
              onConfirmAction={async (action) => {
                if (action === "enable_live") await updateProductMeta({ live_enabled: true });
                else if (action === "enable_ai") await updateProductMeta({ ai_enabled: true });
                else if (action === "publish") await updateProductMeta({ is_public: true });
              }}
            />
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

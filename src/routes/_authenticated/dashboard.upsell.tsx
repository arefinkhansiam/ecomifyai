import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { scoreComplementaryMatch, type UpsellMode } from "@/lib/commerce/upsell";
import { MetricCard, PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import {
  Sparkles,
  ShoppingBag,
  Layers,
  CheckCircle2,
  Save,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Search,
  ExternalLink,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/upsell")({
  component: UpsellDashboardPage,
});

function UpsellDashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string>("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [saving, setSaving] = useState(false);

  // Per-product Upsell config
  const [enabled, setEnabled] = useState(true);
  const [mode, setMode] = useState<UpsellMode>("hybrid");
  const [heading, setHeading] = useState("Complete Your Look");
  const [manualIds, setManualIds] = useState<string[]>([]);

  const load = async () => {
    if (!user) return;
    // CRITICAL: Same-merchant isolation enforced at database query level (.eq("user_id", user.id))
    const { data } = await supabase
      .from("ar_products")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    const list = data ?? [];
    setProducts(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);

    const nextThumbs: Record<string, string> = {};
    await Promise.all(
      list.map(async (p: any) => {
        const raw = p.processed_image_url || p.original_image_url;
        if (!raw) return;
        if (/^https?:\/\//i.test(raw)) {
          nextThumbs[p.id] = raw;
        } else {
          const { data: signed } = await supabase.storage
            .from("product-images")
            .createSignedUrl(raw, 3600);
          if (signed?.signedUrl) nextThumbs[p.id] = signed.signedUrl;
        }
      }),
    );
    setThumbs(nextThumbs);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId],
  );

  useEffect(() => {
    if (!selectedProduct) return;
    const u = selectedProduct.ar_customization?.commerce?.upsell || {};
    const vis = selectedProduct.ar_customization?.featureVisibility || {};
    setEnabled(u.enabled !== false && vis.completeYourLook !== false);
    setMode((u.mode as UpsellMode) || "hybrid");
    setHeading(u.heading || "Complete Your Look");
    setManualIds(Array.isArray(u.manualProductIds) ? u.manualProductIds : []);
  }, [selectedProduct]);

  // Overview stats computed strictly from actual merchant database records
  const overview = useMemo(() => {
    let configured = 0;
    let activeCount = 0;
    let manualCount = 0;
    let aiCount = 0;
    let hybridCount = 0;
    for (const p of products) {
      const u = p.ar_customization?.commerce?.upsell;
      if (u) {
        configured += 1;
        if (u.mode === "merchant") manualCount += 1;
        else if (u.mode === "ai") aiCount += 1;
        else hybridCount += 1;
      }
      const isActive =
        u?.enabled !== false &&
        p.ar_customization?.featureVisibility?.completeYourLook !== false;
      if (u && isActive) activeCount += 1;
    }
    return { configured, activeCount, manualCount, aiCount, hybridCount };
  }, [products]);

  const sameMerchantCandidates = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (p.id === selectedId) return false;
      if (q && !p.product_name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, selectedId, catalogSearch]);

  // AI complementary suggestions from the same merchant's catalog ONLY
  const aiSuggestions = useMemo(() => {
    if (!selectedProduct) return [];
    return products
      .filter((p) => p.id !== selectedProduct.id && (p.status === "ready" || p.status === "published"))
      .map((p) => ({
        product: p,
        score: scoreComplementaryMatch(selectedProduct, p),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.product);
  }, [products, selectedProduct]);

  const selectedItems = useMemo(
    () =>
      manualIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean) as any[],
    [manualIds, products],
  );

  // Live preview list matching /api/public/product-recommendations behavior
  const previewRecommendations = useMemo(() => {
    if (!enabled) return [];
    if (mode === "merchant") return selectedItems.slice(0, 6);
    if (mode === "ai") return aiSuggestions.slice(0, 6);
    // Hybrid: manual first, then AI fill
    const seen = new Set(selectedItems.map((p) => p.id));
    const combined = [...selectedItems];
    for (const s of aiSuggestions) {
      if (combined.length >= 6) break;
      if (!seen.has(s.id)) {
        seen.add(s.id);
        combined.push(s);
      }
    }
    return combined;
  }, [enabled, mode, selectedItems, aiSuggestions]);

  const addProduct = (pid: string) => {
    if (pid === selectedId || manualIds.includes(pid)) return;
    if (manualIds.length >= 10) {
      toast.info("Up to 10 complementary products per item");
      return;
    }
    setManualIds((prev) => [...prev, pid]);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const next = [...manualIds];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setManualIds(next);
  };

  const applyAiSuggestionsToManual = () => {
    const ids = aiSuggestions.map((p) => p.id).filter((id) => id !== selectedId);
    setManualIds(ids);
    toast.success(`Populated ${ids.length} AI-recommended products from your catalog`);
  };

  const saveConfig = async () => {
    if (!selectedProduct || !user) return;
    setSaving(true);
    try {
      const prevCust = selectedProduct.ar_customization || {};
      const validIds = manualIds.filter(
        (pid) => pid !== selectedProduct.id && products.some((p) => p.id === pid),
      );
      const { error } = await supabase
        .from("ar_products")
        .update({
          ar_customization: {
            ...prevCust,
            featureVisibility: {
              ...(prevCust.featureVisibility || {}),
              completeYourLook: enabled,
            },
            commerce: {
              ...(prevCust.commerce || {}),
              upsell: {
                enabled,
                mode,
                aiEnabled: mode !== "merchant",
                heading: heading.trim() || "Complete Your Look",
                manualProductIds: validIds,
              },
            },
          },
        } as any)
        .eq("id", selectedProduct.id)
        .eq("user_id", user.id);

      if (error) throw error;
      toast.success("Upsell configuration saved");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save upsell configuration");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Upsell">
      <PageHeader
        title="Upsell & Complete Your Look"
        description="Configure manual, AI-powered, or hybrid product recommendations strictly from your own catalog."
      />

      {/* Real Database Overview Metrics */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Upsell Configurations"
          value={overview.configured.toLocaleString()}
          sublabel={`${overview.activeCount} active on storefront`}
          icon={<Layers size={15} />}
        />
        <MetricCard
          label="Manual Mode"
          value={overview.manualCount.toLocaleString()}
          sublabel="Merchant-selected pairings"
          icon={<ShoppingBag size={15} />}
        />
        <MetricCard
          label="AI Auto Mode"
          value={overview.aiCount.toLocaleString()}
          sublabel="Same-catalog AI matching"
          icon={<Sparkles size={15} />}
        />
        <MetricCard
          label="Hybrid Mode"
          value={overview.hybridCount.toLocaleString()}
          sublabel="Curated + AI fill"
          icon={<CheckCircle2 size={15} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.85fr] gap-5">
        {/* Left: Configuration Workspace */}
        <div className="space-y-5">
          <SectionCard
            title="Source Product & Mode"
            description="Choose a product to configure its Complete Your Look recommendations."
          >
            {products.length === 0 ? (
              <div className="py-8 text-center text-[13px] text-[#71717A]">
                Upload at least two products in your catalog to configure Upsell recommendations.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                      Source Product
                    </label>
                    <select
                      value={selectedId}
                      onChange={(e) => setSelectedId(e.target.value)}
                      className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[13px] font-medium"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.product_name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                      Section Heading
                    </label>
                    <input
                      value={heading}
                      onChange={(e) => setHeading(e.target.value)}
                      placeholder="Complete Your Look"
                      className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[13px]"
                    />
                  </div>
                </div>

                {/* Enable/Disable Switch */}
                <div className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3">
                  <div>
                    <div className="text-[13px] font-semibold text-[#09090B]">
                      Enable Complete Your Look for this product
                    </div>
                    <div className="text-[11.5px] text-[#71717A]">
                      When disabled, the entire Upsell section is hidden on the customer Try-On page.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => setEnabled((v) => !v)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      enabled ? "bg-[#155EEF]" : "bg-[#CBD5E1]"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        enabled ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Recommendation Mode */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-2">
                    Recommendation Mode
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(
                      [
                        {
                          id: "merchant" as const,
                          title: "Manual Selection",
                          desc: "Show only products you pick.",
                        },
                        {
                          id: "ai" as const,
                          title: "AI Auto Selection",
                          desc: "Auto-pair from your catalog.",
                        },
                        {
                          id: "hybrid" as const,
                          title: "Hybrid",
                          desc: "Your picks first + AI fills gaps.",
                        },
                      ]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id)}
                        className={`rounded-xl border p-3 text-left transition-all ${
                          mode === m.id
                            ? "border-[#155EEF] bg-[#EEF4FF]"
                            : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA]"
                        }`}
                      >
                        <div className="text-[13px] font-semibold text-[#09090B]">{m.title}</div>
                        <div className="text-[11px] text-[#71717A] mt-0.5">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Complementary Products & Reordering */}
                {mode !== "ai" && (
                  <div className="space-y-3 pt-2 border-t border-[#E4E4E7]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[13px] font-semibold text-[#09090B]">
                          Selected Complementary Products ({selectedItems.length}/10)
                        </div>
                        <div className="text-[11.5px] text-[#71717A]">
                          Restricted strictly to your merchant catalog.
                        </div>
                      </div>
                      {mode === "hybrid" && (
                        <button
                          type="button"
                          onClick={applyAiSuggestionsToManual}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DBEAFE] bg-[#EEF4FF] px-3 py-1.5 text-[11.5px] font-semibold text-[#155EEF] hover:bg-[#DBEAFE]/60"
                        >
                          <Sparkles size={12} /> AI Suggest Pairings
                        </button>
                      )}
                    </div>

                    {selectedItems.length > 0 && (
                      <div className="space-y-2">
                        {selectedItems.map((item, idx) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2"
                          >
                            <div className="h-10 w-10 rounded-lg border border-[#E4E4E7] bg-white overflow-hidden shrink-0">
                              {thumbs[item.id] && (
                                <img src={thumbs[item.id]} alt={item.product_name} className="h-full w-full object-cover" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-medium text-[#09090B] truncate">
                                {item.product_name}
                              </div>
                              <div className="text-[11px] text-[#71717A] capitalize">
                                {item.ar_customization?.ar_meta?.category || item.ar_mode || "clothing"}
                                {item.ar_customization?.commerce?.price
                                  ? ` · ${item.ar_customization.commerce.price}`
                                  : ""}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveItem(idx, -1)}
                                className="rounded-md border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] disabled:opacity-40"
                                title="Move up"
                              >
                                <ArrowUp size={12} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === selectedItems.length - 1}
                                onClick={() => moveItem(idx, 1)}
                                className="rounded-md border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] disabled:opacity-40"
                                title="Move down"
                              >
                                <ArrowDown size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setManualIds((prev) => prev.filter((x) => x !== item.id))}
                                className="rounded-md border border-[#E4E4E7] bg-white p-1.5 text-red-600 hover:bg-red-50"
                                title="Remove"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Same-Merchant Catalog Picker */}
                    <div className="rounded-xl border border-[#E4E4E7] bg-white p-3 space-y-2.5">
                      <div className="relative">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                        <input
                          value={catalogSearch}
                          onChange={(e) => setCatalogSearch(e.target.value)}
                          placeholder="Search your catalog to add complementary items..."
                          className="w-full rounded-lg border border-[#E4E4E7] pl-8 pr-3 py-1.5 text-[12px]"
                        />
                      </div>
                      <div className="max-h-56 overflow-y-auto divide-y divide-[#F4F4F5]">
                        {sameMerchantCandidates.map((cand) => {
                          const added = manualIds.includes(cand.id);
                          return (
                            <div key={cand.id} className="flex items-center justify-between gap-2 py-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="h-8 w-8 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden shrink-0">
                                  {thumbs[cand.id] && (
                                    <img src={thumbs[cand.id]} alt="" className="h-full w-full object-cover" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-[12.5px] font-medium text-[#09090B] truncate">
                                    {cand.product_name}
                                  </div>
                                  <div className="text-[11px] text-[#71717A] capitalize">
                                    {cand.ar_customization?.ar_meta?.category || cand.ar_mode || "clothing"}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={added}
                                onClick={() => addProduct(cand.id)}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold ${
                                  added
                                    ? "bg-[#F4F4F5] text-[#71717A]"
                                    : "bg-[#EEF4FF] text-[#155EEF] hover:bg-[#DBEAFE]"
                                }`}
                              >
                                <Plus size={12} /> {added ? "Added" : "Add"}
                              </button>
                            </div>
                          );
                        })}
                        {sameMerchantCandidates.length === 0 && (
                          <div className="py-4 text-center text-[12px] text-[#71717A]">
                            No other products in your catalog.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2 border-t border-[#E4E4E7]">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveConfig}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
                  >
                    <Save size={14} /> {saving ? "Saving…" : "Save Upsell Configuration"}
                  </button>
                </div>
              </div>
            )}
          </SectionCard>
        </div>

        {/* Right: Customer-Facing Complete Your Look Live Preview */}
        <SectionCard
          title="Customer Try-On Preview"
          description="How shoppers see Complete Your Look on the Try-On page."
        >
          {!enabled ? (
            <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] p-6 text-center text-[12.5px] text-[#71717A]">
              Complete Your Look is disabled for this product. The section will be completely hidden on the customer page.
            </div>
          ) : previewRecommendations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] p-6 text-center text-[12.5px] text-[#71717A]">
              No complementary products selected yet. Add products on the left or switch to AI Auto / Hybrid mode.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-[14px] font-bold text-[#09090B]">
                  {heading || "Complete Your Look"}
                </div>
                <span className="text-[11px] text-[#155EEF] font-medium">
                  {previewRecommendations.length} items
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {previewRecommendations.map((rec) => {
                  const comm = rec.ar_customization?.commerce || {};
                  return (
                    <div
                      key={rec.id}
                      className="rounded-xl border border-[#E4E4E7] bg-white p-2.5 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="aspect-square w-full rounded-lg bg-[#FAFAFA] overflow-hidden border border-[#F4F4F5]">
                          {thumbs[rec.id] ? (
                            <img src={thumbs[rec.id]} alt={rec.product_name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full grid place-items-center text-[#A1A1AA]">
                              <ShoppingBag size={16} />
                            </div>
                          )}
                        </div>
                        <div className="mt-2 text-[12px] font-semibold text-[#09090B] truncate">
                          {rec.product_name}
                        </div>
                        {comm.brand && (
                          <div className="text-[10.5px] text-[#71717A] truncate">{comm.brand}</div>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1 pt-1">
                        <span className="text-[12px] font-bold text-[#09090B]">
                          {comm.price || "View"}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#155EEF]">
                          Open <ExternalLink size={10} />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </SectionCard>
      </div>
    </DashboardShell>
  );
}

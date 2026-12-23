import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { useLanguage } from "@/lib/i18n";
import type { UpsellMode } from "@/lib/commerce/upsell";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import { ProductSelector } from "@/components/dashboard/ProductSelector";
import {
  Save,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Search,
  ShoppingBag,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/upsell")({
  component: UpsellDashboardPage,
});

function UpsellDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string>("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const [enabled, setEnabled] = useState(true);
  const [manualIds, setManualIds] = useState<string[]>([]);
  const [existingMode, setExistingMode] = useState<UpsellMode>("hybrid");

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
    setExistingMode((u.mode as UpsellMode) || "hybrid");
    setManualIds(Array.isArray(u.manualProductIds) ? u.manualProductIds : []);
  }, [selectedProduct]);

  const sameMerchantCandidates = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (p.id === selectedId) return false;
      if (q && !p.product_name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, selectedId, catalogSearch]);

  const selectedItems = useMemo(
    () =>
      manualIds
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean) as any[],
    [manualIds, products],
  );

  const addProduct = (pid: string) => {
    if (pid === selectedId || manualIds.includes(pid)) return;
    if (manualIds.length >= 10) {
      toast.info(t("upsell.max_limit", "Up to 10 recommended products per item"));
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

  const saveConfig = async () => {
    if (!selectedProduct || !user) return;
    setSaving(true);
    try {
      const prevCust = selectedProduct.ar_customization || {};
      const validIds = manualIds.filter(
        (pid) => pid !== selectedProduct.id && products.some((p) => p.id === pid),
      );
      const nextMode: UpsellMode = validIds.length > 0 ? (existingMode === "ai" ? "hybrid" : existingMode) : "hybrid";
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
                mode: nextMode,
                aiEnabled: nextMode !== "merchant",
                heading: "Complete Your Look",
                manualProductIds: validIds,
              },
            },
          },
        } as any)
        .eq("id", selectedProduct.id)
        .eq("user_id", user.id);

      if (error) throw error;
      toast.success(t("upsell.saved", "Upsell recommendations saved"));
      await load();
    } catch (e: any) {
      toast.error(e?.message || t("upsell.save_error", "Failed to save upsell recommendations"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title={t("nav.upsell", "Upsell")}>
      <PageHeader
        title={t("upsell.title", "Upsell Recommendations")}
        description={t("upsell.desc", "Choose a product and select which products from your store to recommend with it.")}
      />

      {products.length === 0 ? (
        <SectionCard title={t("upsell.question", "Which products do you want to recommend with this product?")}>
          <div className="py-10 text-center text-[13px] text-[#71717A]">
            {t("upsell.empty_catalog", "Add products to your catalog to set up recommendations.")}
          </div>
        </SectionCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Main Product & Selected Recommendations */}
          <div className="lg:col-span-6">
            <SectionCard
              title={t("upsell.question", "Which products do you want to recommend with this product?")}
            >
              <div className="space-y-5">
                <div>
                  <label className="block text-[11.5px] font-semibold uppercase tracking-wider text-[#71717A] mb-1.5">
                    {t("upsell.main_product", "1. Select Main Product")}
                  </label>
                  <ProductSelector
                    products={products.map((p) => ({
                      id: p.id,
                      product_name: p.product_name,
                      imageUrl: thumbs[p.id] ?? null,
                      category: p.ar_customization?.ar_meta?.category || p.ar_mode || "clothing",
                      subtype: p.ar_subtype,
                      price: p.ar_customization?.commerce?.price || null,
                      status: p.status,
                    }))}
                    value={selectedId}
                    onChange={setSelectedId}
                  />
                </div>

                {/* Enable / Disable Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3">
                  <div className="text-[13px] font-semibold text-[#09090B]">
                    {t("upsell.show_section", "Show Complete Your Look on Try-On page")}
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

                {/* Step 2: Recommended Products List */}
                <div className="space-y-2.5">
                  <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#71717A]">
                    {t("upsell.recommended_list", "2. Recommended Products")} ({selectedItems.length}/10)
                  </div>

                  {selectedItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#E4E4E7] bg-[#FAFAFA] p-4 text-[12.5px] text-[#71717A]">
                      {t("upsell.none_selected", "No products selected yet. Pick products from your catalog on the right.")}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2"
                        >
                          <div className="h-10 w-10 rounded-lg border border-[#E4E4E7] bg-white overflow-hidden shrink-0">
                            {thumbs[item.id] ? (
                              <img src={thumbs[item.id]} alt={item.product_name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full grid place-items-center text-[#A1A1AA]">
                                <ShoppingBag size={14} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[#09090B] truncate">
                              {item.product_name}
                            </div>
                            {item.ar_customization?.commerce?.price && (
                              <div className="text-[11.5px] text-[#71717A]">
                                {item.ar_customization.commerce.price}
                              </div>
                            )}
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
                </div>

                <div className="flex justify-end pt-3 border-t border-[#E4E4E7]">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveConfig}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#155EEF] px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
                  >
                    <Save size={14} /> {saving ? t("common.saving", "Saving…") : t("upsell.save", "Save Recommendations")}
                  </button>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* Right Column: Full-Width Store Catalog Picker */}
          <div className="lg:col-span-6">
            <SectionCard title="Add Products From Your Store">
              <div className="space-y-3">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                  <input
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder={t("upsell.search_placeholder", "Search your products to add...")}
                    className="w-full rounded-lg border border-[#E4E4E7] pl-9 pr-3 py-2 text-[12.5px]"
                  />
                </div>
                <div className="max-h-[520px] overflow-y-auto divide-y divide-[#F4F4F5] pr-1">
                  {sameMerchantCandidates.map((cand) => {
                    const added = manualIds.includes(cand.id);
                    const cat = cand.ar_customization?.ar_meta?.category || cand.ar_mode || "clothing";
                    return (
                      <div key={cand.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-11 w-11 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden shrink-0">
                            {thumbs[cand.id] ? (
                              <img src={thumbs[cand.id]} alt={cand.product_name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full grid place-items-center text-[#A1A1AA]">
                                <ShoppingBag size={14} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-[#09090B] truncate">
                              {cand.product_name}
                            </div>
                            <div className="text-[11.5px] text-[#71717A] capitalize flex items-center gap-1.5">
                              <span>{cand.ar_subtype || cat}</span>
                              {cand.ar_customization?.commerce?.price && (
                                <>
                                  <span>·</span>
                                  <span className="font-semibold text-[#09090B]">
                                    {cand.ar_customization.commerce.price}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={added}
                          onClick={() => addProduct(cand.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[12px] font-semibold shrink-0 ${
                            added
                              ? "bg-[#F4F4F5] text-[#71717A]"
                              : "bg-[#EEF4FF] text-[#155EEF] hover:bg-[#DBEAFE]"
                          }`}
                        >
                          <Plus size={12} /> {added ? t("upsell.added", "Added") : t("upsell.add", "Add")}
                        </button>
                      </div>
                    );
                  })}
                  {sameMerchantCandidates.length === 0 && (
                    <div className="py-8 text-center text-[12.5px] text-[#71717A]">
                      {t("upsell.no_other_products", "No other products in your store.")}
                    </div>
                  )}
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

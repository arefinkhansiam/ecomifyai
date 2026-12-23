import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import type { ProductSizeChart, SizeChartRow, SizingSystem } from "@/lib/commerce/smart-size";
import { validateSafeProductUrl, type UpsellMode } from "@/lib/commerce/upsell";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import { Plus, Save, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/commerce")({
  component: CommerceConfigPage,
});

const DEFAULT_ROWS: SizeChartRow[] = [
  { size: "S", chestCm: [88, 94], waistCm: [72, 78], hipsCm: [88, 94] },
  { size: "M", chestCm: [95, 101], waistCm: [79, 85], hipsCm: [95, 101] },
  { size: "L", chestCm: [102, 108], waistCm: [86, 92], hipsCm: [102, 108] },
  { size: "XL", chestCm: [109, 116], waistCm: [93, 100], hipsCm: [109, 116] },
];

function CommerceConfigPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [saving, setSaving] = useState(false);

  const [destinationUrl, setDestinationUrl] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [sizeGuardEnabled, setSizeGuardEnabled] = useState(true);
  const [sizingSystem, setSizingSystem] = useState<SizingSystem>("XS-XXL");
  const [rows, setRows] = useState<SizeChartRow[]>(DEFAULT_ROWS);
  const [upsellMode, setUpsellMode] = useState<UpsellMode>("hybrid");
  const [upsellHeading, setUpsellHeading] = useState("Complete Your Look");
  const [manualUpsellIds, setManualUpsellIds] = useState<string[]>([]);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("ar_products")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    const list = data ?? [];
    setProducts(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const selected = useMemo(() => products.find((p) => p.id === selectedId) ?? null, [products, selectedId]);

  useEffect(() => {
    if (!selected) return;
    const c = selected.ar_customization?.commerce || {};
    setDestinationUrl(c.destinationUrl || "");
    setPrice(c.price || "");
    setDescription(c.description || "");
    setSizeGuardEnabled(c.sizeGuardEnabled !== false);
    setSizingSystem(c.sizeChart?.system || "XS-XXL");
    setRows(Array.isArray(c.sizeChart?.rows) && c.sizeChart.rows.length > 0 ? c.sizeChart.rows : DEFAULT_ROWS);
    setUpsellMode(c.upsell?.mode || "hybrid");
    setUpsellHeading(c.upsell?.heading || "Complete Your Look");
    setManualUpsellIds(Array.isArray(c.upsell?.manualProductIds) ? c.upsell.manualProductIds : []);
  }, [selected]);

  const handleSave = async () => {
    if (!selected || !user) return;
    if (destinationUrl.trim() && !validateSafeProductUrl(destinationUrl)) {
      toast.error("Enter a valid https:// or http:// product URL (unsafe schemes like javascript: are blocked).");
      return;
    }
    setSaving(true);
    try {
      const prevCust = selected.ar_customization || {};
      const sizeChart: ProductSizeChart = { system: sizingSystem, unit: "cm", rows };
      const { error } = await supabase
        .from("ar_products")
        .update({
          ar_customization: {
            ...prevCust,
            commerce: {
              destinationUrl: destinationUrl.trim() || null,
              price: price.trim() || null,
              description: description.trim() || null,
              sizeGuardEnabled,
              sizeChart,
              upsell: {
                mode: upsellMode,
                aiEnabled: upsellMode !== "merchant",
                heading: upsellHeading.trim() || "Complete Your Look",
                manualProductIds: manualUpsellIds.filter((id) => id !== selected.id),
              },
            },
          },
        } as any)
        .eq("id", selected.id)
        .eq("user_id", user.id);
      if (error) throw error;
      toast.success("Commerce, Smart Size & Upsell settings saved");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save commerce configuration");
    } finally {
      setSaving(false);
    }
  };

  const otherProducts = products.filter((p) => p.id !== selectedId);

  return (
    <DashboardShell title="Commerce & Sizing">
      <PageHeader
        title="Product Links, Smart Size & Upselling"
        description="Configure destination URLs, product-specific size charts, Size Guard, and same-vendor upsell recommendations."
        actions={
          selected && (
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
            >
              <Save size={14} /> {saving ? "Saving…" : "Save Configuration"}
            </button>
          )
        }
      />

      {selected && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-4">
            <SectionCard title="Product & Destination URL">
              <div className="space-y-3 text-[12.5px]">
                <label className="block">
                  <span className="font-medium text-[#09090B]">Select Product</span>
                  <select
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.product_name}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="font-medium text-[#09090B]">Product Destination URL (Shopify or any HTTPS store)</span>
                  <input
                    type="url"
                    placeholder="https://yourstore.com/products/classic-tee"
                    value={destinationUrl}
                    onChange={(e) => setDestinationUrl(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2"
                  />
                </label>

                <label className="block">
                  <span className="font-medium text-[#09090B]">Display Price</span>
                  <input
                    placeholder="$49.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2"
                  />
                </label>

                <label className="block">
                  <span className="font-medium text-[#09090B]">Short Description</span>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2"
                  />
                </label>
              </div>
            </SectionCard>

            <SectionCard title="Same-Vendor Upsell & Mix & Match">
              <div className="space-y-3 text-[12.5px]">
                <label className="block">
                  <span className="font-medium text-[#09090B]">Recommendation Mode</span>
                  <select
                    value={upsellMode}
                    onChange={(e) => setUpsellMode(e.target.value as UpsellMode)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2"
                  >
                    <option value="hybrid">Hybrid (Merchant Priority + AI Mix & Match)</option>
                    <option value="merchant">Merchant Selected Only</option>
                    <option value="ai">AI Complementary Matching Only</option>
                  </select>
                </label>

                <label className="block">
                  <span className="font-medium text-[#09090B]">Section Heading</span>
                  <input
                    value={upsellHeading}
                    onChange={(e) => setUpsellHeading(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2"
                  />
                </label>

                <div>
                  <span className="font-medium text-[#09090B] block mb-1.5">
                    Curated Same-Store Products ({manualUpsellIds.length} selected)
                  </span>
                  <div className="max-h-40 overflow-y-auto rounded-lg border border-[#E4E4E7] divide-y divide-[#F4F4F5]">
                    {otherProducts.length === 0 ? (
                      <div className="p-3 text-[#71717A]">Add more products to configure upsells.</div>
                    ) : (
                      otherProducts.map((op) => {
                        const checked = manualUpsellIds.includes(op.id);
                        return (
                          <label key={op.id} className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-[#FAFAFA]">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setManualUpsellIds((prev) =>
                                  e.target.checked ? [...prev, op.id] : prev.filter((x) => x !== op.id),
                                )
                              }
                            />
                            <span className="truncate">{op.product_name}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>

          <div className="lg:col-span-7">
            <SectionCard
              title="Smart Size Chart & Size Guard"
              actions={
                <label className="inline-flex items-center gap-2 text-[12px] text-[#09090B] cursor-pointer">
                  <input type="checkbox" checked={sizeGuardEnabled} onChange={(e) => setSizeGuardEnabled(e.target.checked)} />
                  Enable Size Guard
                </label>
              }
            >
              <div className="space-y-3 text-[12px]">
                <div className="flex items-center justify-between gap-3">
                  <select
                    value={sizingSystem}
                    onChange={(e) => setSizingSystem(e.target.value as SizingSystem)}
                    className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5"
                  >
                    <option value="XS-XXL">XS–XXL</option>
                    <option value="numeric">Numeric</option>
                    <option value="EU">EU</option>
                    <option value="US">US</option>
                    <option value="UK">UK</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setRows((r) => [...r, { size: "XXL", chestCm: [117, 124], waistCm: [101, 108] }])}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 font-medium"
                  >
                    <Plus size={12} /> Add Size Row
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[#E4E4E7]">
                  <table className="w-full text-left">
                    <thead className="bg-[#FAFAFA] border-b border-[#E4E4E7] text-[#71717A]">
                      <tr>
                        <th className="px-3 py-2">Size</th>
                        <th className="px-3 py-2">Chest Min–Max (cm)</th>
                        <th className="px-3 py-2">Waist Min–Max (cm)</th>
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7]">
                      {rows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2">
                            <input
                              value={row.size}
                              onChange={(e) =>
                                setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, size: e.target.value } : r)))
                              }
                              className="w-16 rounded border border-[#E4E4E7] px-2 py-1"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={row.chestCm?.[0] ?? ""}
                                onChange={(e) =>
                                  setRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx
                                        ? { ...r, chestCm: [Number(e.target.value) || 0, r.chestCm?.[1] ?? 0] }
                                        : r,
                                    ),
                                  )
                                }
                                className="w-16 rounded border border-[#E4E4E7] px-2 py-1"
                              />
                              <span>–</span>
                              <input
                                type="number"
                                value={row.chestCm?.[1] ?? ""}
                                onChange={(e) =>
                                  setRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx
                                        ? { ...r, chestCm: [r.chestCm?.[0] ?? 0, Number(e.target.value) || 0] }
                                        : r,
                                    ),
                                  )
                                }
                                className="w-16 rounded border border-[#E4E4E7] px-2 py-1"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={row.waistCm?.[0] ?? ""}
                                onChange={(e) =>
                                  setRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx
                                        ? { ...r, waistCm: [Number(e.target.value) || 0, r.waistCm?.[1] ?? 0] }
                                        : r,
                                    ),
                                  )
                                }
                                className="w-16 rounded border border-[#E4E4E7] px-2 py-1"
                              />
                              <span>–</span>
                              <input
                                type="number"
                                value={row.waistCm?.[1] ?? ""}
                                onChange={(e) =>
                                  setRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx
                                        ? { ...r, waistCm: [r.waistCm?.[0] ?? 0, Number(e.target.value) || 0] }
                                        : r,
                                    ),
                                  )
                                }
                                className="w-16 rounded border border-[#E4E4E7] px-2 py-1"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-red-600 p-1 hover:bg-red-50 rounded"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

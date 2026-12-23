import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import {
  toSmartSizeChart,
  validateSizeChart,
  CLOTHING_TYPE_SPECS,
  type RichSizeChart,
} from "@/lib/commerce/clothing-sizing";
import {
  loadMerchantSizeCharts,
  saveMerchantSizeCharts,
  type SavedSizeChart,
} from "@/lib/commerce/size-chart-parser";
import { SizeChartWizardModal } from "@/components/dashboard/SizeChartWizardModal";
import {
  TryOnButtonSettings,
  DEFAULT_BUTTON_CONFIG,
  type TryOnButtonConfig,
} from "@/components/dashboard/TryOnButtonSettings";
import {
  evaluateSizeGuard,
  recommendSmartSize,
  type FitPreference,
} from "@/lib/commerce/smart-size";
import { validateSafeProductUrl, type UpsellMode } from "@/lib/commerce/upsell";
import { SizeChartBuilder, createEmptyRichChart } from "@/components/dashboard/SizeChartBuilder";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import {
  Ruler,
  Sparkles,
  Save,
  Search,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Sliders,
  Plus,
  Copy,
  Trash2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/commerce")({
  component: CommerceConfigPage,
});

type TabId = "size_studio" | "size_library" | "upsells" | "button_defaults";

function CommerceConfigPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("size_studio");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [saving, setSaving] = useState(false);

  const [destinationUrl, setDestinationUrl] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [smartSizeEnabled, setSmartSizeEnabled] = useState(true);
  const [sizeGuardEnabled, setSizeGuardEnabled] = useState(true);
  const [richChart, setRichChart] = useState<RichSizeChart>(() => createEmptyRichChart("tshirt"));
  const [upsellMode, setUpsellMode] = useState<UpsellMode>("hybrid");
  const [upsellHeading, setUpsellHeading] = useState("Complete Your Look");
  const [manualUpsellIds, setManualUpsellIds] = useState<string[]>([]);
  const [savedCharts, setSavedCharts] = useState<SavedSizeChart[]>([]);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [assigningChart, setAssigningChart] = useState<SavedSizeChart | null>(null);
  const [assignTargetIds, setAssignTargetIds] = useState<string[]>([]);
  const [globalButtonCfg, setGlobalButtonCfg] = useState<TryOnButtonConfig>(DEFAULT_BUTTON_CONFIG);
  const [productButtonCfg, setProductButtonCfg] = useState<TryOnButtonConfig>(DEFAULT_BUTTON_CONFIG);
  const [hasCustomButtonOverride, setHasCustomButtonOverride] = useState(false);
  const [buttonEditScope, setButtonEditScope] = useState<"product" | "global">("product");

  // Live Smart Size & Size Guard customer preview state
  const [testHeight, setTestHeight] = useState("175");
  const [testChest, setTestChest] = useState("98");
  const [testWaist, setTestWaist] = useState("82");
  const [testFit, setTestFit] = useState<FitPreference>("regular");
  const [testSelectedSize, setTestSelectedSize] = useState("S");

  const load = async () => {
    if (!user) return;
    const [{ data }, { data: branding }] = await Promise.all([
      supabase
        .from("ar_products")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase.from("tryon_branding").select("*").eq("user_id", user.id).maybeSingle(),
    ]);
    const list = data ?? [];
    setProducts(list);
    if (!selectedId && list.length > 0) setSelectedId(list[0].id);
    setSavedCharts(loadMerchantSizeCharts(user.id, list));
    if (branding) {
      setGlobalButtonCfg((prev) => ({
        ...prev,
        buttonLabel: (branding as any).button_label || prev.buttonLabel,
        buttonBgColor: (branding as any).button_bg || prev.buttonBgColor,
        buttonTextColor: (branding as any).button_text_color || prev.buttonTextColor,
        buttonBorderRadius: (branding as any).button_radius ?? prev.buttonBorderRadius,
      }));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.product_name.toLowerCase().includes(q)) return false;
      if (onlyIncomplete) {
        const rc = p.ar_customization?.commerce?.richSizeChart as RichSizeChart | undefined;
        if (rc && validateSizeChart(rc).status === "ready") return false;
      }
      return true;
    });
  }, [products, searchQuery, onlyIncomplete]);

  const selected = useMemo(
    () => products.find((p) => p.id === selectedId) ?? null,
    [products, selectedId],
  );

  useEffect(() => {
    if (!selected) return;
    const c = selected.ar_customization?.commerce || {};
    setDestinationUrl(c.destinationUrl || "");
    setPrice(c.price || "");
    setDescription(c.description || "");
    setSmartSizeEnabled(c.smartSizeEnabled !== false);
    setSizeGuardEnabled(c.sizeGuardEnabled !== false);
    if (c.richSizeChart) {
      setRichChart(c.richSizeChart as RichSizeChart);
    } else {
      setRichChart(createEmptyRichChart("tshirt"));
    }
    setUpsellMode(c.upsell?.mode || "hybrid");
    setUpsellHeading(c.upsell?.heading || "Complete Your Look");
    setManualUpsellIds(Array.isArray(c.upsell?.manualProductIds) ? c.upsell.manualProductIds : []);
    const btnOv = selected.ar_customization?.buttonConfig as Partial<TryOnButtonConfig> | undefined;
    if (btnOv) {
      setHasCustomButtonOverride(true);
      setProductButtonCfg({ ...globalButtonCfg, ...btnOv });
    } else {
      setHasCustomButtonOverride(false);
      setProductButtonCfg({
        ...globalButtonCfg,
        buttonLabel: selected.button_label || globalButtonCfg.buttonLabel,
        buttonBgColor: selected.button_bg_color || globalButtonCfg.buttonBgColor,
        buttonTextColor: selected.button_text_color || globalButtonCfg.buttonTextColor,
        buttonBorderRadius: selected.button_border_radius ?? globalButtonCfg.buttonBorderRadius,
        buttonSize: selected.button_size || globalButtonCfg.buttonSize,
      });
    }
  }, [selected, globalButtonCfg]);

  const handleSave = async () => {
    if (!selected || !user) return;
    if (destinationUrl.trim() && !validateSafeProductUrl(destinationUrl)) {
      toast.error("Enter a valid https:// or http:// product URL.");
      return;
    }
    const validation = validateSizeChart(richChart);
    if (validation.errors.length > 0) {
      toast.error(validation.errors[0]);
      return;
    }
    setSaving(true);
    try {
      const prevCust = selected.ar_customization || {};
      const smartChart = toSmartSizeChart(richChart);
      const { error } = await supabase
        .from("ar_products")
        .update({
          ar_customization: {
            ...prevCust,
            commerce: {
              ...(prevCust.commerce || {}),
              destinationUrl: destinationUrl.trim() || null,
              price: price.trim() || null,
              description: description.trim() || null,
              smartSizeEnabled,
              sizeGuardEnabled,
              richSizeChart: richChart,
              sizeChart: smartChart,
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
      toast.success("Size chart, Smart Size & Commerce settings saved");
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save commerce configuration");
    } finally {
      setSaving(false);
    }
  };

  const smartPreviewChart = useMemo(() => toSmartSizeChart(richChart), [richChart]);
  const testProfile = useMemo(
    () => ({
      heightCm: testHeight ? Number(testHeight) : undefined,
      chestCm: testChest ? Number(testChest) : undefined,
      waistCm: testWaist ? Number(testWaist) : undefined,
      preferredFit: testFit,
    }),
    [testHeight, testChest, testWaist, testFit],
  );
  const testRec = useMemo(
    () => recommendSmartSize(testProfile, smartPreviewChart),
    [testProfile, smartPreviewChart],
  );
  const testGuard = useMemo(
    () => evaluateSizeGuard(testSelectedSize, testProfile, smartPreviewChart),
    [testSelectedSize, testProfile, smartPreviewChart],
  );

  const otherProducts = products.filter((p) => p.id !== selectedId);

  return (
    <DashboardShell title="Commerce & Sizing">
      <PageHeader
        title="Commerce & Sizing"
        description="Manage product size charts, Smart Size & Size Guard rules, Mix & Match upsells, and storefront widget styling."
        actions={
          selected && (
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
            >
              <Save size={14} /> {saving ? "Saving…" : "Save Changes"}
            </button>
          )
        }
      />

      {/* Section Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-white p-1 flex-wrap">
          {(
            [
              ["size_studio", "Size Studio", Ruler],
              ["size_library", "Size Charts Library", Layers],
              ["upsells", "Mix & Match & Upsells", Sparkles],
              ["button_defaults", "Try-On Button & Link", Sliders],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition ${
                activeTab === id
                  ? "bg-[#EEF4FF] text-[#155EEF]"
                  : "text-[#52525B] hover:text-[#09090B]"
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter products..."
              className="rounded-lg border border-[#E4E4E7] bg-white pl-8 pr-3 py-1.5 text-[12.5px] text-[#09090B]"
            />
          </div>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] text-[#52525B] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyIncomplete}
              onChange={(e) => setOnlyIncomplete(e.target.checked)}
              className="accent-[#155EEF]"
            />
            Incomplete charts only
          </label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Select product"
            className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#09090B] max-w-[220px]"
          >
            {filteredProducts.length === 0 && <option value="">No matching products</option>}
            {filteredProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.product_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selected ? (
        <SectionCard>
          <p className="text-[13px] text-[#71717A] m-0">
            Select or create a clothing product in New Try-On to configure sizing and upsells.
          </p>
        </SectionCard>
      ) : activeTab === "size_studio" ? (
        <div className="space-y-5">
          <SectionCard
            title={`Size Studio — ${selected.product_name}`}
            actions={
              <div className="flex flex-wrap items-center gap-3 text-[12px]">
                <button
                  type="button"
                  onClick={() => setWizardOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#EEF4FF] px-3 py-1.5 text-[12px] font-semibold text-[#155EEF] hover:bg-[#DBEAFE]"
                >
                  <Plus size={13} /> Paste / Upload / Library Wizard
                </button>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#09090B]">
                  <input
                    type="checkbox"
                    checked={smartSizeEnabled}
                    onChange={(e) => setSmartSizeEnabled(e.target.checked)}
                    className="accent-[#155EEF]"
                  />
                  Smart Size
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-[#09090B]">
                  <input
                    type="checkbox"
                    checked={sizeGuardEnabled}
                    onChange={(e) => setSizeGuardEnabled(e.target.checked)}
                    className="accent-[#155EEF]"
                  />
                  Size Guard
                </label>
              </div>
            }
          >
            <SizeChartBuilder value={richChart} onChange={setRichChart} showFitConfig />
          </SectionCard>

          {/* Customer Smart Size & Size Guard Live Preview */}
          <SectionCard title="Customer Smart Size & Size Guard Preview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      value={testHeight}
                      onChange={(e) => setTestHeight(e.target.value)}
                      className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                      Chest (cm)
                    </label>
                    <input
                      type="number"
                      value={testChest}
                      onChange={(e) => setTestChest(e.target.value)}
                      className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                      Waist (cm)
                    </label>
                    <input
                      type="number"
                      value={testWaist}
                      onChange={(e) => setTestWaist(e.target.value)}
                      className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                      Preferred Fit
                    </label>
                    <select
                      value={testFit}
                      onChange={(e) => setTestFit(e.target.value as FitPreference)}
                      className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2 py-1.5 text-[12.5px]"
                    >
                      <option value="slim">Slim</option>
                      <option value="regular">Regular</option>
                      <option value="oversized">Oversized</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                    Test Size Guard with customer-selected size
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {richChart.rows
                      .filter((r) => r.size.trim())
                      .map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setTestSelectedSize(r.size)}
                          className={`rounded-md px-3 py-1 text-[12px] font-semibold border ${
                            testSelectedSize === r.size
                              ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                              : "border-[#E4E4E7] bg-white text-[#09090B]"
                          }`}
                        >
                          {r.size}
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-3">
                {testRec ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-[#71717A]">Smart Size Recommendation</div>
                        <div className="text-[20px] font-bold text-[#09090B]">
                          Size {testRec.recommendedSize}
                          {testRec.alternativeSize && (
                            <span className="ml-2 text-[12px] font-normal text-[#71717A]">
                              (Alt: {testRec.alternativeSize})
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="rounded-md bg-[#EEF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#155EEF] capitalize">
                        {testRec.confidence} confidence
                      </span>
                    </div>
                    <p className="text-[12px] text-[#52525B] m-0">{testRec.explanation}</p>
                    <div
                      className={`rounded-lg p-2.5 text-[12px] flex items-start gap-2 ${
                        testGuard.status === "warning"
                          ? "bg-amber-50 border border-amber-200 text-amber-900"
                          : "bg-white border border-[#E4E4E7] text-[#09090B]"
                      }`}
                    >
                      {testGuard.status === "warning" ? (
                        <AlertTriangle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-semibold">
                          Size Guard ({testSelectedSize}): {testGuard.status.replace("_", " ")}
                        </div>
                        <div className="mt-0.5">{testGuard.warnings[0] || testGuard.explanation}</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-[12.5px] text-[#71717A] m-0">
                    Add measurements to your size chart above to preview live Smart Size and Size
                    Guard recommendations.
                  </p>
                )}
              </div>
            </div>
          </SectionCard>
        </div>
      ) : activeTab === "size_library" ? (
        <div className="space-y-5">
          <SectionCard
            title="Reusable Size Chart Library"
            description="Create charts once via Manual Builder, Paste Text, Image OCR, or Templates and assign them to multiple products."
            actions={
              <button
                type="button"
                onClick={() => setWizardOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
              >
                <Plus size={14} /> New Size Chart
              </button>
            }
          >
            {savedCharts.length === 0 ? (
              <p className="text-[13px] text-[#71717A] m-0">
                No saved size charts yet. Click "New Size Chart" to create, paste text, or upload an image.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {savedCharts.map((sc) => (
                  <div
                    key={sc.id}
                    className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[14px] font-semibold text-[#09090B]">{sc.name}</div>
                        <div className="text-[11.5px] text-[#71717A] mt-0.5">
                          {CLOTHING_TYPE_SPECS[sc.category]?.label} · {sc.chart.rows.length} sizes · {sc.chart.unit} · {sc.chart.measurementType}
                        </div>
                      </div>
                      {sc.isDefaultForCategory && (
                        <span className="rounded bg-[#EEF4FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#155EEF]">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E4E4E7]">
                      <button
                        type="button"
                        onClick={() => {
                          setRichChart(sc.chart);
                          setActiveTab("size_studio");
                          toast.success(`Loaded "${sc.name}" into Size Studio for ${selected.product_name}`);
                        }}
                        className="rounded-lg bg-[#155EEF] px-3 py-1.5 text-[11.5px] font-semibold text-white"
                      >
                        Apply to {selected.product_name}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAssigningChart(sc);
                          setAssignTargetIds([]);
                        }}
                        className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#09090B]"
                      >
                        Assign to Multiple
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!user) return;
                          const copy: SavedSizeChart = {
                            ...sc,
                            id: crypto.randomUUID(),
                            name: `${sc.name} (Copy)`,
                            isDefaultForCategory: false,
                            updatedAt: new Date().toISOString(),
                          };
                          const next = [copy, ...savedCharts];
                          setSavedCharts(next);
                          saveMerchantSizeCharts(user.id, next);
                          toast.success("Chart duplicated");
                        }}
                        title="Duplicate chart"
                        className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-[#52525B]"
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!user) return;
                          const next = savedCharts.filter((x) => x.id !== sc.id);
                          setSavedCharts(next);
                          saveMerchantSizeCharts(user.id, next);
                          toast.success("Chart deleted");
                        }}
                        title="Delete chart"
                        className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-red-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {assigningChart && (
            <SectionCard
              title={`Assign "${assigningChart.name}" to Multiple Products`}
              actions={
                <button
                  type="button"
                  onClick={() => setAssigningChart(null)}
                  className="text-[12px] text-[#71717A]"
                >
                  Cancel
                </button>
              }
            >
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                  {products.map((p) => {
                    const checked = assignTargetIds.includes(p.id);
                    const pType = p.ar_customization?.commerce?.richSizeChart?.productType;
                    const incompatible = pType && pType !== assigningChart.category;
                    return (
                      <label
                        key={p.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#E4E4E7] bg-white p-2.5 text-[12.5px] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[#09090B] truncate">{p.product_name}</div>
                          {incompatible && (
                            <div className="text-[10.5px] text-amber-700">
                              Warning: Product type ({pType}) differs from chart ({assigningChart.category})
                            </div>
                          )}
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setAssignTargetIds((prev) =>
                              e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                            )
                          }
                          className="accent-[#155EEF]"
                        />
                      </label>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={assignTargetIds.length === 0 || saving}
                  onClick={async () => {
                    if (!user || assignTargetIds.length === 0) return;
                    setSaving(true);
                    try {
                      const smart = toSmartSizeChart(assigningChart.chart);
                      await Promise.all(
                        assignTargetIds.map((pid) => {
                          const prod = products.find((x) => x.id === pid);
                          const prevCust = prod?.ar_customization || {};
                          return supabase
                            .from("ar_products")
                            .update({
                              ar_customization: {
                                ...prevCust,
                                commerce: {
                                  ...(prevCust.commerce || {}),
                                  sizeChartId: assigningChart.id,
                                  sizeChartName: assigningChart.name,
                                  richSizeChart: assigningChart.chart,
                                  sizeChart: smart,
                                },
                              },
                            } as any)
                            .eq("id", pid)
                            .eq("user_id", user.id);
                        }),
                      );
                      toast.success(`Assigned "${assigningChart.name}" to ${assignTargetIds.length} product(s)`);
                      setAssigningChart(null);
                      await load();
                    } catch (e: any) {
                      toast.error(e?.message || "Failed to assign chart");
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white disabled:opacity-50"
                >
                  Apply Chart to Selected ({assignTargetIds.length})
                </button>
              </div>
            </SectionCard>
          )}
        </div>
      ) : activeTab === "button_defaults" ? (
        <SectionCard
          title="Try-On Button & Link Settings"
          actions={
            <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 text-[12px]">
              <button
                type="button"
                onClick={() => setButtonEditScope("product")}
                className={`rounded-md px-3 py-1 font-medium ${
                  buttonEditScope === "product" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#52525B]"
                }`}
              >
                This Product ({selected.product_name})
              </button>
              <button
                type="button"
                onClick={() => setButtonEditScope("global")}
                className={`rounded-md px-3 py-1 font-medium ${
                  buttonEditScope === "global" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#52525B]"
                }`}
              >
                Global Defaults
              </button>
            </div>
          }
        >
          {buttonEditScope === "global" ? (
            <div className="space-y-4">
              <TryOnButtonSettings
                config={globalButtonCfg}
                onChange={setGlobalButtonCfg}
                isGlobalMode
                productName="Storewide Default Button"
              />
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  if (!user) return;
                  setSaving(true);
                  try {
                    const { error } = await supabase.from("tryon_branding").upsert(
                      {
                        user_id: user.id,
                        button_label: globalButtonCfg.buttonLabel,
                        button_bg: globalButtonCfg.buttonBgColor,
                        button_text_color: globalButtonCfg.buttonTextColor,
                        button_radius: globalButtonCfg.buttonBorderRadius,
                      } as any,
                      { onConflict: "user_id" },
                    );
                    if (error) throw error;
                    toast.success("Global Try-On button defaults saved");
                  } catch (e: any) {
                    toast.error(e?.message || "Failed to save global defaults");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white"
              >
                <Save size={14} /> Save Global Defaults
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <TryOnButtonSettings
                config={productButtonCfg}
                onChange={(next) => {
                  setProductButtonCfg(next);
                  setHasCustomButtonOverride(true);
                }}
                productId={selected.id}
                productName={selected.product_name}
                hasCustomOverride={hasCustomButtonOverride}
                onResetToGlobal={async () => {
                  if (!user) return;
                  const prevCust = selected.ar_customization || {};
                  const { buttonConfig: _removed, ...restCust } = prevCust;
                  await supabase
                    .from("ar_products")
                    .update({
                      button_label: globalButtonCfg.buttonLabel,
                      button_bg_color: globalButtonCfg.buttonBgColor,
                      button_text_color: globalButtonCfg.buttonTextColor,
                      button_border_radius: globalButtonCfg.buttonBorderRadius,
                      button_size: globalButtonCfg.buttonSize,
                      ar_customization: restCust,
                    } as any)
                    .eq("id", selected.id)
                    .eq("user_id", user.id);
                  setProductButtonCfg(globalButtonCfg);
                  setHasCustomButtonOverride(false);
                  toast.success("Reset product to Global Defaults");
                  await load();
                }}
              />
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  if (!user) return;
                  setSaving(true);
                  try {
                    const prevCust = selected.ar_customization || {};
                    const { error } = await supabase
                      .from("ar_products")
                      .update({
                        button_label: productButtonCfg.buttonLabel,
                        button_bg_color: productButtonCfg.buttonBgColor,
                        button_text_color: productButtonCfg.buttonTextColor,
                        button_border_radius: productButtonCfg.buttonBorderRadius,
                        button_size: productButtonCfg.buttonSize,
                        is_public: productButtonCfg.linkEnabled,
                        ar_customization: {
                          ...prevCust,
                          buttonConfig: productButtonCfg,
                          ar_meta: {
                            ...(prevCust.ar_meta || {}),
                            ai_enabled: productButtonCfg.aiPhotoEnabled,
                            live_enabled: productButtonCfg.liveCameraEnabled,
                          },
                        },
                      } as any)
                      .eq("id", selected.id)
                      .eq("user_id", user.id);
                    if (error) throw error;
                    toast.success("Product Try-On Button & Link saved");
                    await load();
                  } catch (e: any) {
                    toast.error(e?.message || "Failed to save button settings");
                  } finally {
                    setSaving(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white"
              >
                <Save size={14} /> Save Product Button &amp; Link
              </button>
            </div>
          )}
        </SectionCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard title="Product Destination & Details">
            <div className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#52525B] mb-1">
                  Product Destination URL (HTTPS / Shopify / Custom Store)
                </label>
                <input
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  placeholder="https://yourstore.com/products/linen-overshirt"
                  className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium text-[#52525B] mb-1">
                    Display Price (optional)
                  </label>
                  <input
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="$89.00"
                    className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium text-[#52525B] mb-1">
                    Short Description (optional)
                  </label>
                  <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Relaxed linen overshirt"
                    className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[13px]"
                  />
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Same-Vendor Mix & Match & Upselling">
            <div className="space-y-4">
              <div>
                <label className="block text-[11.5px] font-medium text-[#52525B] mb-1">
                  Recommendation Mode (Same-Store Only)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["merchant", "Merchant Selected"],
                      ["ai", "AI Auto"],
                      ["hybrid", "Hybrid"],
                    ] as const
                  ).map(([m, lbl]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setUpsellMode(m)}
                      className={`rounded-lg border px-2.5 py-2 text-[12px] font-medium ${
                        upsellMode === m
                          ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                          : "border-[#E4E4E7] bg-white text-[#52525B]"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-medium text-[#52525B] mb-1">
                  Section Heading
                </label>
                <input
                  value={upsellHeading}
                  onChange={(e) => setUpsellHeading(e.target.value)}
                  className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[13px]"
                />
              </div>

              {upsellMode !== "ai" && (
                <div>
                  <label className="block text-[11.5px] font-medium text-[#52525B] mb-1.5">
                    Select complementary items from your catalog
                  </label>
                  <div className="max-h-44 overflow-y-auto rounded-lg border border-[#E4E4E7] divide-y divide-[#E4E4E7]">
                    {otherProducts.length === 0 ? (
                      <div className="p-3 text-[12px] text-[#71717A]">
                        Upload more products to pair items.
                      </div>
                    ) : (
                      otherProducts.map((op) => {
                        const checked = manualUpsellIds.includes(op.id);
                        return (
                          <label
                            key={op.id}
                            className="flex items-center justify-between px-3 py-2 text-[12.5px] cursor-pointer hover:bg-[#FAFAFA]"
                          >
                            <span className="text-[#09090B] truncate">{op.product_name}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                setManualUpsellIds((prev) =>
                                  e.target.checked
                                    ? [...prev, op.id]
                                    : prev.filter((id) => id !== op.id),
                                );
                              }}
                              className="accent-[#155EEF]"
                            />
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      )}
      <SizeChartWizardModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        initialChart={richChart}
        initialName={selected ? `${selected.product_name} Size Chart` : "Clothing Size Chart"}
        savedCharts={savedCharts}
        onSaveChart={(saved) => {
          if (!user) return;
          const next = [saved, ...savedCharts.filter((c) => c.id !== saved.id)];
          setSavedCharts(next);
          saveMerchantSizeCharts(user.id, next);
          setRichChart(saved.chart);
          toast.success(`Saved "${saved.name}" to Size Chart Library and applied to editor`);
        }}
      />
    </DashboardShell>
  );
}

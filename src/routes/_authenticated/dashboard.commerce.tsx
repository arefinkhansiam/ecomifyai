import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import {
  toSmartSizeChart,
  validateSizeChart,
  CLOTHING_TYPE_SPECS,
  type ClothingProductType,
  type RichSizeChart,
} from "@/lib/commerce/clothing-sizing";
import {
  loadMerchantSizeCharts,
  saveMerchantSizeCharts,
  type SavedSizeChart,
} from "@/lib/commerce/size-chart-parser";
import { SizeChartWizardModal } from "@/components/dashboard/SizeChartWizardModal";
import {
  evaluateSizeGuard,
  recommendSmartSize,
  type FitPreference,
} from "@/lib/commerce/smart-size";
import { useLanguage } from "@/lib/i18n";
import { SizeChartBuilder, createEmptyRichChart } from "@/components/dashboard/SizeChartBuilder";
import { PageHeader, SectionCard } from "@/components/dashboard/SaasPrimitives";
import {
  Ruler,
  Save,
  Search,
  AlertTriangle,
  CheckCircle2,
  Layers,
  ClipboardPaste,
  Image as ImageIcon,
  FileSpreadsheet,
  Copy,
  Trash2,
  CheckSquare,
  Square,
  Sparkles,
  X,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/commerce")({
  component: CommerceSizingPage,
});

type ViewTab = "products" | "studio" | "library";
type AssignmentType = "product-specific" | "universal" | "bulk-assigned";

function CommerceSizingPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [savedCharts, setSavedCharts] = useState<SavedSizeChart[]>([]);
  const [activeTab, setActiveTab] = useState<ViewTab>("products");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "ready" | "missing">("all");
  const [librarySearch, setLibrarySearch] = useState("");

  // Selected product for Size Studio
  const [selectedId, setSelectedId] = useState<string>("");
  const [richChart, setRichChart] = useState<RichSizeChart>(() => createEmptyRichChart("tshirt"));
  const [chartName, setChartName] = useState("");
  const [assignmentType, setAssignmentType] = useState<AssignmentType>("product-specific");
  const [smartSizeEnabled, setSmartSizeEnabled] = useState(true);
  const [sizeGuardEnabled, setSizeGuardEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  // Bulk selection & assignment
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [bulkTargetChart, setBulkTargetChart] = useState<{
    chart: RichSizeChart;
    name: string;
    chartId: string;
    assignmentType: AssignmentType;
  } | null>(null);
  const [bulkApplying, setBulkApplying] = useState(false);
  const [bulkResult, setBulkResult] = useState<{ ok: number; failed: number } | null>(null);

  // Wizard modal
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardMode, setWizardMode] = useState<"paste" | "image" | "existing" | "template">("paste");
  const [wizardForBulk, setWizardForBulk] = useState(false);

  // Customer Smart Size & Size Guard live test state
  const [testHeight, setTestHeight] = useState("175");
  const [testChest, setTestChest] = useState("98");
  const [testWaist, setTestWaist] = useState("82");
  const [testFit, setTestFit] = useState<FitPreference>("regular");
  const [testSelectedSize, setTestSelectedSize] = useState("M");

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
    setSavedCharts(loadMerchantSizeCharts(user.id, list));

    // Resolve signed thumbnails for product-wise table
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
    const c = selectedProduct.ar_customization?.commerce || {};
    setSmartSizeEnabled(c.smartSizeEnabled !== false);
    setSizeGuardEnabled(c.sizeGuardEnabled !== false);
    setChartName(c.sizeChartName || `${selectedProduct.product_name} Size Chart`);
    setAssignmentType((c.sizeAssignmentType as AssignmentType) || "product-specific");
    if (c.richSizeChart) {
      setRichChart(c.richSizeChart as RichSizeChart);
    } else {
      setRichChart(createEmptyRichChart("tshirt"));
    }
  }, [selectedProduct]);

  const getProductSizingStatus = (p: any): {
    status: "ready" | "needs_attention" | "not_configured";
    label: string;
    chartName: string | null;
    assignmentType: AssignmentType | null;
    productType: ClothingProductType | null;
  } => {
    const c = p.ar_customization?.commerce || {};
    const rc = c.richSizeChart as RichSizeChart | undefined;
    if (!rc || !Array.isArray(rc.rows) || rc.rows.length === 0) {
      return {
        status: "not_configured",
        label: "Not configured",
        chartName: null,
        assignmentType: null,
        productType: null,
      };
    }
    const v = validateSizeChart(rc);
    return {
      status: v.status === "ready" ? "ready" : "needs_attention",
      label: v.status === "ready" ? "Ready" : "Needs attention",
      chartName: c.sizeChartName || `${CLOTHING_TYPE_SPECS[rc.productType]?.label || "Clothing"} Chart`,
      assignmentType: (c.sizeAssignmentType as AssignmentType) || "product-specific",
      productType: rc.productType || "tshirt",
    };
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.product_name.toLowerCase().includes(q)) return false;
      const st = getProductSizingStatus(p);
      if (statusFilter === "ready" && st.status !== "ready") return false;
      if (statusFilter === "missing" && st.status === "ready") return false;
      return true;
    });
  }, [products, searchQuery, statusFilter]);

  const filteredLibrary = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return savedCharts.filter((sc) =>
      !q ? true : sc.name.toLowerCase().includes(q) || sc.category.toLowerCase().includes(q),
    );
  }, [savedCharts, librarySearch]);

  const openWizard = (mode: "paste" | "image" | "existing" | "template", forBulk = false) => {
    setWizardMode(mode);
    setWizardForBulk(forBulk);
    setWizardOpen(true);
  };

  const saveProductChart = async (asUniversal = false) => {
    if (!selectedProduct || !user) return;
    const validation = validateSizeChart(richChart);
    if (validation.errors.length > 0) {
      toast.error(validation.errors[0]);
      return;
    }
    setSaving(true);
    try {
      const resolvedName =
        chartName.trim() || `${selectedProduct.product_name} Size Chart`;
      const chartId =
        selectedProduct.ar_customization?.commerce?.sizeChartId ||
        (typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `sc-${Date.now()}`);
      const nextAssignmentType: AssignmentType = asUniversal ? "universal" : assignmentType;

      const prevCust = selectedProduct.ar_customization || {};
      const smartChart = toSmartSizeChart(richChart);

      const { error } = await supabase
        .from("ar_products")
        .update({
          ar_customization: {
            ...prevCust,
            commerce: {
              ...(prevCust.commerce || {}),
              smartSizeEnabled,
              sizeGuardEnabled,
              sizeChartId: chartId,
              sizeChartName: resolvedName,
              sizeAssignmentType: nextAssignmentType,
              richSizeChart: richChart,
              sizeChart: smartChart,
            },
          },
        } as any)
        .eq("id", selectedProduct.id)
        .eq("user_id", user.id);

      if (error) throw error;

      // Also persist in merchant's reusable chart library
      const entry: SavedSizeChart = {
        id: chartId,
        name: resolvedName,
        category: richChart.productType,
        scope: asUniversal ? "universal" : "product",
        sourceType: "manual",
        chart: richChart,
        updatedAt: new Date().toISOString(),
      };
      const nextLib = [entry, ...savedCharts.filter((c) => c.id !== chartId)];
      setSavedCharts(nextLib);
      saveMerchantSizeCharts(user.id, nextLib);

      toast.success(
        asUniversal
          ? "Saved as Universal Chart & assigned to product"
          : "Product size chart saved",
      );
      await load();
    } catch (e: any) {
      toast.error(e?.message || "Failed to save size chart");
    } finally {
      setSaving(false);
    }
  };

  const handleWizardSave = async (saved: SavedSizeChart) => {
    if (!user) return;
    const nextLib = [saved, ...savedCharts.filter((c) => c.id !== saved.id)];
    setSavedCharts(nextLib);
    saveMerchantSizeCharts(user.id, nextLib);

    if (wizardForBulk && bulkSelectedIds.length > 0) {
      setBulkTargetChart({
        chart: saved.chart,
        name: saved.name,
        chartId: saved.id,
        assignmentType: "bulk-assigned",
      });
      return;
    }

    if (selectedProduct) {
      setRichChart(saved.chart);
      setChartName(saved.name);
      setAssignmentType(saved.scope === "universal" ? "universal" : "product-specific");
      setActiveTab("studio");
      toast.success(`Loaded "${saved.name}" into Size Studio — click Save to assign to ${selectedProduct.product_name}`);
    } else {
      toast.success(`Saved "${saved.name}" to your Saved Library`);
    }
  };

  // Bulk assignment helpers
  const toggleBulkId = (pid: string) => {
    setBulkSelectedIds((prev) =>
      prev.includes(pid) ? prev.filter((x) => x !== pid) : [...prev, pid],
    );
  };

  const selectAllVisible = () => {
    const ids = filteredProducts.map((p) => p.id);
    const allSelected = ids.every((id) => bulkSelectedIds.includes(id));
    setBulkSelectedIds(allSelected ? [] : ids);
  };

  const selectCompatible = (targetType: ClothingProductType) => {
    const compatibleIds = products
      .filter((p) => {
        const currentType = p.ar_customization?.commerce?.richSizeChart?.productType as
          | ClothingProductType
          | undefined;
        if (currentType) return currentType === targetType;
        const nameLower = String(p.product_name || "").toLowerCase();
        if (targetType === "tshirt") return /shirt|tee|top|polo/i.test(nameLower);
        if (targetType === "jeans") return /jean|trouser|pant|chino/i.test(nameLower);
        if (targetType === "hoodie") return /hoodie|sweater|sweatshirt/i.test(nameLower);
        return (p.ar_customization?.ar_meta?.category || p.ar_mode) === "clothing";
      })
      .map((p) => p.id);
    setBulkSelectedIds(compatibleIds);
    toast.info(`Selected ${compatibleIds.length} compatible products`);
  };

  const bulkConflicts = useMemo(() => {
    if (!bulkTargetChart || bulkSelectedIds.length === 0) {
      return { existingCount: 0, incompatibleProducts: [] as string[] };
    }
    let existingCount = 0;
    const incompatibleProducts: string[] = [];
    for (const pid of bulkSelectedIds) {
      const p = products.find((item) => item.id === pid);
      if (!p) continue;
      const st = getProductSizingStatus(p);
      if (st.status !== "not_configured") {
        existingCount += 1;
        if (st.productType && st.productType !== bulkTargetChart.chart.productType) {
          incompatibleProducts.push(p.product_name);
        }
      }
    }
    return { existingCount, incompatibleProducts };
  }, [bulkTargetChart, bulkSelectedIds, products]);

  const executeBulkApply = async () => {
    if (!user || !bulkTargetChart || bulkSelectedIds.length === 0) return;
    setBulkApplying(true);
    setBulkResult(null);
    let ok = 0;
    let failed = 0;
    const smartChart = toSmartSizeChart(bulkTargetChart.chart);

    for (const pid of bulkSelectedIds) {
      const p = products.find((item) => item.id === pid);
      if (!p) {
        failed += 1;
        continue;
      }
      try {
        const prevCust = p.ar_customization || {};
        const { error } = await supabase
          .from("ar_products")
          .update({
            ar_customization: {
              ...prevCust,
              commerce: {
                ...(prevCust.commerce || {}),
                smartSizeEnabled: prevCust.commerce?.smartSizeEnabled !== false,
                sizeGuardEnabled: prevCust.commerce?.sizeGuardEnabled !== false,
                sizeChartId: bulkTargetChart.chartId,
                sizeChartName: bulkTargetChart.name,
                sizeAssignmentType: bulkTargetChart.assignmentType,
                richSizeChart: bulkTargetChart.chart,
                sizeChart: smartChart,
              },
            },
          } as any)
          .eq("id", pid)
          .eq("user_id", user.id);
        if (error) throw error;
        ok += 1;
      } catch {
        failed += 1;
      }
    }

    setBulkApplying(false);
    setBulkResult({ ok, failed });
    setBulkTargetChart(null);
    if (failed === 0) {
      toast.success(`Assigned "${bulkTargetChart.name}" to ${ok} products.`);
    } else {
      toast.warning(`Assigned to ${ok} products; ${failed} failed.`);
    }
    await load();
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

  return (
    <DashboardShell title="Commerce & Sizing">
      {wizardOpen ? (
        <SizeChartWizardModal
          inline
          open={wizardOpen}
          onClose={() => setWizardOpen(false)}
          initialChart={richChart}
          initialSourceMode={wizardMode}
          savedCharts={savedCharts}
          onSaveChart={handleWizardSave}
        />
      ) : (
        <>
      <PageHeader
        title={t("commerce.title", "Commerce & Sizing")}
        description={t("commerce.desc", "Create size charts and assign them to your clothing products.")}
        actions={
          <div className="inline-flex rounded-xl border border-[#E4E4E7] bg-white p-1">
            {(
              [
                { id: "products", label: t("commerce.tab_products", "Products") },
                { id: "studio", label: t("commerce.tab_studio", "Edit Size Chart") },
                { id: "library", label: `${t("commerce.tab_saved", "Saved Size Charts")} (${savedCharts.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#155EEF] text-white"
                    : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
      />

      {/* 4 Simple Size Creation Actions */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => openWizard("paste", bulkSelectedIds.length > 1)}
          className="group rounded-xl border border-[#E4E4E7] bg-white p-4 text-left hover:border-[#155EEF] hover:bg-[#EEF4FF]/40 transition-all"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
            <ClipboardPaste size={18} />
          </div>
          <div className="mt-3 text-[13.5px] font-semibold text-[#09090B]">{t("commerce.paste_title", "Paste Size Chart")}</div>
          <p className="mt-0.5 text-[11.5px] text-[#71717A] m-0">
            {t("commerce.paste_desc", "Paste from Excel, Google Sheets, or supplier messages.")}
          </p>
        </button>

        <button
          type="button"
          onClick={() => openWizard("image", bulkSelectedIds.length > 1)}
          className="group rounded-xl border border-[#E4E4E7] bg-white p-4 text-left hover:border-[#155EEF] hover:bg-[#EEF4FF]/40 transition-all"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
            <ImageIcon size={18} />
          </div>
          <div className="mt-3 text-[13.5px] font-semibold text-[#09090B]">{t("commerce.upload_title", "Upload Size Chart Image")}</div>
          <p className="mt-0.5 text-[11.5px] text-[#71717A] m-0">
            {t("commerce.upload_desc", "Upload a JPG, PNG, or WebP chart image to extract sizes.")}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("library")}
          className="group rounded-xl border border-[#E4E4E7] bg-white p-4 text-left hover:border-[#155EEF] hover:bg-[#EEF4FF]/40 transition-all"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
            <Layers size={18} />
          </div>
          <div className="mt-3 text-[13.5px] font-semibold text-[#09090B]">{t("commerce.saved_title", "Saved Size Charts")}</div>
          <p className="mt-0.5 text-[11.5px] text-[#71717A] m-0">
            {t("commerce.saved_desc", "View, edit, or assign your saved size charts.")}
          </p>
        </button>

        <button
          type="button"
          onClick={() => openWizard("template", bulkSelectedIds.length > 1)}
          className="group rounded-xl border border-[#E4E4E7] bg-white p-4 text-left hover:border-[#155EEF] hover:bg-[#EEF4FF]/40 transition-all"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
            <FileSpreadsheet size={18} />
          </div>
          <div className="mt-3 text-[13.5px] font-semibold text-[#09090B]">{t("commerce.tpl_title", "Ready-Made Templates")}</div>
          <p className="mt-0.5 text-[11.5px] text-[#71717A] m-0">
            {t("commerce.tpl_desc", "Start with T-shirts, Shirts, Hoodies, Jeans, Dresses, and more.")}
          </p>
        </button>
      </div>

      {/* TAB 1: PRODUCT-WISE SIZE MANAGEMENT & BULK ASSIGNMENT */}
      {activeTab === "products" && (
        <div className="space-y-4">
          {/* Bulk Action Bar */}
          {bulkSelectedIds.length > 0 && (
            <div className="rounded-xl border border-[#155EEF]/30 bg-[#EEF4FF] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-[#155EEF] px-2.5 py-1 text-[12px] font-semibold text-white">
                  {bulkSelectedIds.length} selected
                </span>
                <span className="text-[12.5px] font-medium text-[#09090B]">
                  Bulk Size Assignment
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {savedCharts.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const found = savedCharts.find((c) => c.id === e.target.value);
                      if (found) {
                        setBulkTargetChart({
                          chart: found.chart,
                          name: found.name,
                          chartId: found.id,
                          assignmentType: found.scope === "universal" ? "universal" : "bulk-assigned",
                        });
                      }
                      e.target.value = "";
                    }}
                    className="rounded-lg border border-[#DBEAFE] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B]"
                  >
                    <option value="">Assign Saved / Universal Chart…</option>
                    {savedCharts.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name} ({sc.scope === "universal" ? "Universal" : sc.category})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => openWizard("paste", true)}
                  className="rounded-lg border border-[#DBEAFE] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#155EEF] hover:bg-white/90"
                >
                  Paste &amp; Apply
                </button>
                <button
                  type="button"
                  onClick={() => openWizard("image", true)}
                  className="rounded-lg border border-[#DBEAFE] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#155EEF] hover:bg-white/90"
                >
                  Upload &amp; Apply
                </button>
                <button
                  type="button"
                  onClick={() => setBulkSelectedIds([])}
                  className="rounded-lg px-2.5 py-1.5 text-[12px] text-[#52525B] hover:text-[#09090B]"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {bulkResult && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex items-center justify-between text-[12.5px] text-emerald-900">
              <span>
                Bulk assignment finished: <strong>{bulkResult.ok}</strong> succeeded
                {bulkResult.failed > 0 ? `, ${bulkResult.failed} failed` : ""}.
              </span>
              <button type="button" onClick={() => setBulkResult(null)} className="text-emerald-700">
                <X size={14} />
              </button>
            </div>
          )}

          <SectionCard
            title={`Product Catalog (${filteredProducts.length})`}
            description="Assign product-specific, universal, or bulk size charts. Smart Size and Size Guard read directly from each product's assigned chart."
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllVisible}
                  className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#09090B] hover:bg-[#FAFAFA]"
                >
                  {filteredProducts.length > 0 && filteredProducts.every((p) => bulkSelectedIds.includes(p.id))
                    ? "Deselect All"
                    : "Select All"}
                </button>
                <button
                  type="button"
                  onClick={() => selectCompatible("tshirt")}
                  className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#52525B] hover:bg-[#FAFAFA]"
                >
                  Select Compatible Clothing
                </button>
              </div>
            }
          >
            {/* Search & Filter */}
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products by name..."
                  className="w-full rounded-lg border border-[#E4E4E7] pl-8 pr-3 py-1.5 text-[12.5px]"
                />
              </div>
              <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "ready", label: "Configured" },
                    { id: "missing", label: "Needs Sizing" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium ${
                      statusFilter === f.id
                        ? "bg-white text-[#09090B] shadow-xs"
                        : "text-[#71717A]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-[#71717A]">
                No matching products found in your catalog.
              </div>
            ) : (
              <div className="divide-y divide-[#E4E4E7] -mx-5 -mb-5">
                {filteredProducts.map((p) => {
                  const st = getProductSizingStatus(p);
                  const checked = bulkSelectedIds.includes(p.id);
                  const cat = p.ar_customization?.ar_meta?.category || p.ar_mode || "clothing";
                  return (
                    <div
                      key={p.id}
                      className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors ${
                        checked ? "bg-[#EEF4FF]/50" : "hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleBulkId(p.id)}
                          aria-label={`Select ${p.product_name}`}
                          className="text-[#155EEF] shrink-0"
                        >
                          {checked ? <CheckSquare size={17} /> : <Square size={17} className="text-[#A1A1AA]" />}
                        </button>
                        <div className="h-11 w-11 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] overflow-hidden shrink-0">
                          {thumbs[p.id] ? (
                            <img src={thumbs[p.id]} alt={p.product_name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full grid place-items-center text-[#A1A1AA]">
                              <Ruler size={15} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-[#09090B] truncate">
                            {p.product_name}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-[#71717A]">
                            <span className="capitalize">{cat}</span>
                            <span>·</span>
                            <span>{st.chartName ? st.chartName : "No size chart assigned"}</span>
                            {st.assignmentType && (
                              <span className="rounded-full border border-[#E4E4E7] bg-white px-2 py-0.5 text-[10px] font-medium text-[#52525B] capitalize">
                                {st.assignmentType}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                            st.status === "ready"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : st.status === "needs_attention"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-[#F4F4F5] text-[#71717A] border-[#E4E4E7]"
                          }`}
                        >
                          {st.status === "ready" ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                          {st.label}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(p.id);
                            setActiveTab("studio");
                          }}
                          className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#09090B] hover:border-[#155EEF] hover:text-[#155EEF]"
                        >
                          {st.status === "not_configured" ? "Assign Size" : "Edit Size"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {/* TAB 2: SIZE STUDIO (Edit product chart, units, fields, Smart Size preview) */}
      {activeTab === "studio" && (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
          <div className="min-w-0 space-y-4">
            <SectionCard
              title="Size Studio"
              description="Review measurements, manage units, and preview customer Smart Size & Size Guard."
              actions={
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium max-w-[240px]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.product_name}</option>
                  ))}
                </select>
              }
            >
              {!selectedProduct ? (
                <div className="py-8 text-center text-[13px] text-[#71717A]">
                  Select a product to configure its size chart.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                        Chart Name
                      </label>
                      <input
                        value={chartName}
                        onChange={(e) => setChartName(e.target.value)}
                        className="w-full rounded-lg border border-[#E4E4E7] px-3 py-2 text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                        Assignment Type
                      </label>
                      <div className="inline-flex w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
                        {(
                          [
                            { id: "product-specific", label: "Product-specific" },
                            { id: "universal", label: "Universal" },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setAssignmentType(t.id)}
                            className={`flex-1 rounded-md py-1.5 text-[11.5px] font-semibold ${
                              assignmentType === t.id
                                ? "bg-white text-[#155EEF] shadow-xs"
                                : "text-[#71717A]"
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 text-[12.5px]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smartSizeEnabled}
                        onChange={(e) => setSmartSizeEnabled(e.target.checked)}
                      />
                      <span className="font-medium text-[#09090B]">Enable Smart Size</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sizeGuardEnabled}
                        onChange={(e) => setSizeGuardEnabled(e.target.checked)}
                      />
                      <span className="font-medium text-[#09090B]">Enable Size Guard</span>
                    </label>
                  </div>

                  <SizeChartBuilder value={richChart} onChange={setRichChart} />

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E4E4E7]">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveProductChart(true)}
                      className="rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      Save as Universal Chart
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => saveProductChart(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
                    >
                      <Save size={14} /> {saving ? "Saving…" : "Save Product Sizing"}
                    </button>
                  </div>
                </div>
              )}
            </SectionCard>
          </div>

          {/* Live Smart Size & Size Guard Customer Preview */}
          <div className="min-w-0 space-y-4 xl:sticky xl:top-6">
            <SectionCard
              title="Customer Sizing Preview"
              description="Test how Smart Size & Size Guard behave using this chart."
            >
              <div className="space-y-3.5 text-[12.5px]">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-medium text-[#71717A] whitespace-nowrap">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      value={testHeight}
                      onChange={(e) => setTestHeight(e.target.value)}
                      className="mt-1 w-full min-w-0 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px] tabular-nums"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-medium text-[#71717A] whitespace-nowrap">
                      Chest (cm)
                    </label>
                    <input
                      type="number"
                      value={testChest}
                      onChange={(e) => setTestChest(e.target.value)}
                      className="mt-1 w-full min-w-0 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px] tabular-nums"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-medium text-[#71717A] whitespace-nowrap">
                      Waist (cm)
                    </label>
                    <input
                      type="number"
                      value={testWaist}
                      onChange={(e) => setTestWaist(e.target.value)}
                      className="mt-1 w-full min-w-0 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12.5px] tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-medium text-[#71717A]">Preferred Fit</label>
                    <select
                      value={testFit}
                      onChange={(e) => setTestFit(e.target.value as FitPreference)}
                      className="mt-1 w-full min-w-0 rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 bg-white text-[12.5px]"
                    >
                      <option value="slim">Slim</option>
                      <option value="regular">Regular</option>
                      <option value="oversized">Oversized</option>
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-medium text-[#71717A]">Test Size Guard</label>
                    <select
                      value={testSelectedSize}
                      onChange={(e) => setTestSelectedSize(e.target.value)}
                      className="mt-1 w-full min-w-0 rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 bg-white text-[12.5px]"
                    >
                      {richChart.rows.map((r) => (
                        <option key={r.id} value={r.size}>{r.size}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="rounded-xl border border-[#DBEAFE] bg-[#EEF4FF] p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">
                    <Sparkles size={12} /> Smart Size Output
                  </div>
                  <div className="text-[14px] font-bold text-[#09090B]">
                    {testRec?.recommendedSize
                      ? `Recommended: ${testRec.recommendedSize} (${testRec.confidence} confidence)`
                      : "Add measurements to enable recommendation"}
                  </div>
                  <p className="text-[11.5px] text-[#52525B] m-0">
                    {testRec?.explanation ?? "Enter at least one measurement range in the chart to test Smart Size."}
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3.5 space-y-1 ${
                    testGuard.status === "good_fit"
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-amber-200 bg-amber-50"
                  }`}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#09090B]">
                    Size Guard Check ({testSelectedSize})
                  </div>
                  <p className="text-[12px] text-[#09090B] m-0">{testGuard.explanation}</p>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {/* TAB 3: SAVED LIBRARY & UNIVERSAL CHARTS */}
      {activeTab === "library" && (
        <SectionCard
          title="Saved Size Chart Library"
          description="Search, preview, duplicate, and apply reusable or universal size charts across your catalog."
        >
          <div className="mb-4 relative max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
            <input
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              placeholder="Search saved charts..."
              className="w-full rounded-lg border border-[#E4E4E7] pl-8 pr-3 py-1.5 text-[12.5px]"
            />
          </div>

          {filteredLibrary.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#71717A]">
              No saved size charts yet. Use Paste Text, Upload Image, or Ready-Made Templates above to create one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredLibrary.map((sc) => (
                <div
                  key={sc.id}
                  className="rounded-xl border border-[#E4E4E7] bg-white p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[14px] font-semibold text-[#09090B]">{sc.name}</div>
                        <div className="mt-0.5 text-[11.5px] text-[#71717A] capitalize">
                          {CLOTHING_TYPE_SPECS[sc.category]?.label || sc.category} · {sc.chart.rows.length} sizes · {sc.chart.unit}
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold border ${
                          sc.scope === "universal"
                            ? "bg-[#EEF4FF] text-[#155EEF] border-[#DBEAFE]"
                            : "bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]"
                        }`}
                      >
                        {sc.scope === "universal" ? "Universal" : "Saved"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F4F4F5]">
                    {selectedProduct && (
                      <button
                        type="button"
                        onClick={() => {
                          setRichChart(sc.chart);
                          setChartName(sc.name);
                          setAssignmentType(sc.scope === "universal" ? "universal" : "product-specific");
                          setActiveTab("studio");
                          toast.info(`Viewing "${sc.name}" for ${selectedProduct.product_name}`);
                        }}
                        className="rounded-lg bg-[#155EEF] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#1149C7]"
                      >
                        View / Edit
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const targetIds =
                          bulkSelectedIds.length > 0
                            ? bulkSelectedIds
                            : products.map((p) => p.id);
                        setBulkSelectedIds(targetIds);
                        setBulkTargetChart({
                          chart: sc.chart,
                          name: sc.name,
                          chartId: sc.id,
                          assignmentType: sc.scope === "universal" ? "universal" : "bulk-assigned",
                        });
                      }}
                      className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#09090B] hover:bg-[#FAFAFA]"
                    >
                      Assign to Products
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) return;
                        const copy: SavedSizeChart = {
                          ...sc,
                          id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `sc-${Date.now()}`,
                          name: `${sc.name} (Copy)`,
                          updatedAt: new Date().toISOString(),
                        };
                        const next = [copy, ...savedCharts];
                        setSavedCharts(next);
                        saveMerchantSizeCharts(user.id, next);
                        toast.success("Chart duplicated");
                      }}
                      className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] hover:text-[#09090B]"
                      title="Duplicate chart"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) return;
                        const next = savedCharts.filter((item) => item.id !== sc.id);
                        setSavedCharts(next);
                        saveMerchantSizeCharts(user.id, next);
                        toast.success("Chart removed from library");
                      }}
                      className="rounded-lg border border-[#E4E4E7] bg-white p-1.5 text-[#52525B] hover:text-red-600"
                      title="Delete chart"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* Bulk Assignment Preview & Overwrite Confirmation Modal */}
      {bulkTargetChart && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => !bulkApplying && setBulkTargetChart(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">
                Confirm Bulk Size Assignment
              </div>
              <h3 className="text-[17px] font-bold text-[#09090B] mt-1 m-0">
                Assign &ldquo;{bulkTargetChart.name}&rdquo; to {bulkSelectedIds.length} products
              </h3>
            </div>

            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 text-[12.5px] space-y-1">
              <div>
                <strong>Category:</strong>{" "}
                {CLOTHING_TYPE_SPECS[bulkTargetChart.chart.productType]?.label || bulkTargetChart.chart.productType}
              </div>
              <div>
                <strong>Sizes:</strong> {bulkTargetChart.chart.rows.map((r) => r.size).join(", ")} ({bulkTargetChart.chart.unit})
              </div>
            </div>

            {bulkConflicts.existingCount > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[12px] text-amber-950 flex items-start gap-2">
                <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Overwrite warning:</strong> {bulkConflicts.existingCount} of the selected products already have an assigned size chart. Confirming will replace their existing sizing.
                </div>
              </div>
            )}

            {bulkConflicts.incompatibleProducts.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-[12px] text-red-900 flex items-start gap-2">
                <AlertTriangle size={15} className="text-red-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Compatibility warning:</strong> These products currently use a different clothing type:{" "}
                  {bulkConflicts.incompatibleProducts.slice(0, 4).join(", ")}
                  {bulkConflicts.incompatibleProducts.length > 4
                    ? ` (+${bulkConflicts.incompatibleProducts.length - 4} more)`
                    : ""}
                  . Review before confirming.
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={bulkApplying}
                onClick={() => setBulkTargetChart(null)}
                className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-[12.5px] font-medium text-[#52525B]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={bulkApplying}
                onClick={executeBulkApply}
                className="rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
              >
                {bulkApplying ? "Applying…" : `Confirm & Assign to ${bulkSelectedIds.length} Products`}
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </DashboardShell>
  );
}

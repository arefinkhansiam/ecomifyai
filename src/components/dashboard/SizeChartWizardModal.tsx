import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CLOTHING_TYPE_SPECS,
  getActiveFieldsForChart,
  type ClothingProductType,
  type MeasurementType,
  type MeasurementUnit,
  type RichSizeChart,
} from "@/lib/commerce/clothing-sizing";
import {
  STARTER_TEMPLATES,
  createTemplateChart,
  parseSizeChartText,
  type SavedSizeChart,
} from "@/lib/commerce/size-chart-parser";
import { SizeChartBuilder, createEmptyRichChart } from "./SizeChartBuilder";
import {
  ClipboardPaste,
  FileSpreadsheet,
  Image as ImageIcon,
  Layers,
  Monitor,
  Search,
  Smartphone,
  Sparkles,
  AlertTriangle,
  Check,
  X,
} from "lucide-react";

type SourceOption = "paste" | "image" | "existing" | "template";

interface Props {
  open: boolean;
  onClose: () => void;
  inline?: boolean;
  initialChart?: RichSizeChart;
  initialName?: string;
  initialSourceMode?: SourceOption;
  savedCharts: SavedSizeChart[];
  onSaveChart: (saved: SavedSizeChart) => void;
}

export function SizeChartWizardModal({
  open,
  onClose,
  inline = false,
  initialChart,
  initialName = "",
  initialSourceMode = "paste",
  savedCharts,
  onSaveChart,
}: Props) {
  const [step, setStep] = useState<"source" | "edit" | "preview">("source");
  const [sourceMode, setSourceMode] = useState<SourceOption>(initialSourceMode);
  const [chartScope, setChartScope] = useState<"product" | "universal">("universal");
  const [chartName, setChartName] = useState(initialName || "New Clothing Size Chart");
  const [chart, setChart] = useState<RichSizeChart>(
    initialChart ?? createEmptyRichChart("tshirt"),
  );
  const [pastedText, setPastedText] = useState("");
  const [ocrLoading, setOcrLoading] = useState(false);
  const [refImageUrl, setRefImageUrl] = useState<string | null>(null);
  const [needsUnitConfirm, setNeedsUnitConfirm] = useState(false);
  const [needsTypeConfirm, setNeedsTypeConfirm] = useState(false);
  const [uncertainCount, setUncertainCount] = useState(0);
  const [libSearch, setLibSearch] = useState("");
  const [libCat, setLibCat] = useState<"all" | ClothingProductType>("all");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    if (open) {
      setSourceMode(initialSourceMode);
      setStep("source");
    }
  }, [open, initialSourceMode]);

  if (!open) return null;

  const handleParseText = () => {
    const res = parseSizeChartText(pastedText);
    if (res.rows.length === 0) {
      toast.error(res.warnings[0] || "Could not detect table rows.");
      return;
    }
    setChart((prev) => ({
      ...prev,
      unit: res.detectedUnit ?? prev.unit,
      measurementType: res.detectedMeasurementType ?? prev.measurementType,
      rows: res.rows,
      isDraft: false,
    }));
    setNeedsUnitConfirm(!res.unitConfident);
    setNeedsTypeConfirm(!res.measurementTypeConfident);
    setUncertainCount(res.uncertainCells.length);
    setSourceMode("paste");
    setStep("edit");
    toast.success(`Extracted ${res.rows.length} size rows — please review and confirm.`);
  };

  const handleUploadImage = async (file: File | null) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Upload JPG, PNG, or WebP size chart image.");
      return;
    }
    setOcrLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setRefImageUrl(dataUrl);
      try {
        const resp = await fetch("/api/public/parse-size-chart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: dataUrl }),
        });
        const data = await resp.json();
        if (data.fallback || !Array.isArray(data.rows) || data.rows.length === 0) {
          toast.warning(
            data.error || "Could not auto-extract table. Reference image kept for manual entry.",
          );
          setStep("edit");
          return;
        }
        setChart((prev) => ({
          ...prev,
          unit: data.detectedUnit ?? prev.unit,
          measurementType: data.detectedMeasurementType ?? prev.measurementType,
          rows: data.rows,
          isDraft: false,
        }));
        setNeedsUnitConfirm(!data.unitConfident);
        setNeedsTypeConfirm(!data.measurementTypeConfident);
        setUncertainCount(Array.isArray(data.uncertainCells) ? data.uncertainCells.length : 0);
        setSourceMode("image");
        setStep("edit");
        toast.success(`Extracted ${data.rows.length} rows from image. Review highlighted notes.`);
      } catch {
        toast.error("Image extraction failed. Reference image preserved for manual editing.");
        setStep("edit");
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const saved: SavedSizeChart = {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `sc-${Date.now()}`,
      name: chartName.trim() || `${CLOTHING_TYPE_SPECS[chart.productType].label} Chart`,
      category: chart.productType,
      scope: chartScope,
      sourceType: sourceMode === "paste" ? "pasted" : sourceMode === "existing" ? "manual" : sourceMode,
      sourceImageUrl: refImageUrl,
      chart,
      updatedAt: new Date().toISOString(),
    };
    onSaveChart(saved);
    onClose();
  };

  const filteredSaved = savedCharts.filter((c) => {
    if (libCat !== "all" && c.category !== libCat) return false;
    if (libSearch.trim() && !c.name.toLowerCase().includes(libSearch.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const activeFields = getActiveFieldsForChart(chart);

  const content = (
    <div
      className={
        inline
          ? "w-full rounded-2xl border border-[#E4E4E7] bg-white flex flex-col overflow-hidden"
          : "w-full max-w-5xl max-h-[92vh] rounded-2xl border border-[#E4E4E7] bg-white shadow-2xl flex flex-col overflow-hidden"
      }
      onClick={inline ? undefined : (e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#E4E4E7] bg-[#FAFAFA] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {inline && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
            >
              ← Back
            </button>
          )}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#155EEF]">
              Size Chart Wizard
            </div>
            <h3 className="text-[17px] font-bold text-[#09090B] m-0">
              {step === "source"
                ? "1. Choose how to add your size chart"
                : step === "edit"
                  ? "2. Review & edit measurements"
                  : "3. Preview customer-facing size chart"}
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(["source", "edit", "preview"] as const).map((s, idx) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`rounded-lg px-3 py-1.5 text-[12px] font-medium border ${
                step === s
                  ? "border-[#155EEF] bg-[#EEF4FF] text-[#155EEF]"
                  : "border-[#E4E4E7] bg-white text-[#52525B]"
              }`}
            >
              {idx + 1}. {s === "source" ? "Source" : s === "edit" ? "Edit" : "Preview"}
            </button>
          ))}
          {!inline && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close wizard"
              className="w-8 h-8 rounded-lg border border-[#E4E4E7] bg-white grid place-items-center text-[#52525B] hover:bg-[#F4F4F5]"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {step === "source" && (
            <div className="space-y-5">
              {/* 4 Option Cards (Paste Text, Upload Image, Saved Library, Ready-Made Templates) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {(
                  [
                    ["paste", "Paste Text", "Excel, Sheets, supplier text", ClipboardPaste],
                    ["image", "Upload Image", "Screenshot / supplier photo OCR", ImageIcon],
                    ["existing", "Saved Library", "Reuse an existing chart", Layers],
                    ["template", "Ready-Made Templates", `${STARTER_TEMPLATES.length} clothing templates`, FileSpreadsheet],
                  ] as const
                ).map(([id, title, desc, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSourceMode(id)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      sourceMode === id
                        ? "border-[#155EEF] bg-[#EEF4FF]"
                        : "border-[#E4E4E7] bg-white hover:bg-[#FAFAFA]"
                    }`}
                  >
                    <Icon size={18} className="text-[#155EEF] mb-2" />
                    <div className="text-[13px] font-semibold text-[#09090B]">{title}</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">{desc}</div>
                  </button>
                ))}
              </div>

              {/* Paste Size Chart Text */}
              {sourceMode === "paste" && (
                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-4 space-y-3">
                  <label className="block text-[13px] font-semibold text-[#09090B]">
                    Paste your existing size chart here.
                  </label>
                  <textarea
                    rows={7}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder={`Size | Chest | Shoulder | Length | Sleeve\nS | 92 | 42 | 66 | 19\nM | 98 | 44 | 69 | 20\nL | 104 | 46 | 72 | 21`}
                    className="w-full rounded-xl border border-[#E4E4E7] bg-white p-3 text-[12.5px] font-mono text-[#09090B]"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11.5px] text-[#71717A]">
                      Works with Excel, Google Sheets, pipe tables, CSV, or WhatsApp supplier text.
                    </span>
                    <button
                      type="button"
                      onClick={handleParseText}
                      disabled={!pastedText.trim()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7] disabled:opacity-50"
                    >
                      <Sparkles size={13} /> Extract Size Chart
                    </button>
                  </div>
                </div>
              )}

              {/* Upload Size Chart Image */}
              {sourceMode === "image" && (
                <div className="rounded-xl border border-dashed border-[#D4D4D8] bg-[#FAFAFA] p-8 text-center space-y-3">
                  <ImageIcon size={32} className="mx-auto text-[#155EEF]" />
                  <div className="text-[14px] font-semibold text-[#09090B]">
                    Upload supplier size chart screenshot or photo
                  </div>
                  <p className="text-[12px] text-[#71717A] max-w-md mx-auto m-0">
                    Supports JPG, PNG, and WebP. AI extracts labels, columns, and measurements into
                    an editable table while keeping your original image for reference.
                  </p>
                  <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white cursor-pointer hover:bg-[#1149C7]">
                    {ocrLoading ? "Extracting…" : "Choose Size Chart Image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      disabled={ocrLoading}
                      onChange={(e) => handleUploadImage(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              )}

              {/* Saved Size Chart Library */}
              {sourceMode === "existing" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <div className="relative flex-1 min-w-[180px]">
                      <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                      <input
                        value={libSearch}
                        onChange={(e) => setLibSearch(e.target.value)}
                        placeholder="Search saved charts..."
                        className="w-full rounded-lg border border-[#E4E4E7] pl-8 pr-3 py-1.5 text-[12.5px]"
                      />
                    </div>
                    <select
                      value={libCat}
                      onChange={(e) => setLibCat(e.target.value as any)}
                      className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12.5px]"
                    >
                      <option value="all">All categories</option>
                      {Object.values(CLOTHING_TYPE_SPECS).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {filteredSaved.length === 0 ? (
                    <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-6 text-center text-[12.5px] text-[#71717A]">
                      No saved charts in your library yet. Create one manually, paste text, or start
                      from a template.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredSaved.map((sc) => (
                        <div
                          key={sc.id}
                          className="rounded-xl border border-[#E4E4E7] bg-white p-4 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold text-[#09090B] truncate">
                              {sc.name}
                            </div>
                            <div className="text-[11.5px] text-[#71717A]">
                              {CLOTHING_TYPE_SPECS[sc.category]?.label} · {sc.chart.rows.length} sizes ·{" "}
                              {sc.chart.unit}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setChartName(`${sc.name} (Copy)`);
                              setChart(sc.chart);
                              setStep("edit");
                            }}
                            className="rounded-lg bg-[#155EEF] px-3 py-1.5 text-[12px] font-semibold text-white shrink-0"
                          >
                            Select &amp; Edit
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Starter Templates */}
              {sourceMode === "template" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {STARTER_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setChartName(`${tpl.label} Size Chart`);
                        setChart(createTemplateChart(tpl.category, tpl.fitProfile ?? "regular"));
                        setStep("edit");
                      }}
                      className="rounded-xl border border-[#E4E4E7] bg-white p-3.5 text-left hover:border-[#155EEF] hover:bg-[#EEF4FF]/40 transition"
                    >
                      <div className="text-[13px] font-semibold text-[#09090B]">{tpl.label}</div>
                      <div className="text-[11px] text-[#71717A] mt-0.5">{tpl.description}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === "edit" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="flex-1 min-w-[220px]">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                    Size Chart Name
                  </label>
                  <input
                    value={chartName}
                    onChange={(e) => setChartName(e.target.value)}
                    placeholder="e.g. Men's Oversized T-Shirt Chart"
                    className="w-full max-w-md rounded-lg border border-[#E4E4E7] px-3 py-2 text-[13px] font-medium text-[#09090B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
                    Chart Scope
                  </label>
                  <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
                    <button
                      type="button"
                      onClick={() => setChartScope("universal")}
                      className={`rounded-md px-3 py-1.5 text-[11.5px] font-semibold ${
                        chartScope === "universal" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#71717A]"
                      }`}
                    >
                      Universal Reusable
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartScope("product")}
                      className={`rounded-md px-3 py-1.5 text-[11.5px] font-semibold ${
                        chartScope === "product" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#71717A]"
                      }`}
                    >
                      Product-Specific
                    </button>
                  </div>
                </div>
              </div>

              {(needsUnitConfirm || needsTypeConfirm || uncertainCount > 0) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[12px] text-amber-950 space-y-2">
                  <div className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-amber-600" />
                    Please confirm extracted details before saving
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {needsUnitConfirm && (
                      <div className="flex items-center gap-2">
                        <span>Unit:</span>
                        {(["cm", "in"] as MeasurementUnit[]).map((u) => (
                          <button
                            key={u}
                            type="button"
                            onClick={() => {
                              setChart({ ...chart, unit: u });
                              setNeedsUnitConfirm(false);
                            }}
                            className={`px-2.5 py-1 rounded border text-xs font-semibold uppercase ${
                              chart.unit === u
                                ? "border-[#155EEF] bg-[#155EEF] text-white"
                                : "border-amber-300 bg-white"
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                    )}
                    {needsTypeConfirm && (
                      <div className="flex items-center gap-2">
                        <span>Measurement type:</span>
                        {(["garment", "body"] as MeasurementType[]).map((mt) => (
                          <button
                            key={mt}
                            type="button"
                            onClick={() => {
                              setChart({ ...chart, measurementType: mt });
                              setNeedsTypeConfirm(false);
                            }}
                            className={`px-2.5 py-1 rounded border text-xs font-semibold capitalize ${
                              chart.measurementType === mt
                                ? "border-[#155EEF] bg-[#155EEF] text-white"
                                : "border-amber-300 bg-white"
                            }`}
                          >
                            {mt}
                          </button>
                        ))}
                      </div>
                    )}
                    {uncertainCount > 0 && (
                      <span>
                        {uncertainCount} range/uncertain cell(s) need your review.
                      </span>
                    )}
                  </div>
                </div>
              )}

              {refImageUrl && (
                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                  <div className="text-[11px] font-semibold text-[#71717A] mb-2">
                    Original Uploaded Size Chart Reference
                  </div>
                  <img
                    src={refImageUrl}
                    alt="Uploaded size chart reference"
                    className="max-h-44 rounded-lg border border-[#E4E4E7] object-contain"
                  />
                </div>
              )}

              <SizeChartBuilder value={chart} onChange={setChart} showFitConfig />
            </div>
          )}

          {step === "preview" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-[13px] text-[#52525B]">
                  Customer-facing preview for <strong className="text-[#09090B]">{chartName}</strong>
                </div>
                <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium ${
                      previewDevice === "desktop" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#52525B]"
                    }`}
                  >
                    <Monitor size={13} /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium ${
                      previewDevice === "mobile" ? "bg-white text-[#155EEF] shadow-xs" : "text-[#52525B]"
                    }`}
                  >
                    <Smartphone size={13} /> Mobile
                  </button>
                </div>
              </div>

              <div
                className={`mx-auto rounded-2xl border border-[#E4E4E7] bg-white p-5 shadow-xs ${
                  previewDevice === "mobile" ? "max-w-[360px]" : "w-full"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="text-[15px] font-bold text-[#09090B]">{chartName}</div>
                    <div className="text-[11.5px] text-[#71717A] capitalize">
                      {chart.measurementType} measurements ({chart.unit}) · {chart.fit.fitProfile} fit
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("edit")}
                    className="text-[11.5px] font-medium text-[#155EEF] hover:underline"
                  >
                    Edit chart
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-[#E4E4E7]">
                  <table className="w-full text-left text-[12px]">
                    <thead className="bg-[#FAFAFA] border-b border-[#E4E4E7] text-[#52525B]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Size</th>
                        {activeFields.map((f) => (
                          <th key={f.key} className="px-3 py-2 font-semibold">
                            {f.label} ({chart.unit})
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7]">
                      {chart.rows.map((r) => (
                        <tr key={r.id} className={!r.available ? "opacity-45" : ""}>
                          <td className="px-3 py-2 font-semibold text-[#09090B]">
                            {r.size} {!r.available && "(Out of stock)"}
                          </td>
                          {activeFields.map((f) => (
                            <td key={f.key} className="px-3 py-2 text-[#52525B]">
                              {r.values[f.key] ?? "—"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 text-[11px] text-[#71717A]">
                  {activeFields.map((f) => `${f.label}: ${f.instruction}`).join(" · ")}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E4E4E7] bg-[#FAFAFA] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-[12.5px] font-medium text-[#52525B]"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2">
            {step === "edit" && (
              <button
                type="button"
                onClick={() => setStep("preview")}
                className="rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-[12.5px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
              >
                Preview Customer View →
              </button>
            )}
            {step !== "source" && (
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#155EEF] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#1149C7]"
              >
                <Check size={14} /> Save &amp; Apply Chart
              </button>
            )}
          </div>
        </div>
      </div>
  );

  if (inline) return content;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {content}
    </div>
  );
}

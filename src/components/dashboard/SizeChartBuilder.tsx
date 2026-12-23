import { useState } from "react";
import {
  CLOTHING_TYPE_SPECS,
  convertRichSizeChartUnit,
  getActiveFieldsForChart,
  validateSizeChart,
  type ClothingProductType,
  type FitProfile,
  type MeasurementFieldSpec,
  type MeasurementType,
  type MeasurementUnit,
  type RichSizeChart,
  type RichSizeRow,
  type StretchLevel,
} from "@/lib/commerce/clothing-sizing";
import type { SizingSystem } from "@/lib/commerce/smart-size";
import {
  Plus,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  Info,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

interface Props {
  value: RichSizeChart;
  onChange: (next: RichSizeChart) => void;
  showFitConfig?: boolean;
}

export function createEmptyRichChart(productType: ClothingProductType = "tshirt"): RichSizeChart {
  return {
    productType,
    measurementType: "garment",
    unit: "cm",
    sizingSystem: "XS-XXL",
    rows: [
      { id: crypto.randomUUID(), size: "S", available: true, values: {} },
      { id: crypto.randomUUID(), size: "M", available: true, values: {} },
      { id: crypto.randomUUID(), size: "L", available: true, values: {} },
      { id: crypto.randomUUID(), size: "XL", available: true, values: {} },
    ],
    fit: {
      fitProfile: "regular",
      stretchLevel: "low",
    },
    isDraft: true,
  };
}

export function SizeChartBuilder({ value, onChange, showFitConfig = true }: Props) {
  const [pendingTypeChange, setPendingTypeChange] = useState<ClothingProductType | null>(null);
  const [customLabel, setCustomLabel] = useState("");
  const [customInstr, setCustomInstr] = useState("");

  const fields = getActiveFieldsForChart(value);
  const validation = validateSizeChart(value);

  const hasAnyValues = value.rows.some((r) =>
    Object.values(r.values).some((v) => typeof v === "number" && v > 0),
  );

  const handleProductTypeChange = (nextType: ClothingProductType) => {
    if (nextType === value.productType) return;
    if (hasAnyValues) {
      setPendingTypeChange(nextType);
      return;
    }
    onChange({ ...value, productType: nextType });
  };

  const confirmTypeChange = (clearIncompatible: boolean) => {
    if (!pendingTypeChange) return;
    const nextFields = new Set(
      (CLOTHING_TYPE_SPECS[pendingTypeChange]?.fields ?? []).map((f) => f.key),
    );
    const nextRows = clearIncompatible
      ? value.rows.map((r) => {
          const filtered: Record<string, number | null> = {};
          for (const [k, v] of Object.entries(r.values)) {
            if (nextFields.has(k)) filtered[k] = v;
          }
          return { ...r, values: filtered };
        })
      : value.rows;
    onChange({ ...value, productType: pendingTypeChange, rows: nextRows });
    setPendingTypeChange(null);
  };

  const addRow = () => {
    onChange({
      ...value,
      rows: [
        ...value.rows,
        { id: crypto.randomUUID(), size: "", available: true, values: {} },
      ],
    });
  };

  const duplicateRow = (idx: number) => {
    const src = value.rows[idx];
    const copy: RichSizeRow = {
      id: crypto.randomUUID(),
      size: `${src.size} (copy)`,
      available: src.available,
      sku: src.sku,
      values: { ...src.values },
    };
    const next = [...value.rows];
    next.splice(idx + 1, 0, copy);
    onChange({ ...value, rows: next });
  };

  const moveRow = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= value.rows.length) return;
    const next = [...value.rows];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange({ ...value, rows: next });
  };

  const removeRow = (idx: number) => {
    onChange({ ...value, rows: value.rows.filter((_, i) => i !== idx) });
  };

  const updateRowField = (idx: number, key: string, raw: string) => {
    const parsed = raw.trim() === "" ? null : Number(raw);
    const next = value.rows.map((r, i) =>
      i === idx
        ? { ...r, values: { ...r.values, [key]: parsed !== null && Number.isFinite(parsed) ? parsed : null } }
        : r,
    );
    onChange({ ...value, rows: next });
  };

  const addCustomField = () => {
    const lbl = customLabel.trim();
    if (!lbl) return;
    const key = lbl.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const existing = value.customFields ?? CLOTHING_TYPE_SPECS.custom.fields;
    if (existing.some((f) => f.key === key)) return;
    const newField: MeasurementFieldSpec = {
      key,
      label: lbl,
      required: false,
      instruction: customInstr.trim() || `Measure ${lbl.toLowerCase()}.`,
    };
    onChange({ ...value, customFields: [...existing, newField] });
    setCustomLabel("");
    setCustomInstr("");
  };

  return (
    <div className="space-y-5">
      {/* Warning modal/banner when changing product type with existing data */}
      {pendingTypeChange && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-[12.5px] text-amber-950">
          <div className="font-semibold flex items-center gap-2">
            <AlertTriangle size={15} className="text-amber-600" />
            Switch product type to {CLOTHING_TYPE_SPECS[pendingTypeChange].label}?
          </div>
          <p className="mt-1 text-amber-900 m-0">
            Changing product type will show different measurement columns. Remove incompatible
            measurement values or keep them?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => confirmTypeChange(true)}
              className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
            >
              Switch &amp; clean incompatible fields
            </button>
            <button
              type="button"
              onClick={() => confirmTypeChange(false)}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900"
            >
              Switch &amp; keep values
            </button>
            <button
              type="button"
              onClick={() => setPendingTypeChange(null)}
              className="rounded-lg px-3 py-1.5 text-xs text-amber-800 hover:underline"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Top Controls: Product Type, Garment vs Body, Unit, Sizing System */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
            Clothing Type
          </label>
          <select
            value={value.productType}
            onChange={(e) => handleProductTypeChange(e.target.value as ClothingProductType)}
            className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12.5px] text-[#09090B]"
          >
            {Object.values(CLOTHING_TYPE_SPECS).map((spec) => (
              <option key={spec.id} value={spec.id}>
                {spec.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
            Measurement Type
          </label>
          <div className="grid grid-cols-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
            {(
              [
                ["garment", "Garment"],
                ["body", "Body Range"],
              ] as Array<[MeasurementType, string]>
            ).map(([mType, lbl]) => (
              <button
                key={mType}
                type="button"
                onClick={() => onChange({ ...value, measurementType: mType })}
                className={`rounded-md py-1.5 text-[12px] font-medium transition ${
                  value.measurementType === mType
                    ? "bg-white text-[#155EEF] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
            Unit
          </label>
          <div className="grid grid-cols-2 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5">
            {(["cm", "in"] as MeasurementUnit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onChange(convertRichSizeChartUnit(value, u))}
                className={`rounded-md py-1.5 text-[12px] font-medium uppercase transition ${
                  value.unit === u ? "bg-white text-[#155EEF] shadow-xs" : "text-[#52525B]"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#71717A] mb-1">
            Sizing System
          </label>
          <select
            value={value.sizingSystem}
            onChange={(e) => onChange({ ...value, sizingSystem: e.target.value as SizingSystem })}
            className="w-full rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-[12.5px] text-[#09090B]"
          >
            <option value="XS-XXL">XS – XXL</option>
            <option value="numeric">Numeric / Custom</option>
            <option value="EU">EU</option>
            <option value="US">US</option>
            <option value="UK">UK</option>
          </select>
        </div>
      </div>

      {/* Explanation of Garment vs Body Measurements */}
      <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 text-[12px] text-[#52525B] flex items-start gap-2">
        <Info size={14} className="text-[#155EEF] shrink-0 mt-0.5" />
        <span>
          {value.measurementType === "garment" ? (
            <>
              <strong className="text-[#09090B]">Garment Measurements:</strong> Enter the actual
              measurements of the clothing item ({value.unit}). Smart Size automatically accounts for
              fit ease when matching customer body measurements.
            </>
          ) : (
            <>
              <strong className="text-[#09090B]">Body Measurement Ranges:</strong> Enter the
              recommended customer body measurements ({value.unit}) for each size.
            </>
          )}
        </span>
      </div>

      {/* Custom Clothing Field Adder */}
      {value.productType === "custom" && (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-3.5 flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[160px]">
            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
              Custom measurement name
            </label>
            <input
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="e.g. Neck circumference"
              className="w-full rounded-lg border border-[#E4E4E7] px-3 py-1.5 text-[12.5px]"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[11px] font-medium text-[#52525B] mb-1">
              How to measure
            </label>
            <input
              value={customInstr}
              onChange={(e) => setCustomInstr(e.target.value)}
              placeholder="Measure around the base of the collar"
              className="w-full rounded-lg border border-[#E4E4E7] px-3 py-1.5 text-[12.5px]"
            />
          </div>
          <button
            type="button"
            onClick={addCustomField}
            className="rounded-lg bg-[#155EEF] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1149C7]"
          >
            + Add Field
          </button>
        </div>
      )}

      {/* Interactive Size Table */}
      <div className="rounded-xl border border-[#E4E4E7] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B]">
              <tr>
                <th className="px-3 py-2.5 font-semibold min-w-[88px]">Size</th>
                {fields.map((f) => (
                  <th key={f.key} className="px-2.5 py-2.5 font-semibold min-w-[100px]">
                    <div className="flex items-center gap-1" title={f.instruction}>
                      <span>
                        {f.label} ({value.unit})
                      </span>
                      {f.required && <span className="text-red-500">*</span>}
                    </div>
                  </th>
                ))}
                <th className="px-2.5 py-2.5 font-semibold min-w-[90px]">SKU (opt)</th>
                <th className="px-2.5 py-2.5 font-semibold">Available</th>
                <th className="px-3 py-2.5 font-semibold text-right">Row</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {value.rows.map((row, idx) => (
                <tr key={row.id} className={!row.available ? "bg-[#FAFAFA] opacity-60" : ""}>
                  <td className="px-3 py-2">
                    <input
                      value={row.size}
                      onChange={(e) => {
                        const next = value.rows.map((r, i) =>
                          i === idx ? { ...r, size: e.target.value } : r,
                        );
                        onChange({ ...value, rows: next });
                      }}
                      placeholder="M"
                      className="w-20 rounded-md border border-[#E4E4E7] px-2 py-1 font-semibold text-[#09090B]"
                    />
                  </td>
                  {fields.map((f) => (
                    <td key={f.key} className="px-2.5 py-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        value={row.values[f.key] ?? ""}
                        onChange={(e) => updateRowField(idx, f.key, e.target.value)}
                        placeholder="—"
                        className="w-20 rounded-md border border-[#E4E4E7] px-2 py-1 text-[#09090B]"
                      />
                    </td>
                  ))}
                  <td className="px-2.5 py-2">
                    <input
                      value={row.sku ?? ""}
                      onChange={(e) => {
                        const next = value.rows.map((r, i) =>
                          i === idx ? { ...r, sku: e.target.value } : r,
                        );
                        onChange({ ...value, rows: next });
                      }}
                      placeholder="SKU-M"
                      className="w-20 rounded-md border border-[#E4E4E7] px-2 py-1 text-[#52525B]"
                    />
                  </td>
                  <td className="px-2.5 py-2">
                    <input
                      type="checkbox"
                      checked={row.available}
                      onChange={(e) => {
                        const next = value.rows.map((r, i) =>
                          i === idx ? { ...r, available: e.target.checked } : r,
                        );
                        onChange({ ...value, rows: next });
                      }}
                      aria-label={`Size ${row.size} available`}
                      className="accent-[#155EEF]"
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveRow(idx, -1)}
                        disabled={idx === 0}
                        title="Move up"
                        className="p-1 rounded hover:bg-[#F4F4F5] disabled:opacity-30"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRow(idx, 1)}
                        disabled={idx === value.rows.length - 1}
                        title="Move down"
                        className="p-1 rounded hover:bg-[#F4F4F5] disabled:opacity-30"
                      >
                        <ArrowDown size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateRow(idx)}
                        title="Duplicate size"
                        className="p-1 rounded hover:bg-[#F4F4F5]"
                      >
                        <Copy size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        title="Remove size"
                        className="p-1 rounded text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-medium text-[#09090B] hover:bg-[#F4F4F5]"
          >
            <Plus size={13} /> Add Size Row
          </button>

          <div className="flex items-center gap-3 text-[11.5px]">
            <label className="inline-flex items-center gap-1.5 text-[#52525B] cursor-pointer">
              <input
                type="checkbox"
                checked={!!value.isDraft}
                onChange={(e) => onChange({ ...value, isDraft: e.target.checked })}
                className="accent-[#155EEF]"
              />
              Save as draft chart
            </label>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                validation.status === "ready"
                  ? "text-emerald-700"
                  : validation.status === "needs_attention"
                    ? "text-red-600"
                    : "text-amber-700"
              }`}
            >
              {validation.status === "ready" ? (
                <CheckCircle2 size={13} />
              ) : (
                <AlertTriangle size={13} />
              )}
              {validation.status === "ready"
                ? "Smart Size Ready"
                : validation.status === "needs_attention"
                  ? "Needs Attention"
                  : validation.status === "not_configured"
                    ? "Not Configured"
                    : "Incomplete / Draft"}
            </span>
          </div>
        </div>
      </div>

      {/* Measurement Instructions Guide (collapsible to keep Size Studio clean) */}
      <details className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 group">
        <summary className="cursor-pointer list-none flex items-center justify-between text-[11.5px] font-semibold uppercase tracking-wider text-[#71717A]">
          <span>How to measure ({CLOTHING_TYPE_SPECS[value.productType].label})</span>
          <span className="text-[11px] font-medium normal-case text-[#155EEF] group-open:hidden">
            Show guide
          </span>
          <span className="text-[11px] font-medium normal-case text-[#71717A] hidden group-open:inline">
            Hide guide
          </span>
        </summary>
        <div className="mt-2.5 pt-2.5 border-t border-[#E4E4E7] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px] text-[#52525B]">
          {fields.map((f) => (
            <div key={f.key}>
              <strong className="text-[#09090B]">{f.label}:</strong> {f.instruction}
            </div>
          ))}
        </div>
      </details>

      {/* Fit Configuration */}
      {showFitConfig && (
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 space-y-3">
          <div className="text-[12.5px] font-semibold text-[#09090B]">Fit &amp; Fabric Configuration</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">Fit Profile</label>
              <select
                value={value.fit.fitProfile}
                onChange={(e) =>
                  onChange({ ...value, fit: { ...value.fit, fitProfile: e.target.value as FitProfile } })
                }
                className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12px]"
              >
                <option value="slim">Slim Fit</option>
                <option value="regular">Regular Fit</option>
                <option value="relaxed">Relaxed Fit</option>
                <option value="oversized">Oversized Fit</option>
                <option value="compression">Compression Fit</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">Stretch Level</label>
              <select
                value={value.fit.stretchLevel}
                onChange={(e) =>
                  onChange({
                    ...value,
                    fit: { ...value.fit, stretchLevel: e.target.value as StretchLevel },
                  })
                }
                className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-[12px]"
              >
                <option value="none">None</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">Fabric Type</label>
              <input
                value={value.fit.fabricType ?? ""}
                onChange={(e) =>
                  onChange({ ...value, fit: { ...value.fit, fabricType: e.target.value } })
                }
                placeholder="e.g. Linen, Cotton Twill"
                className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                Fabric Composition
              </label>
              <input
                value={value.fit.fabricComposition ?? ""}
                onChange={(e) =>
                  onChange({ ...value, fit: { ...value.fit, fabricComposition: e.target.value } })
                }
                placeholder="e.g. 100% Organic Cotton"
                className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                Model Height (cm, opt)
              </label>
              <input
                type="number"
                value={value.fit.modelHeightCm ?? ""}
                onChange={(e) =>
                  onChange({
                    ...value,
                    fit: {
                      ...value.fit,
                      modelHeightCm: e.target.value ? Number(e.target.value) : null,
                    },
                  })
                }
                placeholder="178"
                className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">
                Model Worn Size (opt)
              </label>
              <input
                value={value.fit.modelWornSize ?? ""}
                onChange={(e) =>
                  onChange({ ...value, fit: { ...value.fit, modelWornSize: e.target.value } })
                }
                placeholder="M"
                className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12px]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#52525B] mb-1">Fit Notes</label>
              <input
                value={value.fit.fitNotes ?? ""}
                onChange={(e) =>
                  onChange({ ...value, fit: { ...value.fit, fitNotes: e.target.value } })
                }
                placeholder="Runs slightly relaxed through shoulders"
                className="w-full rounded-lg border border-[#E4E4E7] px-2.5 py-1.5 text-[12px]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Validation summary */}
      {(validation.errors.length > 0 || validation.warnings.length > 0) && (
        <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-[11.5px] space-y-1">
          {validation.errors.map((err, i) => (
            <div key={`e-${i}`} className="text-red-600">
              • {err}
            </div>
          ))}
          {validation.warnings.map((w, i) => (
            <div key={`w-${i}`} className="text-amber-700">
              • {w}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

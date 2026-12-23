import type { ProductSizeChart, SizeChartRow, SizingSystem } from "./smart-size";

export type ClothingProductType =
  | "tshirt"
  | "hoodie"
  | "jeans"
  | "shorts"
  | "skirt"
  | "dress"
  | "jumpsuit"
  | "jacket"
  | "custom";

export type MeasurementType = "garment" | "body";
export type MeasurementUnit = "cm" | "in";
export type FitProfile = "slim" | "regular" | "relaxed" | "oversized" | "compression";
export type StretchLevel = "none" | "low" | "medium" | "high";

export interface MeasurementFieldSpec {
  key: string;
  label: string;
  required: boolean;
  instruction: string;
}

export interface ClothingTypeSpec {
  id: ClothingProductType;
  label: string;
  examples: string;
  fields: MeasurementFieldSpec[];
}

export const CLOTHING_TYPE_SPECS: Record<ClothingProductType, ClothingTypeSpec> = {
  tshirt: {
    id: "tshirt",
    label: "T-Shirt / Shirt / Polo / Blouse",
    examples: "T-shirt, Shirt, Polo, Blouse",
    fields: [
      { key: "chest", label: "Chest / Bust", required: true, instruction: "Measure around the fullest part of the chest." },
      { key: "shoulder", label: "Shoulder width", required: true, instruction: "Measure from one shoulder seam/point to the other." },
      { key: "bodyLength", label: "Body length", required: true, instruction: "Measure from the highest shoulder point to the bottom hem." },
      { key: "sleeveLength", label: "Sleeve length", required: true, instruction: "Measure from the shoulder seam to the sleeve end." },
      { key: "sleeveOpening", label: "Sleeve opening", required: false, instruction: "Measure flat across the cuff or sleeve hem." },
      { key: "waist", label: "Waist", required: false, instruction: "Measure around the natural waistline." },
    ],
  },
  hoodie: {
    id: "hoodie",
    label: "Hoodie / Sweater / Sweatshirt",
    examples: "Hoodie, Sweater, Sweatshirt",
    fields: [
      { key: "chest", label: "Chest", required: true, instruction: "Measure around the fullest part of the chest." },
      { key: "shoulder", label: "Shoulder width", required: true, instruction: "Measure from one shoulder point to the other." },
      { key: "bodyLength", label: "Body length", required: true, instruction: "Measure from the highest shoulder point to the bottom hem." },
      { key: "sleeveLength", label: "Sleeve length", required: true, instruction: "Measure from the shoulder seam to the cuff end." },
      { key: "sleeveOpening", label: "Sleeve opening", required: false, instruction: "Measure across the ribbed cuff opening." },
      { key: "hem", label: "Hem circumference", required: false, instruction: "Measure around the bottom ribbing/hem." },
    ],
  },
  jeans: {
    id: "jeans",
    label: "Jeans / Trousers / Chinos / Joggers",
    examples: "Jeans, Trousers, Chinos, Joggers",
    fields: [
      { key: "waist", label: "Waist", required: true, instruction: "Measure around the natural waistline or waistband." },
      { key: "hip", label: "Hip", required: true, instruction: "Measure around the fullest part of the hips." },
      { key: "inseam", label: "Inseam length", required: true, instruction: "Measure from the crotch seam to the bottom of the leg." },
      { key: "outseam", label: "Outseam length", required: false, instruction: "Measure from the top of the waistband to the bottom hem." },
      { key: "frontRise", label: "Front rise", required: false, instruction: "Measure from the crotch seam up to the front waistband." },
      { key: "thigh", label: "Thigh", required: false, instruction: "Measure around the upper thigh 2.5 cm below crotch." },
      { key: "legOpening", label: "Leg opening", required: false, instruction: "Measure across the bottom ankle opening." },
    ],
  },
  shorts: {
    id: "shorts",
    label: "Shorts",
    examples: "Casual shorts, Denim shorts, Athletic shorts",
    fields: [
      { key: "waist", label: "Waist", required: true, instruction: "Measure around the natural waistline." },
      { key: "hip", label: "Hip", required: true, instruction: "Measure around the fullest part of the hips." },
      { key: "inseam", label: "Inseam length", required: true, instruction: "Measure from the crotch seam to the short hem." },
      { key: "outseam", label: "Outseam length", required: false, instruction: "Measure from the top waistband to the bottom hem." },
      { key: "frontRise", label: "Front rise", required: false, instruction: "Measure from the crotch seam up to the front waistband." },
      { key: "thigh", label: "Thigh", required: false, instruction: "Measure around the thigh opening." },
    ],
  },
  skirt: {
    id: "skirt",
    label: "Skirt / Leggings",
    examples: "Skirt, Leggings",
    fields: [
      { key: "waist", label: "Waist", required: true, instruction: "Measure around the natural waistline." },
      { key: "hip", label: "Hip", required: true, instruction: "Measure around the fullest part of the hips." },
      { key: "length", label: "Length", required: true, instruction: "Measure from the waistband down to the hem." },
      { key: "hem", label: "Hem circumference", required: false, instruction: "Measure around the bottom hem where applicable." },
    ],
  },
  dress: {
    id: "dress",
    label: "Dresses",
    examples: "Midi dress, Maxi dress, Wrap dress",
    fields: [
      { key: "bust", label: "Bust", required: true, instruction: "Measure around the fullest part of the bust." },
      { key: "waist", label: "Waist", required: true, instruction: "Measure around the narrowest part of the waist." },
      { key: "hip", label: "Hip", required: true, instruction: "Measure around the fullest part of the hips." },
      { key: "shoulder", label: "Shoulder width", required: false, instruction: "Measure from one shoulder point to the other." },
      { key: "dressLength", label: "Dress length", required: true, instruction: "Measure from the highest shoulder point to the hem." },
      { key: "sleeveLength", label: "Sleeve length", required: false, instruction: "Measure from the shoulder seam to the sleeve end." },
    ],
  },
  jumpsuit: {
    id: "jumpsuit",
    label: "Jumpsuit / Romper",
    examples: "Jumpsuit, Romper, Playsuit",
    fields: [
      { key: "bust", label: "Bust", required: true, instruction: "Measure around the fullest part of the bust." },
      { key: "waist", label: "Waist", required: true, instruction: "Measure around the natural waistline." },
      { key: "hip", label: "Hip", required: true, instruction: "Measure around the fullest part of the hips." },
      { key: "shoulder", label: "Shoulder width", required: false, instruction: "Measure from one shoulder point to the other." },
      { key: "inseam", label: "Inseam length", required: true, instruction: "Measure from the crotch seam to the bottom of the leg." },
      { key: "totalLength", label: "Total garment length", required: true, instruction: "Measure from the highest shoulder point to the bottom hem." },
      { key: "sleeveLength", label: "Sleeve length", required: false, instruction: "Measure from the shoulder seam to the sleeve end." },
    ],
  },
  jacket: {
    id: "jacket",
    label: "Jacket / Coat / Blazer / Cardigan",
    examples: "Jacket, Coat, Blazer, Cardigan",
    fields: [
      { key: "chest", label: "Chest", required: true, instruction: "Measure around the fullest part of the chest." },
      { key: "shoulder", label: "Shoulder width", required: true, instruction: "Measure from one shoulder point to the other." },
      { key: "bodyLength", label: "Body length", required: true, instruction: "Measure from the highest shoulder point to the bottom hem." },
      { key: "sleeveLength", label: "Sleeve length", required: true, instruction: "Measure from the shoulder seam to the sleeve end." },
      { key: "waist", label: "Waist", required: false, instruction: "Measure around the waist where fitted." },
      { key: "hem", label: "Hem circumference", required: false, instruction: "Measure around the bottom hem." },
    ],
  },
  custom: {
    id: "custom",
    label: "Custom Clothing",
    examples: "Custom garment & custom measurement fields",
    fields: [
      { key: "chest", label: "Chest / Width", required: false, instruction: "Measure across or around the main upper body." },
      { key: "length", label: "Garment length", required: false, instruction: "Measure from top edge to bottom hem." },
    ],
  },
};

export interface RichSizeRow {
  id: string;
  size: string;
  available: boolean;
  sku?: string;
  values: Record<string, number | null>;
}

export interface FitConfiguration {
  fitProfile: FitProfile;
  stretchLevel: StretchLevel;
  fabricType?: string;
  fabricComposition?: string;
  fitNotes?: string;
  modelHeightCm?: number | null;
  modelWornSize?: string;
}

export interface RichSizeChart {
  productType: ClothingProductType;
  measurementType: MeasurementType;
  unit: MeasurementUnit;
  sizingSystem: SizingSystem;
  customFields?: MeasurementFieldSpec[];
  rows: RichSizeRow[];
  fit: FitConfiguration;
  isDraft?: boolean;
}

export interface SizeValidationReport {
  status: "not_configured" | "incomplete" | "ready" | "needs_attention";
  errors: string[];
  warnings: string[];
  completeRows: number;
}

export function convertMeasurement(value: number, from: MeasurementUnit, to: MeasurementUnit): number {
  if (!Number.isFinite(value) || from === to) return Math.round(value * 10) / 10;
  const converted = from === "in" ? value * 2.54 : value / 2.54;
  return Math.round(converted * 10) / 10;
}

export function convertRichSizeChartUnit(chart: RichSizeChart, nextUnit: MeasurementUnit): RichSizeChart {
  if (chart.unit === nextUnit) return chart;
  return {
    ...chart,
    unit: nextUnit,
    rows: chart.rows.map((r) => {
      const nextVals: Record<string, number | null> = {};
      for (const [k, v] of Object.entries(r.values)) {
        nextVals[k] = typeof v === "number" ? convertMeasurement(v, chart.unit, nextUnit) : null;
      }
      return { ...r, values: nextVals };
    }),
  };
}

export function getActiveFieldsForChart(chart: Pick<RichSizeChart, "productType" | "customFields">): MeasurementFieldSpec[] {
  const base = CLOTHING_TYPE_SPECS[chart.productType]?.fields ?? CLOTHING_TYPE_SPECS.tshirt.fields;
  if (chart.productType === "custom" && chart.customFields && chart.customFields.length > 0) {
    return chart.customFields;
  }
  return base;
}

export function validateSizeChart(chart: RichSizeChart): SizeValidationReport {
  if (!chart.rows || chart.rows.length === 0) {
    return {
      status: "not_configured",
      errors: ["Add at least one size row to configure sizing."],
      warnings: [],
      completeRows: 0,
    };
  }

  const fields = getActiveFieldsForChart(chart);
  const requiredFields = fields.filter((f) => f.required);
  const errors: string[] = [];
  const warnings: string[] = [];
  const seenSizes = new Set<string>();
  let completeRows = 0;

  for (const row of chart.rows) {
    const label = row.size.trim().toUpperCase();
    if (!label) {
      errors.push("A size row is missing its size label.");
      continue;
    }
    if (seenSizes.has(label)) {
      errors.push(`Duplicate size label "${row.size.trim()}".`);
    }
    seenSizes.add(label);

    for (const [k, v] of Object.entries(row.values)) {
      if (v !== null && v !== undefined && (!Number.isFinite(v) || v <= 0)) {
        errors.push(`Size ${row.size}: "${k}" must be a positive number.`);
      }
    }

    const missingReq = requiredFields.filter((f) => {
      const val = row.values[f.key];
      return typeof val !== "number" || val <= 0;
    });
    if (missingReq.length === 0) {
      completeRows++;
    } else if (row.available) {
      warnings.push(
        `Size ${row.size} is missing required measurements (${missingReq.map((m) => m.label).join(", ")}).`,
      );
    }
  }

  if (errors.length > 0) {
    return { status: "needs_attention", errors, warnings, completeRows };
  }
  if (completeRows === 0 || warnings.length > 0 || chart.isDraft) {
    return { status: "incomplete", errors, warnings, completeRows };
  }
  return { status: "ready", errors, warnings, completeRows };
}

/**
 * Converts a merchant RichSizeChart into a Smart Size body-measurement range chart in cm.
 * When measurementType === "garment", applies fit-aware ease deduction so garment measurements
 * are never compared 1:1 with customer body measurements.
 */
export function toSmartSizeChart(rich: RichSizeChart): ProductSizeChart {
  const easeByFit: Record<FitProfile, number> = {
    compression: -2,
    slim: 3,
    regular: 6,
    relaxed: 10,
    oversized: 14,
  };
  const easeCm = rich.measurementType === "garment" ? easeByFit[rich.fit?.fitProfile || "regular"] : 0;

  const toCm = (v: number | null | undefined): number | null => {
    if (typeof v !== "number" || v <= 0) return null;
    return rich.unit === "in" ? convertMeasurement(v, "in", "cm") : v;
  };

  const makeRange = (val: number | null, halfSpread = 2.5, deductEase = true): [number, number] | undefined => {
    if (val === null) return undefined;
    const adj = Math.max(20, Math.round((val - (deductEase ? easeCm : 0)) * 10) / 10);
    return [Math.round((adj - halfSpread) * 10) / 10, Math.round((adj + halfSpread) * 10) / 10];
  };

  const rows: SizeChartRow[] = rich.rows
    .filter((r) => r.available && r.size.trim().length > 0)
    .map((r) => {
      const chest = toCm(r.values.chest ?? r.values.bust);
      const waist = toCm(r.values.waist);
      const hips = toCm(r.values.hip);
      const shoulder = toCm(r.values.shoulder);
      const inseam = toCm(r.values.inseam);
      return {
        size: r.size.trim(),
        chestCm: makeRange(chest, 3, true),
        waistCm: makeRange(waist, 2.5, true),
        hipsCm: makeRange(hips, 3, true),
        shoulderCm: makeRange(shoulder, 1.5, false),
        inseamCm: makeRange(inseam, 2, false),
      };
    });

  return {
    system: rich.sizingSystem,
    unit: "cm",
    rows,
  };
}

export function detectClothingTypeFromFilename(filename: string): {
  productType: ClothingProductType;
  confidence: "high" | "medium" | "low";
  suggestedLabel: string;
} {
  const f = filename.toLowerCase();
  const checks: Array<[RegExp, ClothingProductType]> = [
    [/(hoodie|sweatshirt|sweater|pullover|fleece)/, "hoodie"],
    [/(jacket|blazer|coat|trench|cardigan|parka|puffer)/, "jacket"],
    [/(jeans|trouser|pant|chino|jogger|denim|slack)/, "jeans"],
    [/(short|bermuda)/, "shorts"],
    [/(skirt|legging|tights)/, "skirt"],
    [/(dress|gown|maxi|midi|sundress)/, "dress"],
    [/(jumpsuit|romper|playsuit|overall)/, "jumpsuit"],
    [/(tee|t-shirt|tshirt|shirt|polo|blouse|top|overshirt)/, "tshirt"],
  ];

  for (const [re, type] of checks) {
    if (re.test(f)) {
      return {
        productType: type,
        confidence: "high",
        suggestedLabel: CLOTHING_TYPE_SPECS[type].label,
      };
    }
  }
  return {
    productType: "tshirt",
    confidence: "low",
    suggestedLabel: CLOTHING_TYPE_SPECS.tshirt.label,
  };
}

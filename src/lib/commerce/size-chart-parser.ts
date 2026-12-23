import type {
  ClothingProductType,
  MeasurementType,
  MeasurementUnit,
  RichSizeChart,
  RichSizeRow,
} from "./clothing-sizing";
import { CLOTHING_TYPE_SPECS } from "./clothing-sizing";

export interface ParsedSizeChartResult {
  rows: RichSizeRow[];
  detectedColumns: string[];
  detectedUnit: MeasurementUnit | null;
  unitConfident: boolean;
  detectedMeasurementType: MeasurementType | null;
  measurementTypeConfident: boolean;
  uncertainCells: Array<{ rowIndex: number; colKey: string }>;
  warnings: string[];
}

export interface SavedSizeChart {
  id: string;
  name: string;
  category: ClothingProductType;
  scope?: "product" | "universal" | "bulk";
  isDefaultForCategory?: boolean;
  sourceType: "manual" | "pasted" | "image" | "template";
  sourceImageUrl?: string | null;
  chart: RichSizeChart;
  updatedAt: string;
}

export interface SizeChartTemplate {
  id: string;
  label: string;
  category: ClothingProductType;
  fitProfile?: "regular" | "slim" | "oversized";
  description: string;
}

export const STARTER_TEMPLATES: SizeChartTemplate[] = [
  { id: "tpl-tshirt", label: "T-Shirt", category: "tshirt", description: "Chest, shoulder, body length, sleeve" },
  { id: "tpl-shirt", label: "Shirt", category: "tshirt", description: "Chest, shoulder, body length, sleeve, waist" },
  { id: "tpl-hoodie", label: "Hoodie", category: "hoodie", description: "Chest, shoulder, body length, sleeve, hem" },
  { id: "tpl-sweater", label: "Sweater", category: "hoodie", description: "Chest, shoulder, body length, sleeve, hem" },
  { id: "tpl-jackets", label: "Jacket", category: "jacket", description: "Chest, shoulder, body length, sleeve, hem" },
  { id: "tpl-jeans", label: "Jeans", category: "jeans", description: "Waist, hip, inseam, outseam, rise, thigh, leg opening" },
  { id: "tpl-trousers", label: "Trousers", category: "jeans", description: "Waist, hip, inseam, outseam, rise, thigh" },
  { id: "tpl-shorts", label: "Shorts", category: "shorts", description: "Waist, hip, inseam, outseam, rise, thigh" },
  { id: "tpl-skirts", label: "Skirt", category: "skirt", description: "Waist, hip, length, hem" },
  { id: "tpl-dresses", label: "Dress", category: "dress", description: "Bust, waist, hip, shoulder, dress length, sleeve" },
  { id: "tpl-blazers", label: "Blazer", category: "jacket", description: "Chest, shoulder, body length, sleeve, waist" },
  { id: "tpl-sportswear", label: "Sportswear", category: "tshirt", description: "Chest, shoulder, body length, sleeve (athletic)" },
  { id: "tpl-oversized", label: "Oversized Clothing", category: "tshirt", fitProfile: "oversized", description: "Relaxed chest, dropped shoulder, length, sleeve" },
  { id: "tpl-regular-fit", label: "Regular Fit", category: "tshirt", fitProfile: "regular", description: "Standard chest, shoulder, body length, sleeve" },
  { id: "tpl-slim-fit", label: "Slim Fit", category: "tshirt", fitProfile: "slim", description: "Tailored chest, shoulder, body length, sleeve" },
  { id: "tpl-custom", label: "Custom Clothing", category: "custom", description: "Start blank and add custom fields" },
];

const COLUMN_ALIASES: Array<[RegExp, string]> = [
  [/^(size|sz|label)$/i, "size"],
  [/(chest|bust)/i, "chest"],
  [/(shoulder)/i, "shoulder"],
  [/(body\s*length|dress\s*length|total\s*length|length|len)/i, "bodyLength"],
  [/(sleeve\s*opening|cuff)/i, "sleeveOpening"],
  [/(sleeve)/i, "sleeveLength"],
  [/(waist)/i, "waist"],
  [/(hip)/i, "hip"],
  [/(inseam|inside\s*leg)/i, "inseam"],
  [/(outseam|outside\s*leg)/i, "outseam"],
  [/(rise|front\s*rise)/i, "frontRise"],
  [/(thigh)/i, "thigh"],
  [/(leg\s*opening)/i, "legOpening"],
  [/(hem)/i, "hem"],
];

function mapHeaderToKey(raw: string): string {
  const cleaned = raw.replace(/\(cm\)|\(in\)|\(inches\)|cm|inches|in/gi, "").trim();
  for (const [re, key] of COLUMN_ALIASES) {
    if (re.test(cleaned)) return key;
  }
  return cleaned.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "measurement";
}

function splitRowTokens(line: string): string[] {
  if (line.includes("\t")) return line.split("\t").map((s) => s.trim());
  if (line.includes("|")) return line.split("|").map((s) => s.trim()).filter(Boolean);
  if (line.includes(",")) return line.split(",").map((s) => s.trim());
  return line.trim().split(/\s{2,}|\s+/).map((s) => s.trim());
}

export function parseSizeChartText(rawText: string): ParsedSizeChartResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^[-|:\s]+$/.test(l));

  if (lines.length < 2) {
    return {
      rows: [],
      detectedColumns: [],
      detectedUnit: null,
      unitConfident: false,
      detectedMeasurementType: null,
      measurementTypeConfident: false,
      uncertainCells: [],
      warnings: ["Paste at least a header row and one size row."],
    };
  }

  const lowerAll = rawText.toLowerCase();
  const hasCm = /\bcm\b|centimeter/i.test(lowerAll);
  const hasIn = /\bin\b|\binch|inches|"/i.test(lowerAll);
  const unitConfident = (hasCm && !hasIn) || (hasIn && !hasCm);
  const detectedUnit: MeasurementUnit | null = hasCm && !hasIn ? "cm" : hasIn && !hasCm ? "in" : null;

  const mentionsGarment = /\bgarment\b|\bflat\s*lay\b|\bproduct\s*measure/i.test(lowerAll);
  const mentionsBody = /\bbody\s*measure|\bbody\s*range|\byour\s*body/i.test(lowerAll);
  const measurementTypeConfident = (mentionsGarment && !mentionsBody) || (mentionsBody && !mentionsGarment);
  const detectedMeasurementType: MeasurementType | null =
    mentionsGarment && !mentionsBody ? "garment" : mentionsBody && !mentionsGarment ? "body" : null;

  const headerTokens = splitRowTokens(lines[0]);
  const mappedHeaders = headerTokens.map(mapHeaderToKey);
  const sizeIdx = mappedHeaders.indexOf("size") >= 0 ? mappedHeaders.indexOf("size") : 0;

  const rows: RichSizeRow[] = [];
  const uncertainCells: Array<{ rowIndex: number; colKey: string }> = [];
  const warnings: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const tokens = splitRowTokens(lines[i]);
    if (tokens.length === 0) continue;
    const sizeLabel = (tokens[sizeIdx] || "").trim();
    if (!sizeLabel) continue;

    const values: Record<string, number | null> = {};
    for (let c = 0; c < mappedHeaders.length; c++) {
      if (c === sizeIdx) continue;
      const key = mappedHeaders[c];
      const cell = (tokens[c] ?? "").replace(/cm|in|"/gi, "").trim();
      if (!cell || cell === "-" || cell === "—") {
        values[key] = null;
        continue;
      }
      // Handle range like "92-96" by taking midpoint and flagging uncertain
      const rangeMatch = cell.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/);
      if (rangeMatch) {
        const mid = (Number(rangeMatch[1]) + Number(rangeMatch[2])) / 2;
        values[key] = Math.round(mid * 10) / 10;
        uncertainCells.push({ rowIndex: rows.length, colKey: key });
        continue;
      }
      const num = Number(cell);
      if (Number.isFinite(num) && num > 0) {
        values[key] = num;
      } else {
        values[key] = null;
        uncertainCells.push({ rowIndex: rows.length, colKey: key });
      }
    }

    rows.push({
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `row-${i}`,
      size: sizeLabel,
      available: true,
      values,
    });
  }

  if (rows.length === 0) {
    warnings.push("No valid size rows were detected. Check delimiters or formatting.");
  }

  return {
    rows,
    detectedColumns: mappedHeaders.filter((_, idx) => idx !== sizeIdx),
    detectedUnit,
    unitConfident,
    detectedMeasurementType,
    measurementTypeConfident,
    uncertainCells,
    warnings,
  };
}

export function createTemplateChart(
  category: ClothingProductType,
  fitProfile: "regular" | "slim" | "oversized" = "regular",
): RichSizeChart {
  const spec = CLOTHING_TYPE_SPECS[category] ?? CLOTHING_TYPE_SPECS.tshirt;
  const defaultSizes = ["S", "M", "L", "XL"];
  return {
    productType: spec.id,
    measurementType: "garment",
    unit: "cm",
    sizingSystem: "XS-XXL",
    rows: defaultSizes.map((sz, idx) => ({
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `tpl-${idx}`,
      size: sz,
      available: true,
      values: {},
    })),
    fit: {
      fitProfile,
      stretchLevel: "low",
    },
    isDraft: true,
  };
}

export function loadMerchantSizeCharts(userId: string, products?: any[]): SavedSizeChart[] {
  const key = `easibie_size_charts_${userId}`;
  let stored: SavedSizeChart[] = [];
  try {
    const raw = localStorage.getItem(key);
    if (raw) stored = JSON.parse(raw) as SavedSizeChart[];
  } catch {}

  if (products && products.length > 0) {
    const knownIds = new Set(stored.map((c) => c.id));
    for (const p of products) {
      const c = p.ar_customization?.commerce;
      if (c?.richSizeChart && c?.sizeChartId && !knownIds.has(c.sizeChartId)) {
        knownIds.add(c.sizeChartId);
        stored.push({
          id: c.sizeChartId,
          name: c.sizeChartName || `${p.product_name} Size Chart`,
          category: c.richSizeChart.productType || "tshirt",
          sourceType: "manual",
          chart: c.richSizeChart,
          updatedAt: p.updated_at || p.created_at || new Date().toISOString(),
        });
      }
    }
  }
  return stored;
}

export function saveMerchantSizeCharts(userId: string, charts: SavedSizeChart[]) {
  try {
    localStorage.setItem(`easibie_size_charts_${userId}`, JSON.stringify(charts));
  } catch {}
}

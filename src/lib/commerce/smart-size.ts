export type SizingSystem = "XS-XXL" | "numeric" | "EU" | "US" | "UK";
export type FitPreference = "slim" | "regular" | "oversized";

export interface SizeChartRow {
  size: string;
  chestCm?: [number, number];
  waistCm?: [number, number];
  hipsCm?: [number, number];
  shoulderCm?: [number, number];
  inseamCm?: [number, number];
  footLengthCm?: [number, number];
  heightCm?: [number, number];
  weightKg?: [number, number];
}

export interface ProductSizeChart {
  system: SizingSystem;
  unit: "cm";
  notes?: string;
  rows: SizeChartRow[];
}

export interface CustomerSizeProfile {
  heightCm?: number;
  weightKg?: number;
  age?: number;
  fitProfile?: "mens" | "womens" | "unisex";
  preferredFit: FitPreference;
  usualBrandSize?: string;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  shoulderCm?: number;
  inseamCm?: number;
  footLengthCm?: number;
  consentSaved?: boolean;
}

export interface SmartSizeRecommendation {
  recommendedSize: string;
  fitPrediction: string;
  confidence: "high" | "medium" | "low";
  alternativeSize?: string;
  explanation: string;
  missingMeasurements: string[];
}

export interface SizeGuardResult {
  status: "good_fit" | "warning" | "insufficient_data";
  warnings: string[];
  suggestedSize?: string;
  explanation: string;
}

function distToRange(val: number, [min, max]: [number, number]): number {
  if (val >= min && val <= max) return 0;
  return val < min ? min - val : val - max;
}

export function recommendSmartSize(
  profile: CustomerSizeProfile,
  chart: ProductSizeChart,
): SmartSizeRecommendation | null {
  if (!chart?.rows || chart.rows.length === 0) return null;

  const bodyKeys: Array<{
    pKey: keyof CustomerSizeProfile;
    rKey: keyof SizeChartRow;
    label: string;
  }> = [
    { pKey: "chestCm", rKey: "chestCm", label: "chest" },
    { pKey: "waistCm", rKey: "waistCm", label: "waist" },
    { pKey: "hipsCm", rKey: "hipsCm", label: "hips" },
    { pKey: "shoulderCm", rKey: "shoulderCm", label: "shoulder width" },
    { pKey: "inseamCm", rKey: "inseamCm", label: "inseam" },
    { pKey: "footLengthCm", rKey: "footLengthCm", label: "foot length" },
  ];

  const availableBody = bodyKeys.filter(
    (k) =>
      typeof profile[k.pKey] === "number" &&
      (profile[k.pKey] as number) > 0 &&
      chart.rows.some((r) => Array.isArray(r[k.rKey])),
  );

  const missingMeasurements = bodyKeys
    .filter(
      (k) =>
        chart.rows.some((r) => Array.isArray(r[k.rKey])) &&
        !(typeof profile[k.pKey] === "number" && (profile[k.pKey] as number) > 0),
    )
    .map((k) => k.label);

  const hasHeightWeight =
    (typeof profile.heightCm === "number" && profile.heightCm > 0) ||
    (typeof profile.weightKg === "number" && profile.weightKg > 0);

  if (availableBody.length === 0 && !hasHeightWeight) {
    return {
      recommendedSize: chart.rows[Math.floor(chart.rows.length / 2)].size,
      fitPrediction: "Insufficient measurements",
      confidence: "low",
      explanation: "Provide at least height/weight or body measurements (chest, waist, hips, or foot length) for a tailored estimate.",
      missingMeasurements,
    };
  }

  // Score each size row (lower distance = better match)
  const scored = chart.rows.map((row, index) => {
    let totalDist = 0;
    let matchedCount = 0;

    for (const k of availableBody) {
      const range = row[k.rKey] as [number, number] | undefined;
      if (range) {
        totalDist += distToRange(profile[k.pKey] as number, range);
        matchedCount++;
      }
    }

    if (matchedCount === 0) {
      if (typeof profile.heightCm === "number" && row.heightCm) {
        totalDist += distToRange(profile.heightCm, row.heightCm) * 0.5;
        matchedCount++;
      }
      if (typeof profile.weightKg === "number" && row.weightKg) {
        totalDist += distToRange(profile.weightKg, row.weightKg) * 0.5;
        matchedCount++;
      }
    }

    return { row, index, score: matchedCount > 0 ? totalDist / matchedCount : 999, matchedCount };
  });

  scored.sort((a, b) => a.score - b.score);
  let bestIdx = scored[0].index;

  if (profile.preferredFit === "oversized" && bestIdx < chart.rows.length - 1) {
    bestIdx += 1;
  } else if (profile.preferredFit === "slim" && scored[0].score > 1.5 && bestIdx > 0) {
    bestIdx -= 1;
  }

  const chosen = chart.rows[bestIdx];
  const alt =
    profile.preferredFit === "slim"
      ? chart.rows[bestIdx + 1]?.size
      : chart.rows[bestIdx + 1]?.size ?? chart.rows[bestIdx - 1]?.size;

  const confidence: SmartSizeRecommendation["confidence"] =
    availableBody.length >= 2
      ? "high"
      : availableBody.length === 1
        ? "medium"
        : "low";

  const fitLabel =
    profile.preferredFit === "oversized"
      ? "Relaxed / Oversized fit"
      : profile.preferredFit === "slim"
        ? "Tailored / Slim fit"
        : "Regular fit";

  const explanation =
    confidence === "low"
      ? `Estimated from height/weight only (${availableBody.length} body measurements). Add ${missingMeasurements.slice(0, 2).join(" & ")} for higher accuracy.`
      : `Matched against ${availableBody.map((k) => k.label).join(", ")} in the merchant's ${chart.system} chart for a ${profile.preferredFit} fit.`;

  return {
    recommendedSize: chosen.size,
    fitPrediction: fitLabel,
    confidence,
    alternativeSize: alt && alt !== chosen.size ? alt : undefined,
    explanation,
    missingMeasurements,
  };
}

export function evaluateSizeGuard(
  selectedSize: string,
  profile: CustomerSizeProfile,
  chart: ProductSizeChart,
): SizeGuardResult {
  const row = chart.rows.find((r) => r.size.toLowerCase() === selectedSize.toLowerCase());
  if (!row) {
    return {
      status: "insufficient_data",
      warnings: [],
      explanation: "Selected size was not found in this product's size chart.",
    };
  }

  const rec = recommendSmartSize(profile, chart);
  const warnings: string[] = [];

  const checkDim = (val: number | undefined, range: [number, number] | undefined, label: string) => {
    if (typeof val !== "number" || !range) return;
    if (val > range[1]) warnings.push(`Size ${row.size} may feel tight around your ${label} (${val} cm vs ${range[0]}–${range[1]} cm).`);
    else if (val < range[0] - 2) warnings.push(`Size ${row.size} may feel loose around your ${label} (${val} cm vs ${range[0]}–${range[1]} cm).`);
  };

  checkDim(profile.chestCm, row.chestCm, "chest");
  checkDim(profile.waistCm, row.waistCm, "waist");
  checkDim(profile.hipsCm, row.hipsCm, "hips");
  checkDim(profile.shoulderCm, row.shoulderCm, "shoulders");
  checkDim(profile.inseamCm, row.inseamCm, "inseam");
  checkDim(profile.footLengthCm, row.footLengthCm, "foot length");

  if (warnings.length === 0 && (!rec || rec.confidence === "low")) {
    return {
      status: "insufficient_data",
      warnings: rec?.missingMeasurements.length
        ? [`Add ${rec.missingMeasurements.slice(0, 2).join(" or ")} to validate size ${row.size}.`]
        : [],
      suggestedSize: rec?.recommendedSize,
      explanation: rec?.explanation || "Limited measurements available.",
    };
  }

  if (warnings.length > 0) {
    return {
      status: "warning",
      warnings,
      suggestedSize: rec?.recommendedSize && rec.recommendedSize !== row.size ? rec.recommendedSize : undefined,
      explanation:
        rec?.recommendedSize && rec.recommendedSize !== row.size
          ? `Your measurements align closer to size ${rec.recommendedSize}.`
          : "Review the measurement fit notes above.",
    };
  }

  return {
    status: "good_fit",
    warnings: [],
    explanation: `Size ${row.size} aligns with your provided measurements.`,
  };
}

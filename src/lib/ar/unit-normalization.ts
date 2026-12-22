import type {
  ArCategory,
  ArSubtype,
  DimensionsCm,
  EyewearMeasurements,
  JewelleryMeasurements,
} from "./types";

export type AssetUnit = "m" | "cm" | "mm" | "unknown";
export type RendererTargetUnit = "mm" | "m";

export interface UnitNormalizationInput {
  category: ArCategory;
  subtype?: ArSubtype | string | null;
  boundingBoxSize?: [number, number, number] | null;
  explicitUnit?: AssetUnit | null;
  alreadyNormalized?: boolean;
  eyewear?: EyewearMeasurements;
  jewellery?: JewelleryMeasurements;
  dimensionsCm?: DimensionsCm;
}

export interface UnitNormalizationResult {
  detectedUnit: AssetUnit;
  targetUnit: RendererTargetUnit;
  unitScaleFactor: number;
  alreadyNormalized: boolean;
  confidence: "explicit" | "dimension_matched" | "heuristic" | "unknown";
  normalizedExtent?: [number, number, number];
  warnings: string[];
}

const UNIT_TO_MM: Record<Exclude<AssetUnit, "unknown">, number> = {
  m: 1000,
  cm: 10,
  mm: 1,
};

function convertUnit(from: AssetUnit, to: RendererTargetUnit): number {
  if (from === "unknown") return 1;
  const inMm = UNIT_TO_MM[from];
  return to === "mm" ? inMm : inMm / 1000;
}

export function getExpectedRendererUnit(category: ArCategory): RendererTargetUnit {
  // @tryonit/web ThreeRenderer multiplies loaded models by MM_TO_CM (0.1),
  // so eyewear and jewellery GLBs must be in millimeters.
  if (category === "eyewear" || category === "jewellery") return "mm";
  // @google/model-viewer, WebXR, and ClothingLiveAREngine operate in meters.
  return "m";
}

function detectUnitFromMerchantReference(
  maxExtent: number,
  expectedMm: number,
): { unit: AssetUnit; confidence: "dimension_matched" } | null {
  if (!Number.isFinite(maxExtent) || maxExtent <= 0 || !Number.isFinite(expectedMm) || expectedMm <= 0) {
    return null;
  }
  const candidates: Array<Exclude<AssetUnit, "unknown">> = ["m", "cm", "mm"];
  let bestUnit: Exclude<AssetUnit, "unknown"> = "mm";
  let bestRatioErr = Infinity;

  for (const unit of candidates) {
    const convertedMm = maxExtent * UNIT_TO_MM[unit];
    const ratio = convertedMm / expectedMm;
    const err = Math.abs(Math.log10(ratio));
    if (err < bestRatioErr) {
      bestRatioErr = err;
      bestUnit = unit;
    }
  }

  // Within ~2.5x of merchant-supplied physical dimension
  if (bestRatioErr <= Math.log10(2.5)) {
    return { unit: bestUnit, confidence: "dimension_matched" };
  }
  return null;
}

export function normalizeAssetUnits(input: UnitNormalizationInput): UnitNormalizationResult {
  const targetUnit = getExpectedRendererUnit(input.category);
  const warnings: string[] = [];

  if (input.alreadyNormalized) {
    const extent = input.boundingBoxSize ?? undefined;
    return {
      detectedUnit: targetUnit,
      targetUnit,
      unitScaleFactor: 1,
      alreadyNormalized: true,
      confidence: "explicit",
      normalizedExtent: extent,
      warnings,
    };
  }

  const bbox = input.boundingBoxSize;
  const hasValidBbox =
    Array.isArray(bbox) &&
    bbox.length === 3 &&
    bbox.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0) &&
    Math.max(bbox[0], bbox[1], bbox[2]) > 0;

  const maxExtent = hasValidBbox ? Math.max(bbox![0], bbox![1], bbox![2]) : 0;

  let detectedUnit: AssetUnit = "unknown";
  let confidence: UnitNormalizationResult["confidence"] = "unknown";

  if (input.explicitUnit && input.explicitUnit !== "unknown") {
    detectedUnit = input.explicitUnit;
    confidence = "explicit";
  } else if (hasValidBbox) {
    // Try merchant reference dimensions first
    let expectedMm = 0;
    if (input.category === "eyewear" && input.eyewear?.frameWidthMm) {
      expectedMm = input.eyewear.frameWidthMm;
    } else if (input.category === "jewellery") {
      if (input.subtype === "ring" && input.jewellery?.ringSizeMm) expectedMm = input.jewellery.ringSizeMm;
      else if ((input.subtype === "watch" || input.subtype === "bracelet") && input.jewellery?.wristWidthMm) {
        expectedMm = input.jewellery.wristWidthMm;
      }
    } else if (input.category === "furniture" && input.dimensionsCm) {
      const maxCm = Math.max(
        input.dimensionsCm.width ?? 0,
        input.dimensionsCm.height ?? 0,
        input.dimensionsCm.depth ?? 0,
      );
      if (maxCm > 0) expectedMm = maxCm * 10;
    }

    const matched = detectUnitFromMerchantReference(maxExtent, expectedMm);
    if (matched) {
      detectedUnit = matched.unit;
      confidence = matched.confidence;
    } else if (input.category === "eyewear") {
      if (maxExtent >= 0.06 && maxExtent <= 0.45) {
        detectedUnit = "m";
        confidence = "heuristic";
      } else if (maxExtent >= 6 && maxExtent <= 30) {
        detectedUnit = "cm";
        confidence = "heuristic";
      } else if (maxExtent >= 60 && maxExtent <= 300) {
        detectedUnit = "mm";
        confidence = "heuristic";
      }
    } else if (input.category === "jewellery") {
      if (maxExtent >= 0.005 && maxExtent <= 0.35) {
        detectedUnit = "m";
        confidence = "heuristic";
      } else if (maxExtent > 0.35 && maxExtent <= 28) {
        detectedUnit = "cm";
        confidence = "heuristic";
      } else if (maxExtent > 28 && maxExtent <= 350) {
        detectedUnit = "mm";
        confidence = "heuristic";
      }
    } else if (input.category === "furniture") {
      if (maxExtent >= 0.15 && maxExtent <= 12) {
        detectedUnit = "m";
        confidence = "heuristic";
      } else if (maxExtent > 12 && maxExtent <= 600) {
        detectedUnit = "cm";
        confidence = "heuristic";
      } else if (maxExtent > 600 && maxExtent <= 8000) {
        detectedUnit = "mm";
        confidence = "heuristic";
      }
    } else {
      // Clothing
      if (maxExtent >= 0.2 && maxExtent <= 3.5) {
        detectedUnit = "m";
        confidence = "heuristic";
      } else if (maxExtent > 3.5 && maxExtent <= 300) {
        detectedUnit = "cm";
        confidence = "heuristic";
      }
    }
  }

  if (detectedUnit === "unknown") {
    warnings.push(
      `Model unit could not be reliably determined${hasValidBbox ? ` (max extent: ${maxExtent.toFixed(4)})` : ""}. Verify scale manually in Calibration Studio.`,
    );
  }

  const unitScaleFactor = convertUnit(detectedUnit, targetUnit);
  const normalizedExtent = hasValidBbox
    ? ([
        bbox![0] * unitScaleFactor,
        bbox![1] * unitScaleFactor,
        bbox![2] * unitScaleFactor,
      ] as [number, number, number])
    : undefined;

  // Physical range validation warnings
  if (normalizedExtent && detectedUnit !== "unknown") {
    const normMax = Math.max(...normalizedExtent);
    if (input.category === "eyewear" && (normMax < 100 || normMax > 200)) {
      warnings.push(
        `Normalized eyewear width (${normMax.toFixed(1)} mm) is outside typical 120–160 mm range; adjust scale if needed.`,
      );
    } else if (input.category === "jewellery") {
      if (input.subtype === "ring" && (normMax < 12 || normMax > 32)) {
        warnings.push(
          `Normalized ring extent (${normMax.toFixed(1)} mm) is outside typical 14–24 mm range; verify ring size calibration.`,
        );
      } else if ((input.subtype === "watch" || input.subtype === "bracelet") && (normMax < 25 || normMax > 120)) {
        warnings.push(
          `Normalized wristwear extent (${normMax.toFixed(1)} mm) is outside typical 35–85 mm range; verify scale.`,
        );
      }
    } else if (input.category === "furniture" && (normMax < 0.1 || normMax > 6.0)) {
      warnings.push(
        `Normalized furniture size (${normMax.toFixed(2)} m) looks unusual; verify physical dimensions.`,
      );
    }
  }

  return {
    detectedUnit,
    targetUnit,
    unitScaleFactor,
    alreadyNormalized: false,
    confidence,
    normalizedExtent,
    warnings,
  };
}

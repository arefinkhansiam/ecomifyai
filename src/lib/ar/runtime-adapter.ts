import type { AssetManifest } from "@tryonit/core";
import { validateClothingAnchors } from "./capabilities";
import { normalizeAssetUnits } from "./unit-normalization";
import type {
  ArCalibrationProfile,
  ArCategory,
  ArSubtype,
  ClothingAnchorsNorm,
} from "./types";

export interface EasibieRuntimeProduct {
  id: string;
  name: string;
  category: ArCategory;
  subtype?: ArSubtype;
  imageUrl?: string | null;
  glbUrl?: string | null;
  usdzUrl?: string | null;
  calibration?: ArCalibrationProfile | null;
}

/**
 * Normalizes legacy Easibie ar_mode / ar_subtype values into the 4 canonical Live AR categories.
 */
export function resolveCategory(
  arMode?: string | null,
  arSubtype?: string | null,
): { category: ArCategory; subtype?: ArSubtype } {
  const mode = (arMode || "").toLowerCase();
  const sub = (arSubtype || "").toLowerCase();

  if (mode === "eyewear" || sub === "glasses" || sub === "sunglasses") {
    return { category: "eyewear", subtype: sub === "sunglasses" ? "sunglasses" : "glasses" };
  }
  if (
    mode === "jewellery" ||
    mode === "jewelry" ||
    sub === "jewellery" ||
    sub === "ring" ||
    sub === "bracelet" ||
    sub === "watch" ||
    sub === "earrings" ||
    sub === "necklace"
  ) {
    const validSub: ArSubtype =
      sub === "ring" || sub === "bracelet" || sub === "watch" || sub === "earrings" || sub === "necklace"
        ? sub
        : "earrings";
    return { category: "jewellery", subtype: validSub };
  }
  if (mode === "furniture" || sub === "chair" || sub === "sofa" || sub === "table" || sub === "bed" || sub === "cabinet") {
    const validSub: ArSubtype =
      sub === "chair" || sub === "sofa" || sub === "table" || sub === "bed" || sub === "cabinet" ? sub : "chair";
    return { category: "furniture", subtype: validSub };
  }
  if (sub === "accessory") {
    return { category: "eyewear", subtype: "glasses" };
  }
  return {
    category: "clothing",
    subtype: sub === "bottom" ? "bottom" : "top",
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Applies merchant scale, horizontal/vertical offset, and rotation adjustments
 * onto normalized garment anchor points so the 4-point quadrilateral warp
 * reflects the saved Calibration Studio settings.
 */
export function applyClothingAdjustmentsToAnchors(a: ClothingAnchorsNorm): ClothingAnchorsNorm {
  const scale = typeof a.garmentScale === "number" && Number.isFinite(a.garmentScale) && a.garmentScale > 0
    ? a.garmentScale
    : 1;
  const dx = typeof a.horizontalOffset === "number" && Number.isFinite(a.horizontalOffset) ? a.horizontalOffset : 0;
  const dy = typeof a.verticalOffset === "number" && Number.isFinite(a.verticalOffset) ? a.verticalOffset : 0;
  const rad = typeof a.rotation === "number" && Number.isFinite(a.rotation) ? (a.rotation * Math.PI) / 180 : 0;

  if (scale === 1 && dx === 0 && dy === 0 && rad === 0) {
    return a;
  }

  const cx = (a.leftShoulder[0] + a.rightShoulder[0] + a.leftHip[0] + a.rightHip[0]) / 4;
  const cy = (a.leftShoulder[1] + a.rightShoulder[1] + a.leftHip[1] + a.rightHip[1]) / 4;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);

  const transformPt = (pt: [number, number]): [number, number] => {
    const px = (pt[0] - cx) * scale;
    const py = (pt[1] - cy) * scale;
    const rx = px * cosR - py * sinR;
    const ry = px * sinR + py * cosR;
    return [clamp01(cx + rx + dx), clamp01(cy + ry + dy)];
  };

  return {
    ...a,
    leftShoulder: transformPt(a.leftShoulder),
    rightShoulder: transformPt(a.rightShoulder),
    leftHip: transformPt(a.leftHip),
    rightHip: transformPt(a.rightHip),
    ...(a.neck ? { neck: transformPt(a.neck) } : {}),
    ...(a.leftArmpit ? { leftArmpit: transformPt(a.leftArmpit) } : {}),
    ...(a.rightArmpit ? { rightArmpit: transformPt(a.rightArmpit) } : {}),
    ...(a.leftSleeve ? { leftSleeve: transformPt(a.leftSleeve) } : {}),
    ...(a.rightSleeve ? { rightSleeve: transformPt(a.rightSleeve) } : {}),
    ...(a.leftWaist ? { leftWaist: transformPt(a.leftWaist) } : {}),
    ...(a.rightWaist ? { rightWaist: transformPt(a.rightWaist) } : {}),
  };
}

/**
 * Converts an Easibie product + optional calibration into a @tryonit/core AssetManifest.
 * Returns null for furniture (which uses @google/model-viewer) or when no compatible asset exists.
 */
export function buildTryOnItManifest(product: EasibieRuntimeProduct): AssetManifest | null {
  const cal = product.calibration;
  const t = cal?.transform;

  const baseScale = t?.scale ?? [1, 1, 1];
  const explicitUnitScale =
    cal?.unitScaleFactor && Number.isFinite(cal.unitScaleFactor) && cal.unitScaleFactor > 0
      ? cal.unitScaleFactor
      : cal?.assetUnit && cal.assetUnit !== "unknown" && !cal.alreadyNormalized
        ? normalizeAssetUnits({
            category: product.category,
            subtype: product.subtype,
            explicitUnit: cal.assetUnit,
            eyewear: cal.eyewear,
            jewellery: cal.jewellery,
            dimensionsCm: cal.dimensionsCm,
          }).unitScaleFactor
        : 1;

  const transform = t || explicitUnitScale !== 1
    ? {
        position: t?.position ?? ([0, 0, 0] as [number, number, number]),
        rotation: t?.rotation ?? ([0, 0, 0] as [number, number, number]),
        scale: [
          baseScale[0] * explicitUnitScale,
          baseScale[1] * explicitUnitScale,
          baseScale[2] * explicitUnitScale,
        ] as [number, number, number],
      }
    : undefined;

  if (product.category === "eyewear") {
    if (product.glbUrl) {
      return {
        version: 1,
        id: product.id,
        name: product.name,
        type: "glasses",
        model: product.glbUrl,
        occlusion: "head",
        transform,
      };
    }
    if (product.imageUrl) {
      return {
        version: 1,
        id: product.id,
        name: product.name,
        type: "face.overlay2d",
        image: product.imageUrl,
        anchor: "noseBridge",
        scale: t?.scale2d ?? 1.35,
        offset: t?.offset2d ?? [0, 0],
        opacity: 0.96,
      };
    }
    return null;
  }

  if (product.category === "jewellery") {
    const sub = product.subtype;
    if (product.glbUrl) {
      if (sub === "ring") {
        return {
          version: 1,
          id: product.id,
          name: product.name,
          type: "ring",
          model: product.glbUrl,
          finger: cal?.jewellery?.finger ?? "ring",
          sizeMm: cal?.jewellery?.ringSizeMm ?? 18,
          transform,
        };
      }
      if (sub === "watch" || sub === "bracelet") {
        return {
          version: 1,
          id: product.id,
          name: product.name,
          type: "watch",
          model: product.glbUrl,
          wristWidthMm: cal?.jewellery?.wristWidthMm ?? 60,
          transform,
        };
      }
      if (sub === "earrings") {
        return {
          version: 1,
          id: product.id,
          name: product.name,
          type: "earrings",
          model: product.glbUrl,
          side: cal?.jewellery?.earringSide ?? "both",
          transform,
        };
      }
      if (sub === "necklace" && product.imageUrl) {
        return {
          version: 1,
          id: product.id,
          name: product.name,
          type: "face.overlay2d",
          image: product.imageUrl,
          anchor: "chin",
          scale: t?.scale2d ?? 0.75,
          offset: t?.offset2d ?? [0, 0.28],
          opacity: 0.95,
        };
      }
      return {
        version: 1,
        id: product.id,
        name: product.name,
        type: "earrings",
        model: product.glbUrl,
        side: cal?.jewellery?.earringSide ?? "both",
        transform,
      };
    }

    if (product.imageUrl) {
      return {
        version: 1,
        id: product.id,
        name: product.name,
        type: "face.overlay2d",
        image: product.imageUrl,
        anchor: sub === "necklace" ? "chin" : "noseTip",
        scale: t?.scale2d ?? 0.65,
        offset: t?.offset2d ?? (sub === "necklace" ? [0, 0.25] : [0, 0]),
        opacity: 0.95,
      };
    }
    return null;
  }

  if (product.category === "clothing") {
    if (!product.imageUrl || !cal?.clothingAnchors || !validateClothingAnchors(cal.clothingAnchors)) {
      return null;
    }
    const a = applyClothingAdjustmentsToAnchors(cal.clothingAnchors);
    return {
      version: 1,
      id: product.id,
      name: product.name,
      type: "clothing.top",
      image: product.imageUrl,
      anchors: {
        leftShoulder: a.leftShoulder,
        rightShoulder: a.rightShoulder,
        leftHip: a.leftHip,
        rightHip: a.rightHip,
        ...(a.neck ? { neck: a.neck } : {}),
        ...(a.leftArmpit ? { leftArmpit: a.leftArmpit } : {}),
        ...(a.rightArmpit ? { rightArmpit: a.rightArmpit } : {}),
        ...(a.leftSleeve ? { leftSleeve: a.leftSleeve } : {}),
        ...(a.rightSleeve ? { rightSleeve: a.rightSleeve } : {}),
        ...(a.leftWaist ? { leftWaist: a.leftWaist } : {}),
        ...(a.rightWaist ? { rightWaist: a.rightWaist } : {}),
      },
      fit: a.fit ?? 1.06,
      padding: 1.15,
      opacity: 1,
      shading: 0.6,
    };
  }

  return null;
}

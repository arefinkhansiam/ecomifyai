import type { AssetManifest } from "@tryonit/core";
import { validateClothingAnchors } from "./capabilities";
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
  overlayUrl?: string | null;
  calibration?: ArCalibrationProfile | null;
}

/**
 * Normalizes legacy Easibie ar_mode / ar_subtype values into the 4 canonical Try-On categories.
 */
export function resolveCategory(
  rawMode?: string | null,
  rawSubtype?: string | null,
): { category: ArCategory; subtype?: ArSubtype } {
  const mode = (rawMode ?? "").toLowerCase();
  const sub = (rawSubtype ?? "").toLowerCase();

  if (mode === "eyewear" || sub === "glasses" || sub === "sunglasses" || mode === "makeup") {
    return {
      category: "eyewear",
      subtype: sub === "sunglasses" ? "sunglasses" : "glasses",
    };
  }
  if (
    mode === "jewellery" ||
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
 * Converts an Easibie clothing product into a 2D Pose-warped @tryonit/core clothing.top manifest.
 * Returns null for non-clothing or when 4-point clothing anchors are missing/invalid.
 */
export function buildTryOnItManifest(product: EasibieRuntimeProduct): AssetManifest | null {
  const activeOverlay = product.overlayUrl || product.imageUrl;
  const cal = product.calibration;

  if (product.category === "clothing") {
    if (!activeOverlay || !cal?.clothingAnchors || !validateClothingAnchors(cal.clothingAnchors)) {
      return null;
    }
    const a = applyClothingAdjustmentsToAnchors(cal.clothingAnchors);
    return {
      version: 1,
      id: product.id,
      name: product.name,
      type: "clothing.top",
      image: activeOverlay,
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
      opacity: typeof a.opacity === "number" ? Math.max(0.1, Math.min(1, a.opacity)) : 1,
      shading: 0.6,
    };
  }

  return null;
}

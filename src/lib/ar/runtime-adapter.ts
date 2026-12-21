import type { AssetManifest } from "@tryonit/core";
import type {
  ArCalibrationProfile,
  ArCategory,
  ArSubtype,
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

/**
 * Converts an Easibie product + optional calibration into a @tryonit/core AssetManifest.
 * Returns null for furniture (which uses @google/model-viewer) or when no compatible asset exists.
 */
export function buildTryOnItManifest(product: EasibieRuntimeProduct): AssetManifest | null {
  const cal = product.calibration;
  const t = cal?.transform;

  const transform = t
    ? {
        position: t.position,
        rotation: t.rotation,
        scale: t.scale,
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
    if (!product.imageUrl || !cal?.clothingAnchors) return null;
    const a = cal.clothingAnchors;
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

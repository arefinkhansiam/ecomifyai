import { validateGlbBuffer } from "./validation";
import type { AssetValidationResult } from "./types";

export type ClothingRigClassification = "RIGGED_COMPATIBLE" | "STATIC_MESH" | "INVALID_ASSET";

export type CanonicalBoneSlot =
  | "hips"
  | "spine"
  | "chest"
  | "neck"
  | "head"
  | "leftShoulder"
  | "leftUpperArm"
  | "leftLowerArm"
  | "rightShoulder"
  | "rightUpperArm"
  | "rightLowerArm"
  | "leftUpperLeg"
  | "leftLowerLeg"
  | "rightUpperLeg"
  | "rightLowerLeg";

export interface ClothingRigReport {
  classification: ClothingRigClassification;
  glbValidation: AssetValidationResult;
  hasSkeleton: boolean;
  hasSkinWeights: boolean;
  boneCount: number;
  animationCount: number;
  mappedBones: Partial<Record<CanonicalBoneSlot, string>>;
  unmappedBones: string[];
  warnings: string[];
  summary: string;
}

const BONE_ALIASES: Record<CanonicalBoneSlot, RegExp> = {
  hips: /^(mixamorig:?hips|hips|pelvis|root_?hips|bip01_?pelvis)$/i,
  spine: /^(mixamorig:?spine|spine|spine_?0?1|bip01_?spine)$/i,
  chest: /^(mixamorig:?spine[12]|chest|upper_?chest|spine_?0?[23]|torso)$/i,
  neck: /^(mixamorig:?neck|neck|neck_?0?1)$/i,
  head: /^(mixamorig:?head|head)$/i,
  leftShoulder: /^(mixamorig:?leftshoulder|left_?shoulder|shoulder_?l|clavicle_?l)$/i,
  leftUpperArm: /^((mixamorig:?)?left_?arm|left_?upper_?arm|upperarm_?l|arm_?l|l_?upperarm)$/i,
  leftLowerArm: /^((mixamorig:?)?left_?forearm|left_?lower_?arm|lowerarm_?l|forearm_?l|l_?forearm)$/i,
  rightShoulder: /^(mixamorig:?rightshoulder|right_?shoulder|shoulder_?r|clavicle_?r)$/i,
  rightUpperArm: /^((mixamorig:?)?right_?arm|right_?upper_?arm|upperarm_?r|arm_?r|r_?upperarm)$/i,
  rightLowerArm: /^((mixamorig:?)?right_?forearm|right_?lower_?arm|lowerarm_?r|forearm_?r|r_?forearm)$/i,
  leftUpperLeg: /^(mixamorig:?leftupleg|left_?upper_?leg|thigh_?l|upleg_?l|l_?thigh)$/i,
  leftLowerLeg: /^(mixamorig:?leftleg|left_?lower_?leg|calf_?l|shin_?l|l_?calf)$/i,
  rightUpperLeg: /^(mixamorig:?rightupleg|right_?upper_?leg|thigh_?r|upleg_?r|r_?thigh)$/i,
  rightLowerLeg: /^(mixamorig:?rightleg|right_?lower_?leg|calf_?r|shin_?r|r_?calf)$/i,
};

export function mapBoneNames(boneNames: string[]): {
  mappedBones: Partial<Record<CanonicalBoneSlot, string>>;
  unmappedBones: string[];
} {
  const mappedBones: Partial<Record<CanonicalBoneSlot, string>> = {};
  const unmappedBones: string[] = [];

  for (const rawName of boneNames) {
    const clean = rawName.trim();
    let matched = false;
    for (const [slot, regex] of Object.entries(BONE_ALIASES) as Array<[CanonicalBoneSlot, RegExp]>) {
      if (!mappedBones[slot] && regex.test(clean)) {
        mappedBones[slot] = rawName;
        matched = true;
        break;
      }
    }
    if (!matched) unmappedBones.push(rawName);
  }

  return { mappedBones, unmappedBones };
}

/**
 * Parses a binary GLB buffer and classifies whether a clothing model is
 * RIGGED_COMPATIBLE (has skins + JOINTS_0/WEIGHTS_0 + mapped humanoid bones),
 * STATIC_MESH (valid geometry without usable humanoid rig), or INVALID_ASSET.
 */
export function validateClothingGlbBuffer(buffer: ArrayBuffer, maxBytes = 50 * 1024 * 1024): ClothingRigReport {
  const glbValidation = validateGlbBuffer(buffer, "clothing", maxBytes);
  if (!glbValidation.valid) {
    return {
      classification: "INVALID_ASSET",
      glbValidation,
      hasSkeleton: false,
      hasSkinWeights: false,
      boneCount: 0,
      animationCount: 0,
      mappedBones: {},
      unmappedBones: [],
      warnings: glbValidation.checks.filter((c) => !c.passed).map((c) => c.detail),
      summary: "Invalid or corrupted GLB asset.",
    };
  }

  const view = new DataView(buffer);
  const jsonChunkLen = view.getUint32(12, true);
  const jsonStr = new TextDecoder().decode(new Uint8Array(buffer, 20, jsonChunkLen)).replace(/\0+$/, "").trim();
  const gltf = JSON.parse(jsonStr) as {
    skins?: Array<{ joints?: number[]; name?: string }>;
    nodes?: Array<{ name?: string }>;
    meshes?: Array<{ primitives?: Array<{ attributes?: Record<string, number> }> }>;
    animations?: unknown[];
  };

  const skins = gltf.skins ?? [];
  const nodes = gltf.nodes ?? [];
  const meshes = gltf.meshes ?? [];
  const animations = gltf.animations ?? [];

  const jointIndices = new Set<number>();
  for (const skin of skins) {
    for (const j of skin.joints ?? []) jointIndices.add(j);
  }
  const boneNames = Array.from(jointIndices)
    .map((idx) => nodes[idx]?.name)
    .filter((n): n is string => typeof n === "string" && n.length > 0);

  let hasSkinWeights = false;
  for (const m of meshes) {
    for (const p of m.primitives ?? []) {
      const attrs = p.attributes ?? {};
      if (attrs.JOINTS_0 !== undefined && attrs.WEIGHTS_0 !== undefined) {
        hasSkinWeights = true;
        break;
      }
    }
  }

  const hasSkeleton = skins.length > 0 && jointIndices.size > 0;
  const { mappedBones, unmappedBones } = mapBoneNames(boneNames);
  const warnings: string[] = [];

  if (!hasSkeleton || !hasSkinWeights) {
    warnings.push("Static mesh detected: no humanoid skeleton or JOINTS_0/WEIGHTS_0 skin weights found.");
    return {
      classification: "STATIC_MESH",
      glbValidation,
      hasSkeleton,
      hasSkinWeights,
      boneCount: jointIndices.size,
      animationCount: animations.length,
      mappedBones,
      unmappedBones,
      warnings,
      summary:
        "Static 3D mesh (no humanoid rig). Suitable for 3D preview and AI Photo Try-On, but cannot deform with live body movement.",
    };
  }

  const hasTorsoAnchor = Boolean(mappedBones.hips || mappedBones.spine || mappedBones.chest);
  if (!hasTorsoAnchor) {
    warnings.push("Skeleton found, but standard torso bone names (Hips/Spine/Chest) were not auto-mapped.");
  }

  return {
    classification: "RIGGED_COMPATIBLE",
    glbValidation,
    hasSkeleton: true,
    hasSkinWeights: true,
    boneCount: jointIndices.size,
    animationCount: animations.length,
    mappedBones,
    unmappedBones,
    warnings,
    summary: `Rigged 3D garment detected (${jointIndices.size} bones, ${Object.keys(mappedBones).length} mapped humanoid joints). Ready for Live 3D Body-Tracked Clothing AR.`,
  };
}

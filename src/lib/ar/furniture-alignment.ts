import * as THREE from "three";
import type { DimensionsCm, PlacementProfile } from "./types";

export interface GroundAlignmentResult {
  minY: number;
  maxY: number;
  size: [number, number, number];
  offsetY: number;
}

/**
 * Computes the vertical offset needed so the lowest vertex of a bounding box
 * sits flush at y = 0 (the detected floor or tabletop surface).
 */
export function computeGroundAlignedOffset(minY: number, scaleY = 1): number {
  if (!Number.isFinite(minY) || !Number.isFinite(scaleY)) return 0;
  return -minY * scaleY;
}

/**
 * Shifts an Object3D vertically so its world-space bounding-box bottom (min.y)
 * touches y = 0 without mutating underlying geometry or scale/rotation.
 */
export function alignObjectToSurface(object: THREE.Object3D): GroundAlignmentResult {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  if (box.isEmpty()) {
    return { minY: 0, maxY: 0, size: [0, 0, 0], offsetY: 0 };
  }
  const sizeVec = new THREE.Vector3();
  box.getSize(sizeVec);
  const offsetY = computeGroundAlignedOffset(box.min.y, 1);
  object.position.y += offsetY;
  object.updateMatrixWorld(true);
  return {
    minY: box.min.y,
    maxY: box.max.y,
    size: [sizeVec.x, sizeVec.y, sizeVec.z],
    offsetY,
  };
}

/**
 * Computes a uniform scale multiplier to match merchant-supplied dimensions (cm)
 * against the model's bounding box in meters.
 */
export function computeFurnitureScaleFromDimensions(
  modelSizeMeters: [number, number, number],
  dimensionsCm?: DimensionsCm,
): number {
  if (!dimensionsCm) return 1;
  const targetDimsM: number[] = [];
  const actualDimsM: number[] = [];

  if (dimensionsCm.width && dimensionsCm.width > 0 && modelSizeMeters[0] > 0) {
    targetDimsM.push(dimensionsCm.width / 100);
    actualDimsM.push(modelSizeMeters[0]);
  }
  if (dimensionsCm.height && dimensionsCm.height > 0 && modelSizeMeters[1] > 0) {
    targetDimsM.push(dimensionsCm.height / 100);
    actualDimsM.push(modelSizeMeters[1]);
  }
  if (dimensionsCm.depth && dimensionsCm.depth > 0 && modelSizeMeters[2] > 0) {
    targetDimsM.push(dimensionsCm.depth / 100);
    actualDimsM.push(modelSizeMeters[2]);
  }

  if (targetDimsM.length === 0) return 1;
  const ratios = targetDimsM.map((t, i) => t / actualDimsM[i]);
  const avgRatio = ratios.reduce((sum, r) => sum + r, 0) / ratios.length;
  if (!Number.isFinite(avgRatio) || avgRatio <= 0) return 1;
  return Math.max(0.001, Math.min(1000, avgRatio));
}

export function getDefaultPlacementProfile(subtype?: string | null): PlacementProfile {
  const s = (subtype ?? "").toLowerCase();
  if (s === "lamp" || s === "table_lamp" || s === "decor" || s === "tabletop") {
    return "surface";
  }
  return "floor";
}

export type FurniturePlacementState = "idle" | "scanning" | "placed_unlocked" | "locked";
export type FurniturePlacementAction = "START_SCAN" | "PLACE" | "CONFIRM_LOCK" | "REPOSITION" | "RESET" | "END";

export function transitionPlacementState(
  current: FurniturePlacementState,
  action: FurniturePlacementAction,
): FurniturePlacementState {
  switch (action) {
    case "START_SCAN":
      return "scanning";
    case "PLACE":
      return current === "scanning" ? "placed_unlocked" : current;
    case "CONFIRM_LOCK":
      return current === "placed_unlocked" ? "locked" : current;
    case "REPOSITION":
    case "RESET":
      return current === "placed_unlocked" || current === "locked" ? "scanning" : current;
    case "END":
      return "idle";
    default:
      return current;
  }
}

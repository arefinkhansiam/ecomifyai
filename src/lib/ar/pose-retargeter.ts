import * as THREE from "three";
import type { CanonicalBoneSlot } from "./clothing-rig";

export interface PoseLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface ClothingCalibrationParams {
  garmentCategory?: "tshirt" | "shirt" | "hoodie" | "jacket" | "dress" | "top" | "trousers" | "skirt";
  scaleMultiplier?: number;
  verticalOffset?: number;
  horizontalOffset?: number;
  rotationOffsetDeg?: number;
  shoulderWidthBoost?: number;
  fitFactor?: number;
}

/**
 * Exponential moving average smoother for MediaPipe Pose landmarks to eliminate
 * high-frequency jitter while staying responsive to natural body movement.
 */
export class BodyLandmarkSmoother {
  private prev: PoseLandmark[] | null = null;
  private alpha: number;

  constructor(alpha = 0.35) {
    this.alpha = Math.max(0.05, Math.min(0.95, alpha));
  }

  smooth(landmarks: PoseLandmark[]): PoseLandmark[] {
    if (!this.prev || this.prev.length !== landmarks.length) {
      this.prev = landmarks.map((l) => ({ ...l }));
      return this.prev;
    }

    const next = landmarks.map((curr, i) => {
      const p = this.prev![i];
      const vis = curr.visibility ?? 1;
      const a = vis < 0.4 ? this.alpha * 0.4 : this.alpha;
      return {
        x: p.x + (curr.x - p.x) * a,
        y: p.y + (curr.y - p.y) * a,
        z: p.z + (curr.z - p.z) * a,
        visibility: vis,
      };
    });

    this.prev = next;
    return next;
  }

  reset() {
    this.prev = null;
  }
}

const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _down = new THREE.Vector3(0, -1, 0);
const _targetQuat = new THREE.Quaternion();
const _parentWorldQuat = new THREE.Quaternion();
const _invParentQuat = new THREE.Quaternion();

function aimBoneTowards(bone: THREE.Object3D | undefined, from: PoseLandmark, to: PoseLandmark, defaultAxis = _down) {
  if (!bone) return;
  if ((from.visibility ?? 1) < 0.35 || (to.visibility ?? 1) < 0.35) return;

  // MediaPipe world/normalized Y is down; Three.js Y is up, X mirrored for front camera
  _dir.set(-(to.x - from.x), -(to.y - from.y), -(to.z - from.z));
  if (_dir.lengthSq() < 1e-6) return;
  _dir.normalize();

  _targetQuat.setFromUnitVectors(defaultAxis, _dir);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_parentWorldQuat);
    _invParentQuat.copy(_parentWorldQuat).invert();
    _targetQuat.premultiply(_invParentQuat);
  }
  bone.quaternion.slerp(_targetQuat, 0.45);
}

/**
 * Maps MediaPipe Pose landmarks (indices: 11 L-shoulder, 12 R-shoulder, 13 L-elbow, 14 R-elbow,
 * 15 L-wrist, 16 R-wrist, 23 L-hip, 24 R-hip) to a Three.js rigged garment root & bones.
 */
export function retargetPoseToGarment(params: {
  garmentRoot: THREE.Object3D;
  boneMap: Partial<Record<CanonicalBoneSlot, THREE.Object3D>>;
  normLandmarks: PoseLandmark[];
  worldLandmarks?: PoseLandmark[];
  viewportWidth: number;
  viewportHeight: number;
  camera: THREE.PerspectiveCamera;
  calibration?: ClothingCalibrationParams;
}) {
  const { garmentRoot, boneMap, normLandmarks, worldLandmarks, camera, calibration } = params;
  const lShoulder = normLandmarks[11];
  const rShoulder = normLandmarks[12];
  const lHip = normLandmarks[23];
  const rHip = normLandmarks[24];
  if (!lShoulder || !rShoulder || !lHip || !rHip) return false;

  const minVis = Math.min(
    lShoulder.visibility ?? 1,
    rShoulder.visibility ?? 1,
    lHip.visibility ?? 1,
    rHip.visibility ?? 1,
  );
  if (minVis < 0.35) return false;

  // Torso center in normalized screen space (0..1)
  const cx = (lShoulder.x + rShoulder.x + lHip.x + rHip.x) / 4;
  const cy = (lShoulder.y + rShoulder.y + lHip.y + rHip.y) / 4;

  // Project normalized screen center onto z = 0 plane at camera distance
  const dist = Math.abs(camera.position.z);
  const vFovRad = THREE.MathUtils.degToRad(camera.fov);
  const visibleHeight = 2 * Math.tan(vFovRad / 2) * dist;
  const visibleWidth = visibleHeight * camera.aspect;

  const worldX = (0.5 - cx) * visibleWidth + (calibration?.horizontalOffset ?? 0);
  const worldY = (0.5 - cy) * visibleHeight + (calibration?.verticalOffset ?? 0);
  garmentRoot.position.lerp(new THREE.Vector3(worldX, worldY, 0), 0.5);

  const shoulderSpanPx = Math.hypot(lShoulder.x - rShoulder.x, lShoulder.y - rShoulder.y);
  const targetWidthWorld =
    shoulderSpanPx *
    visibleWidth *
    1.35 *
    (calibration?.shoulderWidthBoost ?? 1) *
    (calibration?.scaleMultiplier ?? 1);
  const clampedScale = Math.max(0.25, Math.min(4.5, targetWidthWorld));
  garmentRoot.scale.lerp(new THREE.Vector3(clampedScale, clampedScale, clampedScale), 0.4);

  // Estimate torso yaw from shoulder Z difference
  const dz = rShoulder.z - lShoulder.z;
  const dx = Math.max(0.05, Math.abs(rShoulder.x - lShoulder.x));
  const yaw = Math.atan2(dz, dx) * 0.75 + THREE.MathUtils.degToRad(calibration?.rotationOffsetDeg ?? 0);
  const targetRootQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0));
  garmentRoot.quaternion.slerp(targetRootQuat, 0.35);

  // Retarget arm & leg bones using 3D world landmarks when available
  const pts = worldLandmarks && worldLandmarks.length >= 29 ? worldLandmarks : normLandmarks;
  aimBoneTowards(boneMap.leftUpperArm, pts[11], pts[13], _down);
  aimBoneTowards(boneMap.leftLowerArm, pts[13], pts[15], _down);
  aimBoneTowards(boneMap.rightUpperArm, pts[12], pts[14], _down);
  aimBoneTowards(boneMap.rightLowerArm, pts[14], pts[16], _down);
  aimBoneTowards(boneMap.leftUpperLeg, pts[23], pts[25], _down);
  aimBoneTowards(boneMap.rightUpperLeg, pts[24], pts[26], _down);

  if (boneMap.spine && pts[23] && pts[24] && pts[11] && pts[12]) {
    const midHip = {
      x: (pts[23].x + pts[24].x) / 2,
      y: (pts[23].y + pts[24].y) / 2,
      z: (pts[23].z + pts[24].z) / 2,
    };
    const midShoulder = {
      x: (pts[11].x + pts[12].x) / 2,
      y: (pts[11].y + pts[12].y) / 2,
      z: (pts[11].z + pts[12].z) / 2,
    };
    aimBoneTowards(boneMap.spine, midHip, midShoulder, _up);
  }

  return true;
}

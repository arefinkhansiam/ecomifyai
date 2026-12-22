export type ArCategory = "eyewear" | "jewellery" | "clothing" | "furniture";

export type ArSubtype =
  | "glasses"
  | "sunglasses"
  | "ring"
  | "bracelet"
  | "watch"
  | "earrings"
  | "necklace"
  | "top"
  | "bottom"
  | "chair"
  | "sofa"
  | "table"
  | "bed"
  | "cabinet";

export type JobStatus =
  | "uploaded"
  | "queued"
  | "validating"
  | "preprocessing"
  | "generating"
  | "optimizing"
  | "validating_asset"
  | "ready_for_review"
  | "approved"
  | "published"
  | "failed"
  | "cancelled";

export type TrackingState =
  | "initializing"
  | "detecting"
  | "tracking"
  | "low_confidence"
  | "temporarily_lost"
  | "reacquiring"
  | "unavailable"
  | "stopped";

export type QualityProfile = "low" | "balanced" | "high";

export type CompatibilityState =
  | "supported"
  | "supported_with_limitations"
  | "permission_required"
  | "unsupported_browser"
  | "unsupported_graphics"
  | "low_performance"
  | "asset_unavailable"
  | "tracking_unavailable";

export interface DimensionsCm {
  width?: number;
  height?: number;
  depth?: number;
}

export interface EyewearMeasurements {
  frameWidthMm?: number;
  bridgeWidthMm?: number;
  templeLengthMm?: number;
  lensWidthMm?: number;
  offsetX?: number;
  offsetY?: number;
  depthOffset?: number;
  scale?: number;
  rotationDeg?: number;
  opacity?: number;
}

export interface JewelleryMeasurements {
  ringSizeMm?: number;
  finger?: "index" | "middle" | "ring" | "pinky";
  handSide?: "any" | "left" | "right";
  wristWidthMm?: number;
  earringSide?: "both" | "left" | "right";
  leftEarAnchor?: [number, number];
  rightEarAnchor?: [number, number];
  necklaceLengthRatio?: number;
  necklaceWidthRatio?: number;
  offsetX?: number;
  offsetY?: number;
  scale?: number;
  rotationDeg?: number;
  opacity?: number;
}

export interface ClothingAnchorsNorm {
  leftShoulder: [number, number];
  rightShoulder: [number, number];
  leftHip: [number, number];
  rightHip: [number, number];
  neck?: [number, number];
  leftArmpit?: [number, number];
  rightArmpit?: [number, number];
  leftSleeve?: [number, number];
  rightSleeve?: [number, number];
  leftWaist?: [number, number];
  rightWaist?: [number, number];
  fit?: number;
  garmentScale?: number;
  horizontalOffset?: number;
  verticalOffset?: number;
  rotation?: number;
  opacity?: number;
}

export interface ArCalibrationTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  offset2d?: [number, number];
  scale2d?: number;
}

export interface ArCalibrationProfile {
  id?: string;
  productId: string;
  assetVersionId?: string | null;
  category: ArCategory;
  subtype?: ArSubtype;
  anchorType: string;
  transform: ArCalibrationTransform;
  dimensionsCm?: DimensionsCm;
  eyewear?: EyewearMeasurements;
  jewellery?: JewelleryMeasurements;
  clothingAnchors?: ClothingAnchorsNorm;
  status: "draft" | "approved" | "published";
  versionNumber: number;
  updatedAt?: string;
}

export interface AssetValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
  severity: "error" | "warning" | "info";
}

export interface AssetValidationResult {
  valid: boolean;
  score: number;
  format: "glb" | "gltf" | "png" | "jpg" | "webp" | "unknown";
  fileSizeBytes: number;
  meshCount?: number;
  vertexCount?: number;
  triangleCount?: number;
  materialCount?: number;
  textureCount?: number;
  boundingBox?: {
    min: [number, number, number];
    max: [number, number, number];
    size: [number, number, number];
  };
  checks: AssetValidationCheck[];
}

export interface DeviceCapabilities {
  hasCameraApi: boolean;
  hasFrontCamera: boolean;
  hasBackCamera: boolean;
  hasWebGL: boolean;
  webglVersion: 1 | 2 | 0;
  maxTextureSize: number;
  hasWasm: boolean;
  hasWorkers: boolean;
  hasWebXRImmersiveAR: boolean;
  supportsQuickLook: boolean;
  supportsSceneViewer: boolean;
  deviceMemoryGb: number | null;
  hardwareConcurrency: number;
  devicePixelRatio: number;
  isSecureContext: boolean;
  recommendedProfile: QualityProfile;
}

export interface CategoryExperienceDecision {
  state: CompatibilityState;
  mode: "live_2d" | "ai_photo" | "fallback";
  reason: string;
}

export type ArAnalyticsEventType =
  | "product_viewed"
  | "tryon_button_clicked"
  | "tryon_started"
  | "camera_permission_granted"
  | "camera_permission_denied"
  | "tracking_initialized"
  | "asset_loaded"
  | "tryon_completed"
  | "variant_changed"
  | "tryon_failed"
  | "tryon_exited";

export const VALID_JOB_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  uploaded: ["queued", "validating", "failed", "cancelled"],
  queued: ["validating", "failed", "cancelled"],
  validating: ["preprocessing", "generating", "failed", "cancelled"],
  preprocessing: ["generating", "optimizing", "validating_asset", "failed", "cancelled"],
  generating: ["optimizing", "validating_asset", "failed", "cancelled"],
  optimizing: ["validating_asset", "failed", "cancelled"],
  validating_asset: ["ready_for_review", "failed", "cancelled"],
  ready_for_review: ["approved", "published", "failed"],
  approved: ["published", "ready_for_review"],
  published: ["ready_for_review"],
  failed: ["queued", "validating"],
  cancelled: ["queued"],
};

export function canTransitionJob(from: JobStatus, to: JobStatus): boolean {
  return VALID_JOB_TRANSITIONS[from]?.includes(to) ?? false;
}

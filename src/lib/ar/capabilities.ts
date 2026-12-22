import type {
  ArCategory,
  CategoryExperienceDecision,
  DeviceCapabilities,
  QualityProfile,
} from "./types";

function detectWebGL(): { hasWebGL: boolean; webglVersion: 1 | 2 | 0; maxTextureSize: number } {
  if (typeof document === "undefined") {
    return { hasWebGL: false, webglVersion: 0, maxTextureSize: 0 };
  }
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    if (gl2) {
      const maxTex = gl2.getParameter(gl2.MAX_TEXTURE_SIZE) || 4096;
      return { hasWebGL: true, webglVersion: 2, maxTextureSize: Number(maxTex) };
    }
    const gl1 = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (gl1 && "getParameter" in gl1) {
      const g = gl1 as WebGLRenderingContext;
      const maxTex = g.getParameter(g.MAX_TEXTURE_SIZE) || 2048;
      return { hasWebGL: true, webglVersion: 1, maxTextureSize: Number(maxTex) };
    }
  } catch {
    // WebGL context creation blocked or unsupported
  }
  return { hasWebGL: false, webglVersion: 0, maxTextureSize: 0 };
}

export async function detectDeviceCapabilities(): Promise<DeviceCapabilities> {
  const isSecureContext = typeof window !== "undefined" ? window.isSecureContext !== false : true;
  const hasCameraApi =
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === "function";

  let hasFrontCamera = hasCameraApi;
  let hasBackCamera = hasCameraApi;
  if (hasCameraApi && typeof navigator.mediaDevices.enumerateDevices === "function") {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === "videoinput");
      if (videoInputs.length > 0) {
        const labels = videoInputs.map((d) => d.label.toLowerCase());
        const hasLabeledCameras = labels.some((l) => l.length > 0);
        if (hasLabeledCameras) {
          hasFrontCamera = labels.some((l) => /front|user|facetime|integrated|webcam/.test(l)) || videoInputs.length >= 1;
          hasBackCamera = labels.some((l) => /back|rear|environment/.test(l)) || videoInputs.length > 1;
        }
      } else {
        hasFrontCamera = false;
        hasBackCamera = false;
      }
    } catch {
      // Permission not yet granted; retain optimistic camera API flag
    }
  }

  const { hasWebGL, webglVersion, maxTextureSize } = detectWebGL();
  const hasWasm = typeof WebAssembly === "object" && typeof WebAssembly.instantiate === "function";
  const hasWorkers = typeof Worker !== "undefined";

  const nav = typeof navigator !== "undefined" ? (navigator as unknown as { deviceMemory?: number; hardwareConcurrency?: number }) : {};
  const deviceMemoryGb = typeof nav.deviceMemory === "number" ? nav.deviceMemory : null;
  const hardwareConcurrency = typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : 4;
  const devicePixelRatio = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;

  let recommendedProfile: QualityProfile = "balanced";
  if ((deviceMemoryGb !== null && deviceMemoryGb <= 2) || hardwareConcurrency <= 2 || webglVersion === 1) {
    recommendedProfile = "low";
  } else if ((deviceMemoryGb === null || deviceMemoryGb >= 6) && hardwareConcurrency >= 6 && webglVersion === 2) {
    recommendedProfile = "high";
  }

  return {
    hasCameraApi,
    hasFrontCamera,
    hasBackCamera,
    hasWebGL,
    webglVersion,
    maxTextureSize,
    hasWasm,
    hasWorkers,
    hasWebXRImmersiveAR: false,
    supportsQuickLook: false,
    supportsSceneViewer: false,
    deviceMemoryGb,
    hardwareConcurrency,
    devicePixelRatio,
    isSecureContext,
    recommendedProfile,
  };
}

function isValidNormPoint(pt: unknown): pt is [number, number] {
  return (
    Array.isArray(pt) &&
    pt.length === 2 &&
    typeof pt[0] === "number" &&
    typeof pt[1] === "number" &&
    Number.isFinite(pt[0]) &&
    Number.isFinite(pt[1]) &&
    pt[0] >= 0 &&
    pt[0] <= 1 &&
    pt[1] >= 0 &&
    pt[1] <= 1
  );
}

export function validateClothingAnchors(anchors: unknown): boolean {
  if (!anchors || typeof anchors !== "object") return false;
  const a = anchors as Record<string, unknown>;
  if (
    !isValidNormPoint(a.leftShoulder) ||
    !isValidNormPoint(a.rightShoulder) ||
    !isValidNormPoint(a.leftHip) ||
    !isValidNormPoint(a.rightHip)
  ) {
    return false;
  }
  const shoulderSpan = Math.hypot(a.rightShoulder[0] - a.leftShoulder[0], a.rightShoulder[1] - a.leftShoulder[1]);
  const leftTorsoSpan = Math.hypot(a.leftHip[0] - a.leftShoulder[0], a.leftHip[1] - a.leftShoulder[1]);
  const rightTorsoSpan = Math.hypot(a.rightHip[0] - a.rightShoulder[0], a.rightHip[1] - a.rightShoulder[1]);
  return shoulderSpan > 0.02 && leftTorsoSpan > 0.02 && rightTorsoSpan > 0.02;
}

export function decideCategoryExperience(
  category: ArCategory,
  caps: DeviceCapabilities,
  assets: {
    hasImage: boolean;
    hasTransparentOverlay?: boolean;
    hasClothingAnchors?: boolean;
    liveEnabled?: boolean;
    aiEnabled?: boolean;
  },
): CategoryExperienceDecision {
  const aiAllowed = assets.aiEnabled !== false;
  const liveAllowed = assets.liveEnabled !== false;

  // Furniture is strictly AI Photo Try-On (room photo + AI placement)
  if (category === "furniture") {
    if (assets.hasImage && aiAllowed) {
      return {
        state: "supported",
        mode: "ai_photo",
        reason: "Upload or capture a room photo for AI furniture placement.",
      };
    }
    return {
      state: "asset_unavailable",
      mode: "fallback",
      reason: "No furniture reference image available.",
    };
  }

  if (!liveAllowed || !caps.isSecureContext || !caps.hasCameraApi || !caps.hasWasm) {
    if (assets.hasImage && aiAllowed) {
      return {
        state: "supported_with_limitations",
        mode: "ai_photo",
        reason: !liveAllowed
          ? "Live camera try-on is disabled for this product; AI photo try-on is available."
          : "Live camera tracking requires HTTPS, camera access, and WebAssembly; AI photo try-on is available.",
      };
    }
    return {
      state: "unsupported_browser",
      mode: "fallback",
      reason: "Live camera tracking requires a modern HTTPS browser with camera and WebAssembly support.",
    };
  }

  if (category === "eyewear" || category === "jewellery") {
    if (assets.hasTransparentOverlay !== false && assets.hasImage) {
      return {
        state: caps.recommendedProfile === "low" ? "supported_with_limitations" : "supported",
        mode: "live_2d",
        reason: `Live 2D ${category} camera tracking ready (AI photo try-on also available).`,
      };
    }
    if (assets.hasImage && aiAllowed) {
      return {
        state: "supported_with_limitations",
        mode: "ai_photo",
        reason: "Transparent overlay not configured for live camera; using AI photo try-on.",
      };
    }
    return {
      state: "asset_unavailable",
      mode: "fallback",
      reason: "No product asset available for try-on.",
    };
  }

  // Clothing: Live 2D Pose-tracked overlay when calibrated + WebGL2 available
  if (category === "clothing") {
    if (assets.hasImage && assets.hasClothingAnchors && caps.hasWebGL) {
      return {
        state: "supported_with_limitations",
        mode: "live_2d",
        reason: "Live 2D body-aligned garment overlay ready (AI photo try-on also available).",
      };
    }
    if (assets.hasImage && aiAllowed) {
      return {
        state: "supported_with_limitations",
        mode: "ai_photo",
        reason: !caps.hasWebGL
          ? "WebGL is unavailable for live garment warp; using AI photo try-on."
          : "Garment anchors not calibrated for live warp; using AI photo try-on.",
      };
    }
  }

  return {
    state: "asset_unavailable",
    mode: "fallback",
    reason: "No product image uploaded.",
  };
}

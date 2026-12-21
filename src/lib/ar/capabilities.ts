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

function detectQuickLookSupport(): boolean {
  if (typeof document === "undefined") return false;
  const a = document.createElement("a");
  return typeof a.relList?.supports === "function" && a.relList.supports("ar");
}

function detectSceneViewerSupport(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent);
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

  let hasWebXRImmersiveAR = false;
  if (typeof navigator !== "undefined" && "xr" in navigator) {
    try {
      const xr = (navigator as unknown as { xr?: { isSessionSupported?: (m: string) => Promise<boolean> } }).xr;
      if (xr?.isSessionSupported) {
        hasWebXRImmersiveAR = await xr.isSessionSupported("immersive-ar");
      }
    } catch {
      hasWebXRImmersiveAR = false;
    }
  }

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
    hasWebXRImmersiveAR,
    supportsQuickLook: detectQuickLookSupport(),
    supportsSceneViewer: detectSceneViewerSupport(),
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
    hasGlb: boolean;
    hasUsdz: boolean;
    hasImage: boolean;
    hasClothingAnchors?: boolean;
    hasRiggedGlb?: boolean;
  },
): CategoryExperienceDecision {
  if (!caps.hasWebGL) {
    if (category === "clothing" && assets.hasImage) {
      return {
        state: "supported_with_limitations",
        mode: "ai_photo",
        reason: "WebGL is unavailable on this browser; using photo-based AI try-on.",
      };
    }
    return {
      state: "unsupported_graphics",
      mode: "fallback",
      reason: "WebGL graphics acceleration is unavailable in this browser.",
    };
  }

  if (category === "furniture") {
    if (!assets.hasGlb && !assets.hasUsdz) {
      return {
        state: assets.hasImage ? "supported_with_limitations" : "asset_unavailable",
        mode: assets.hasImage ? "ai_photo" : "fallback",
        reason: assets.hasImage
          ? "No 3D model uploaded yet; falling back to room photo placement."
          : "No furniture asset available.",
      };
    }
    if (caps.hasWebXRImmersiveAR || caps.supportsQuickLook || caps.supportsSceneViewer) {
      return {
        state: "supported",
        mode: "model_viewer_ar",
        reason: "3D viewer and native mobile AR placement supported.",
      };
    }
    return {
      state: "supported_with_limitations",
      mode: "model_viewer_3d",
      reason: "Interactive 3D inspection supported; native AR room placement requires a supported mobile browser.",
    };
  }

  if (!caps.isSecureContext || !caps.hasCameraApi || !caps.hasWasm) {
    if (assets.hasImage) {
      return {
        state: "supported_with_limitations",
        mode: "ai_photo",
        reason: "Live camera tracking requires HTTPS, camera access, and WebAssembly; photo upload mode is available.",
      };
    }
    return {
      state: "unsupported_browser",
      mode: "fallback",
      reason: "Camera tracking requires a modern HTTPS browser with WebAssembly support.",
    };
  }

  if (category === "eyewear" || category === "jewellery") {
    if (assets.hasGlb) {
      return {
        state: caps.recommendedProfile === "low" ? "supported_with_limitations" : "supported",
        mode: "live_3d",
        reason: "Real-time 3D tracking and WebGL rendering ready.",
      };
    }
    if (assets.hasImage) {
      return {
        state: "supported_with_limitations",
        mode: "live_2d",
        reason: "Using 2D transparent overlay tracking (upload a GLB model for full 3D rotation).",
      };
    }
    return {
      state: "asset_unavailable",
      mode: "fallback",
      reason: "No product asset available for try-on.",
    };
  }

  // Clothing deterministic priority:
  // Priority 1: Valid 2D calibration anchors -> Mode A: Real-Time 2D Live AR
  if (assets.hasImage && assets.hasClothingAnchors) {
    return {
      state: "supported_with_limitations",
      mode: "live_2d",
      reason: "Mode A: Live body-aligned 2D garment overlay ready (AI photo try-on also available).",
    };
  }
  // Priority 2: Compatible rigged GLB -> 3D Clothing Engine
  if (assets.hasGlb && assets.hasRiggedGlb) {
    return {
      state: caps.recommendedProfile === "low" ? "supported_with_limitations" : "supported",
      mode: "live_3d",
      reason: "Priority 2: Rigged 3D garment model ready for live pose tracking.",
    };
  }
  // Priority 3: Mode B AI Photo Try-On fallback
  if (assets.hasImage) {
    return {
      state: "supported_with_limitations",
      mode: "ai_photo",
      reason: "Garment landmarks not calibrated for live warp; using Mode B AI photo try-on.",
    };
  }
  return {
    state: "asset_unavailable",
    mode: "fallback",
    reason: "No garment image uploaded.",
  };
}

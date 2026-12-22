import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { validateGlbBuffer, validateImageMetadata } from "../validation";
import { decideCategoryExperience, validateClothingAnchors } from "../capabilities";
import { applyClothingAdjustmentsToAnchors, buildTryOnItManifest, resolveCategory } from "../runtime-adapter";
import { normalizeAssetUnits } from "../unit-normalization";
import {
  alignObjectToSurface,
  computeFurnitureScaleFromDimensions,
  getDefaultPlacementProfile,
  transitionPlacementState,
} from "../furniture-alignment";
import { canTransitionJob, type DeviceCapabilities } from "../types";
import { isValidShopDomain, signState, verifyState } from "@/lib/shopify-helpers.server";
import { signWorkerPayload, verifyWorkerCallbackSignature } from "@/lib/worker-crypto.server";
import { validateClothingGlbBuffer } from "../clothing-rig";
import { BodyLandmarkSmoother, retargetPoseToGarment } from "../pose-retargeter";
import {
  analyzeRgbaBuffer,
  inferCategoryFromFilename,
  removeUniformBackgroundRgba,
  suggestInitialCalibration,
} from "../auto-pipeline";

function makeMinimalValidGlb(): ArrayBuffer {
  const gltfJson = JSON.stringify({
    asset: { version: "2.0" },
    meshes: [
      {
        primitives: [
          {
            attributes: { POSITION: 0, NORMAL: 1 },
          },
        ],
      },
    ],
    materials: [{ name: "DefaultMat" }],
    accessors: [
      { count: 3, min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5], type: "VEC3", componentType: 5126 },
      { count: 3, type: "VEC3", componentType: 5126 },
    ],
  });
  const enc = new TextEncoder().encode(gltfJson);
  const pad = (4 - (enc.length % 4)) % 4;
  const chunkLen = enc.length + pad;
  const totalLen = 20 + chunkLen;
  const buf = new ArrayBuffer(totalLen);
  const view = new DataView(buf);
  view.setUint32(0, 0x46546c67, true); // glTF
  view.setUint32(4, 2, true); // version 2
  view.setUint32(8, totalLen, true);
  view.setUint32(12, chunkLen, true);
  view.setUint32(16, 0x4e4f534a, true); // JSON
  new Uint8Array(buf, 20, enc.length).set(enc);
  for (let i = 0; i < pad; i++) new Uint8Array(buf, 20 + enc.length + i, 1)[0] = 0x20;
  return buf;
}

const FULL_CAPS: DeviceCapabilities = {
  hasCameraApi: true,
  hasFrontCamera: true,
  hasBackCamera: true,
  hasWebGL: true,
  webglVersion: 2,
  maxTextureSize: 4096,
  hasWasm: true,
  hasWorkers: true,
  hasWebXRImmersiveAR: true,
  supportsQuickLook: false,
  supportsSceneViewer: true,
  deviceMemoryGb: 8,
  hardwareConcurrency: 8,
  devicePixelRatio: 2,
  isSecureContext: true,
  recommendedProfile: "high",
};

describe("Easibie AR Validation", () => {
  it("validates a proper GLB v2 binary buffer", () => {
    const res = validateGlbBuffer(makeMinimalValidGlb(), "eyewear");
    expect(res.valid).toBe(true);
    expect(res.meshCount).toBe(1);
    expect(res.vertexCount).toBe(3);
    expect(res.triangleCount).toBe(1);
    expect(res.score).toBe(100);
  });

  it("rejects corrupted/non-GLB buffers", () => {
    const bad = new ArrayBuffer(32);
    const res = validateGlbBuffer(bad, "furniture");
    expect(res.valid).toBe(false);
    expect(res.score).toBe(0);
  });

  it("validates image dimensions and rejects tiny images", () => {
    const ok = validateImageMetadata({ mimeType: "image/png", sizeBytes: 1024 * 500, width: 1024, height: 1024 });
    expect(ok.valid).toBe(true);
    expect(ok.score).toBe(100);

    const tooSmall = validateImageMetadata({ mimeType: "image/jpeg", sizeBytes: 50_000, width: 120, height: 120 });
    expect(tooSmall.valid).toBe(false);
  });
});

describe("Category Resolution & Capability Engine", () => {
  it("resolves legacy and canonical categories accurately", () => {
    expect(resolveCategory("eyewear", "sunglasses")).toEqual({ category: "eyewear", subtype: "sunglasses" });
    expect(resolveCategory("fashion", "top")).toEqual({ category: "clothing", subtype: "top" });
    expect(resolveCategory("jewelry", "ring")).toEqual({ category: "jewellery", subtype: "ring" });
    expect(resolveCategory("furniture", "sofa")).toEqual({ category: "furniture", subtype: "sofa" });
  });

  it("selects live_3d when eyewear has GLB and full capabilities", () => {
    const dec = decideCategoryExperience("eyewear", FULL_CAPS, {
      hasGlb: true,
      hasUsdz: false,
      hasImage: true,
    });
    expect(dec.mode).toBe("live_3d");
    expect(dec.state).toBe("supported");
  });

  it("falls back to ai_photo for clothing without 4-point anchors", () => {
    const dec = decideCategoryExperience("clothing", FULL_CAPS, {
      hasGlb: false,
      hasUsdz: false,
      hasImage: true,
      hasClothingAnchors: false,
    });
    expect(dec.mode).toBe("ai_photo");
  });

  it("selects model_viewer_ar for furniture with GLB on WebXR/SceneViewer devices", () => {
    const dec = decideCategoryExperience("furniture", FULL_CAPS, {
      hasGlb: true,
      hasUsdz: false,
      hasImage: true,
    });
    expect(dec.mode).toBe("model_viewer_ar");
  });
});

describe("TryOnIt Manifest Adapter", () => {
  it("maps 3D eyewear with calibration transform", () => {
    const m = buildTryOnItManifest({
      id: "11111111-1111-4111-8111-111111111111",
      name: "Aviator Gold",
      category: "eyewear",
      subtype: "sunglasses",
      glbUrl: "https://example.com/aviator.glb",
      calibration: {
        productId: "11111111-1111-4111-8111-111111111111",
        category: "eyewear",
        anchorType: "noseBridge",
        transform: { position: [0, 1, 0], rotation: [0, 0, 0], scale: [1.05, 1.05, 1.05] },
        status: "published",
        versionNumber: 1,
      },
    });
    expect(m?.type).toBe("glasses");
  });

  it("maps ring to 3D ring manifest with finger & size", () => {
    const m = buildTryOnItManifest({
      id: "22222222-2222-4222-8222-222222222222",
      name: "Solitaire Ring",
      category: "jewellery",
      subtype: "ring",
      glbUrl: "https://example.com/ring.glb",
    });
    expect(m?.type).toBe("ring");
  });
});

describe("Job State Machine", () => {
  it("enforces valid transitions and rejects invalid jumps", () => {
    expect(canTransitionJob("uploaded", "queued")).toBe(true);
    expect(canTransitionJob("queued", "validating")).toBe(true);
    expect(canTransitionJob("uploaded", "published")).toBe(false);
    expect(canTransitionJob("failed", "queued")).toBe(true);
    expect(canTransitionJob("published", "failed")).toBe(false);
  });
});

describe("Image & GLB Validation Edge Cases", () => {
  it("rejects unsupported image MIME types", () => {
    const res = validateImageMetadata({ mimeType: "image/gif", sizeBytes: 100_000, width: 1000, height: 1000 });
    expect(res.valid).toBe(false);
  });

  it("rejects oversized image uploads over 15MB", () => {
    const res = validateImageMetadata({ mimeType: "image/png", sizeBytes: 20 * 1024 * 1024, width: 1024, height: 1024 });
    expect(res.valid).toBe(false);
  });
});

describe("Shopify OAuth & Domain Helpers", () => {
  it("validates myshopify.com domains and rejects custom domains", () => {
    expect(isValidShopDomain("easibie-demo.myshopify.com")).toBe(true);
    expect(isValidShopDomain("evil.com")).toBe(false);
    expect(isValidShopDomain("demo.myshopify.com/admin")).toBe(false);
  });

  it("signs and verifies OAuth state tokens and rejects tampering", () => {
    process.env.SHOPIFY_API_SECRET = "test_shopify_secret_123";
    const state = signState("user-123", "nonce-abc");
    expect(verifyState(state)).toEqual({ userId: "user-123", nonce: "nonce-abc" });
    expect(verifyState(state.replace("user-123", "user-999"))).toBeNull();
  });
});

describe("All 4 Categories Capability & Manifest Matrix", () => {
  it("maps 2D eyewear PNG to face.overlay2d and earrings/necklace to jewellery manifests", () => {
    const eyewear2d = buildTryOnItManifest({
      id: "44444444-4444-4444-8444-444444444444",
      name: "Clear Frame 2D",
      category: "eyewear",
      subtype: "glasses",
      imageUrl: "https://example.com/glasses.png",
    });
    expect(eyewear2d?.type).toBe("face.overlay2d");

    const earrings = buildTryOnItManifest({
      id: "55555555-5555-4555-8555-555555555555",
      name: "Pearl Drops",
      category: "jewellery",
      subtype: "earrings",
      glbUrl: "https://example.com/earrings.glb",
    });
    expect(earrings?.type).toBe("earrings");

    const necklace = buildTryOnItManifest({
      id: "66666666-6666-4666-8666-666666666666",
      name: "Gold Chain",
      category: "jewellery",
      subtype: "necklace",
      imageUrl: "https://example.com/necklace.png",
    });
    expect(necklace?.type).toBe("face.overlay2d");
    if (necklace?.type === "face.overlay2d") {
      expect(necklace.anchor).toBe("chin");
    }

    const bracelet = buildTryOnItManifest({
      id: "77777777-7777-4777-8777-777777777777",
      name: "Silver Cuff",
      category: "jewellery",
      subtype: "bracelet",
      glbUrl: "https://example.com/bracelet.glb",
    });
    expect(bracelet?.type).toBe("watch");
  });

  it("falls back to interactive 3D viewer on desktop browsers without WebXR/SceneViewer", () => {
    const desktopCaps: DeviceCapabilities = {
      ...FULL_CAPS,
      hasWebXRImmersiveAR: false,
      supportsSceneViewer: false,
      supportsQuickLook: false,
    };
    const dec = decideCategoryExperience("furniture", desktopCaps, {
      hasGlb: true,
      hasUsdz: false,
      hasImage: true,
    });
    expect(dec.mode).toBe("model_viewer_3d");
    expect(dec.state).toBe("supported_with_limitations");
  });
});

function makeStudioProductRgba(w: number, h: number, box: { x0: number; y0: number; x1: number; y1: number }): Uint8ClampedArray {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const inFg = x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
      // White studio background (252,252,252), dark product silhouette (30,60,120)
      data[i] = inFg ? 30 : 252;
      data[i + 1] = inFg ? 60 : 252;
      data[i + 2] = inFg ? 120 : 252;
      data[i + 3] = 255;
    }
  }
  return data;
}

describe("Automatic Image-to-AR Pipeline (All 4 Categories)", () => {
  it("processes eyewear photo -> removes studio BG, detects eyewear, suggests noseBridge calibration & builds manifest", () => {
    const det = inferCategoryFromFilename("aviator-sunglasses-front.jpg", 1000, 500);
    expect(det.category).toBe("eyewear");
    expect(det.subtype).toBe("sunglasses");

    const rgba = makeStudioProductRgba(64, 64, { x0: 10, y0: 20, x1: 53, y1: 42 });
    const analysis = analyzeRgbaBuffer(rgba, 64, 64);
    expect(analysis.hasUniformBackground).toBe(true);

    const cut = removeUniformBackgroundRgba(rgba, 64, 64, analysis.estimatedBgRgb);
    expect(cut.removedRatio).toBeGreaterThan(0.5);
    expect(cut.rgba[(30 * 64 + 30) * 4 + 3]).toBe(255); // center stays opaque
    expect(cut.rgba[3]).toBe(0); // corner becomes transparent

    const sug = suggestInitialCalibration({
      category: det.category,
      subtype: det.subtype,
      foregroundBox: analysis.foregroundBox,
    });
    expect(sug.readyFor2dLiveAr).toBe(true);
    expect(sug.anchorType).toBe("noseBridge");

    const manifest = buildTryOnItManifest({
      id: "88888888-8888-4888-8888-888888888888",
      name: "Aviator Sunglasses",
      category: "eyewear",
      subtype: "sunglasses",
      imageUrl: "https://example.com/aviator-ar.png",
      calibration: {
        productId: "88888888-8888-4888-8888-888888888888",
        category: "eyewear",
        anchorType: sug.anchorType,
        transform: sug.transform,
        status: "published",
        versionNumber: 1,
      },
    });
    expect(manifest?.type).toBe("face.overlay2d");
  });

  it("processes jewellery photo -> detects ring/earrings and assigns category-specific anchors", () => {
    const det = inferCategoryFromFilename("diamond-solitaire-ring.png", 800, 800);
    expect(det.category).toBe("jewellery");
    expect(det.subtype).toBe("ring");

    const rgba = makeStudioProductRgba(64, 64, { x0: 20, y0: 20, x1: 44, y1: 44 });
    const analysis = analyzeRgbaBuffer(rgba, 64, 64);
    const sug = suggestInitialCalibration({
      category: det.category,
      subtype: det.subtype,
      foregroundBox: analysis.foregroundBox,
    });
    expect(sug.anchorType).toBe("ringFinger");
    expect(sug.requiresGlbFor3dAr).toBe(true);
  });

  it("processes clothing photo -> removes BG, auto-places 4-point shoulder/hip anchors & builds clothing.top manifest", () => {
    const det = inferCategoryFromFilename("sky-blue-tshirt.jpg", 1000, 1000);
    expect(det.category).toBe("clothing");
    expect(det.subtype).toBe("top");

    const rgba = makeStudioProductRgba(64, 64, { x0: 12, y0: 8, x1: 52, y1: 56 });
    const analysis = analyzeRgbaBuffer(rgba, 64, 64);
    const sug = suggestInitialCalibration({
      category: det.category,
      subtype: det.subtype,
      foregroundBox: analysis.foregroundBox,
    });
    expect(sug.readyFor2dLiveAr).toBe(true);
    expect(sug.clothingAnchors).toBeDefined();

    const manifest = buildTryOnItManifest({
      id: "99999999-9999-4999-8999-999999999999",
      name: "Sky Blue T-Shirt",
      category: "clothing",
      subtype: "top",
      imageUrl: "https://example.com/tshirt-ar.png",
      calibration: {
        productId: "99999999-9999-4999-8999-999999999999",
        category: "clothing",
        anchorType: "torso",
        transform: sug.transform,
        clothingAnchors: sug.clothingAnchors,
        status: "published",
        versionNumber: 1,
      },
    });
    expect(manifest?.type).toBe("clothing.top");
  });

  it("processes furniture photo -> honestly requires GLB + dimensions instead of faking 3D from 2D", () => {
    const det = inferCategoryFromFilename("boucle-armchair.jpg", 1000, 1000);
    expect(det.category).toBe("furniture");
    expect(det.subtype).toBe("chair");

    const rgba = makeStudioProductRgba(64, 64, { x0: 10, y0: 10, x1: 54, y1: 54 });
    const analysis = analyzeRgbaBuffer(rgba, 64, 64);
    const sug = suggestInitialCalibration({
      category: det.category,
      subtype: det.subtype,
      foregroundBox: analysis.foregroundBox,
      hasGlb: false,
    });
    expect(sug.readyFor2dLiveAr).toBe(false);
    expect(sug.requiresGlbFor3dAr).toBe(true);
  });
});

describe("GPU Worker Callback HMAC Verification", () => {
  it("accepts a valid HMAC-SHA256 worker callback signature and rejects tampered payloads", () => {
    const secret = "worker_secret_token_test";
    const body = JSON.stringify({ jobId: "11111111-1111-4111-8111-111111111111", status: "completed" });
    const sig = signWorkerPayload(body, secret);

    expect(verifyWorkerCallbackSignature(body, sig, secret)).toBe(true);
    expect(verifyWorkerCallbackSignature(body + " ", sig, secret)).toBe(false);
    expect(verifyWorkerCallbackSignature(body, "deadbeef", secret)).toBe(false);
    expect(verifyWorkerCallbackSignature(body, sig, undefined)).toBe(false);
  });
});

describe("Three.js 2.5D GLB Export & Validation", () => {
  it("exports a real binary glTF 2.0 GLB via GLTFExporter that passes validateGlbBuffer", async () => {
    if (typeof globalThis.FileReader === "undefined") {
      (globalThis as any).FileReader = class {
        result: ArrayBuffer | null = null;
        onloadend: (() => void) | null = null;
        onload: (() => void) | null = null;
        readAsArrayBuffer(blob: Blob) {
          blob.arrayBuffer().then((buf) => {
            this.result = buf;
            this.onload?.();
            this.onloadend?.();
          });
        }
      };
    }
    const group = new THREE.Group();
    const geom = new THREE.PlaneGeometry(0.14, 0.05, 4, 4);
    const mat = new THREE.MeshStandardMaterial({ color: 0x155eef, roughness: 0.5 });
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(geom, mat);
      m.position.z = (i - 1) * 0.002;
      group.add(m);
    }
    const exporter = new GLTFExporter();
    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      exporter.parse(
        group,
        (res) => {
          if (res instanceof ArrayBuffer) resolve(res);
          else reject(new Error("Expected binary ArrayBuffer"));
        },
        (err) => reject(err),
        { binary: true },
      );
    });
    const validation = validateGlbBuffer(buffer, "eyewear");
    expect(validation.valid).toBe(true);
    expect(validation.meshCount).toBeGreaterThanOrEqual(1);
    expect(validation.triangleCount).toBeGreaterThan(0);
    expect(validation.score).toBeGreaterThanOrEqual(80);
  });
});

function makeRiggedClothingGlb(): ArrayBuffer {
  const gltfJson = JSON.stringify({
    asset: { version: "2.0" },
    nodes: [
      { name: "Hips" },
      { name: "Spine" },
      { name: "Chest" },
      { name: "LeftArm" },
      { name: "RightArm" },
    ],
    skins: [{ joints: [0, 1, 2, 3, 4], name: "GarmentArmature" }],
    meshes: [
      {
        primitives: [
          {
            attributes: { POSITION: 0, NORMAL: 1, JOINTS_0: 2, WEIGHTS_0: 3 },
          },
        ],
      },
    ],
    materials: [{ name: "CottonMat" }],
    accessors: [
      { count: 3, min: [-0.5, -0.5, -0.1], max: [0.5, 0.5, 0.1], type: "VEC3", componentType: 5126 },
      { count: 3, type: "VEC3", componentType: 5126 },
      { count: 3, type: "VEC4", componentType: 5123 },
      { count: 3, type: "VEC4", componentType: 5126 },
    ],
  });
  const enc = new TextEncoder().encode(gltfJson);
  const pad = (4 - (enc.length % 4)) % 4;
  const chunkLen = enc.length + pad;
  const totalLen = 20 + chunkLen;
  const buf = new ArrayBuffer(totalLen);
  const view = new DataView(buf);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, totalLen, true);
  view.setUint32(12, chunkLen, true);
  view.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(buf, 20, enc.length).set(enc);
  for (let i = 0; i < pad; i++) new Uint8Array(buf, 20 + enc.length + i, 1)[0] = 0x20;
  return buf;
}

describe("Clothing Rig Classification & Pose Retargeter", () => {
  it("classifies a rigged GLB with humanoid bones as RIGGED_COMPATIBLE", () => {
    const rep = validateClothingGlbBuffer(makeRiggedClothingGlb());
    expect(rep.classification).toBe("RIGGED_COMPATIBLE");
    expect(rep.hasSkeleton).toBe(true);
    expect(rep.hasSkinWeights).toBe(true);
    expect(rep.boneCount).toBe(5);
    expect(rep.mappedBones.hips).toBe("Hips");
    expect(rep.mappedBones.leftUpperArm).toBe("LeftArm");
  });

  it("classifies a static GLB without skins/weights as STATIC_MESH", () => {
    const rep = validateClothingGlbBuffer(makeMinimalValidGlb());
    expect(rep.classification).toBe("STATIC_MESH");
    expect(rep.hasSkeleton).toBe(false);
  });

  it("classifies corrupted bytes as INVALID_ASSET", () => {
    const rep = validateClothingGlbBuffer(new ArrayBuffer(16));
    expect(rep.classification).toBe("INVALID_ASSET");
  });

  it("smooths landmarks and retargets pose onto Three.js garment root and bones", () => {
    const smoother = new BodyLandmarkSmoother(0.5);
    const pts = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 0.9 }));
    pts[11] = { x: 0.65, y: 0.3, z: -0.05, visibility: 0.95 };
    pts[12] = { x: 0.35, y: 0.3, z: 0.05, visibility: 0.95 };
    pts[13] = { x: 0.72, y: 0.48, z: -0.04, visibility: 0.9 };
    pts[14] = { x: 0.28, y: 0.48, z: 0.04, visibility: 0.9 };
    pts[15] = { x: 0.75, y: 0.65, z: -0.02, visibility: 0.9 };
    pts[16] = { x: 0.25, y: 0.65, z: 0.02, visibility: 0.9 };
    pts[23] = { x: 0.6, y: 0.7, z: 0, visibility: 0.95 };
    pts[24] = { x: 0.4, y: 0.7, z: 0, visibility: 0.95 };

    const smoothed = smoother.smooth(pts);
    const root = new THREE.Group();
    const lArm = new THREE.Bone();
    const rArm = new THREE.Bone();
    root.add(lArm, rArm);
    const cam = new THREE.PerspectiveCamera(45, 16 / 9, 0.05, 50);
    cam.position.set(0, 0, 2.2);

    const ok = retargetPoseToGarment({
      garmentRoot: root,
      boneMap: { leftUpperArm: lArm, rightUpperArm: rArm },
      normLandmarks: smoothed,
      viewportWidth: 1280,
      viewportHeight: 720,
      camera: cam,
    });
    expect(ok).toBe(true);
    expect(root.scale.x).toBeGreaterThan(0.25);
  });
});

describe("Capability Fallbacks", () => {
  it("marks live eyewear unavailable when camera API or WebGL is absent", () => {
    const noCam: DeviceCapabilities = { ...FULL_CAPS, hasCameraApi: false, hasWebGL: false };
    const dec = decideCategoryExperience("eyewear", noCam, { hasGlb: true, hasUsdz: false, hasImage: true });
    expect(dec.mode).toBe("fallback");
    expect(["unsupported_graphics", "unsupported_browser"]).toContain(dec.state);
  });

  it("builds clothing.top live 2D manifest when 4-point anchors are provided", () => {
    const m = buildTryOnItManifest({
      id: "33333333-3333-4333-8333-333333333333",
      name: "Classic Tee",
      category: "clothing",
      subtype: "top",
      imageUrl: "https://example.com/tee.png",
      calibration: {
        productId: "33333333-3333-4333-8333-333333333333",
        category: "clothing",
        anchorType: "torso",
        transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
        clothingAnchors: {
          leftShoulder: [0.25, 0.15],
          rightShoulder: [0.75, 0.15],
          leftHip: [0.3, 0.85],
          rightHip: [0.7, 0.85],
        },
        status: "published",
        versionNumber: 1,
      },
    });
    expect(m?.type).toBe("clothing.top");
  });
});

describe("Clothing Mode A Live 2D Priority & Anchor Calibration", () => {
  it("validates 4-point clothing anchors and rejects incomplete/degenerate anchors", () => {
    expect(
      validateClothingAnchors({
        leftShoulder: [0.28, 0.22],
        rightShoulder: [0.72, 0.22],
        leftHip: [0.3, 0.78],
        rightHip: [0.7, 0.78],
      }),
    ).toBe(true);

    expect(validateClothingAnchors(null)).toBe(false);
    expect(validateClothingAnchors({ leftShoulder: [0.28, 0.22] })).toBe(false);
    expect(
      validateClothingAnchors({
        leftShoulder: [0.5, 0.5],
        rightShoulder: [0.5, 0.5],
        leftHip: [0.5, 0.5],
        rightHip: [0.5, 0.5],
      }),
    ).toBe(false);
    expect(
      validateClothingAnchors({
        leftShoulder: [-0.2, 0.2],
        rightShoulder: [0.8, 0.2],
        leftHip: [0.3, 0.8],
        rightHip: [0.7, 0.8],
      }),
    ).toBe(false);
  });

  it("enforces deterministic priority: Mode A Live 2D -> Priority 2 Rigged 3D -> Mode B AI Photo", () => {
    const p1 = decideCategoryExperience("clothing", FULL_CAPS, {
      hasGlb: false,
      hasUsdz: false,
      hasImage: true,
      hasClothingAnchors: true,
    });
    expect(p1.mode).toBe("live_2d");

    const p1Over3d = decideCategoryExperience("clothing", FULL_CAPS, {
      hasGlb: true,
      hasUsdz: false,
      hasImage: true,
      hasClothingAnchors: true,
      hasRiggedGlb: true,
    });
    expect(p1Over3d.mode).toBe("live_2d");

    const p2 = decideCategoryExperience("clothing", FULL_CAPS, {
      hasGlb: true,
      hasUsdz: false,
      hasImage: true,
      hasClothingAnchors: false,
      hasRiggedGlb: true,
    });
    expect(p2.mode).toBe("live_3d");

    const p3 = decideCategoryExperience("clothing", FULL_CAPS, {
      hasGlb: false,
      hasUsdz: false,
      hasImage: true,
      hasClothingAnchors: false,
    });
    expect(p3.mode).toBe("ai_photo");
    expect(p3.reason).toMatch(/Mode B/i);
  });

  it("applies garmentScale, horizontalOffset, verticalOffset, and rotation to anchors", () => {
    const adjusted = applyClothingAdjustmentsToAnchors({
      leftShoulder: [0.3, 0.2],
      rightShoulder: [0.7, 0.2],
      leftHip: [0.3, 0.8],
      rightHip: [0.7, 0.8],
      garmentScale: 1.2,
      horizontalOffset: 0.05,
      verticalOffset: -0.04,
      rotation: 5,
    });
    expect(adjusted.leftShoulder[0]).not.toBe(0.3);
    expect(adjusted.rightShoulder[0]).toBeGreaterThan(0.7);
    expect(adjusted.leftShoulder[1]).toBeLessThan(0.2);
    for (const pt of [adjusted.leftShoulder, adjusted.rightShoulder, adjusted.leftHip, adjusted.rightHip]) {
      expect(pt[0]).toBeGreaterThanOrEqual(0);
      expect(pt[0]).toBeLessThanOrEqual(1);
      expect(pt[1]).toBeGreaterThanOrEqual(0);
      expect(pt[1]).toBeLessThanOrEqual(1);
    }
  });
});

describe("Unit Normalization for Eyewear & Jewellery", () => {
  it("converts meter-authored eyewear GLB (0.14 m) to millimeters (1000x) without warning", () => {
    const res = normalizeAssetUnits({
      category: "eyewear",
      subtype: "sunglasses",
      boundingBoxSize: [0.14, 0.05, 0.14],
      eyewear: { frameWidthMm: 140 },
    });
    expect(res.detectedUnit).toBe("m");
    expect(res.targetUnit).toBe("mm");
    expect(res.unitScaleFactor).toBe(1000);
    expect(res.normalizedExtent?.[0]).toBeCloseTo(140, 1);
    expect(res.warnings).toHaveLength(0);
  });

  it("keeps millimeter-authored eyewear GLB (140 mm) at 1x and prevents duplicate conversion", () => {
    const res = normalizeAssetUnits({
      category: "eyewear",
      boundingBoxSize: [140, 50, 145],
    });
    expect(res.detectedUnit).toBe("mm");
    expect(res.unitScaleFactor).toBe(1);

    const dup = normalizeAssetUnits({
      category: "eyewear",
      boundingBoxSize: [140, 50, 145],
      alreadyNormalized: true,
    });
    expect(dup.unitScaleFactor).toBe(1);
    expect(dup.alreadyNormalized).toBe(true);
  });

  it("normalizes meter-authored ring (0.02 m) and cm-authored watch (4.5 cm) to mm", () => {
    const ring = normalizeAssetUnits({
      category: "jewellery",
      subtype: "ring",
      boundingBoxSize: [0.02, 0.02, 0.008],
      jewellery: { ringSizeMm: 19 },
    });
    expect(ring.detectedUnit).toBe("m");
    expect(ring.unitScaleFactor).toBe(1000);

    const watch = normalizeAssetUnits({
      category: "jewellery",
      subtype: "watch",
      boundingBoxSize: [4.5, 4.5, 1.2],
      jewellery: { wristWidthMm: 55 },
    });
    expect(watch.detectedUnit).toBe("cm");
    expect(watch.unitScaleFactor).toBe(10);
  });

  it("applies unitScaleFactor to TryOnIt 3D manifests for glasses and rings", () => {
    const glassesManifest = buildTryOnItManifest({
      id: "44444444-4444-4444-8444-444444444444",
      name: "Aviator Shades",
      category: "eyewear",
      subtype: "sunglasses",
      glbUrl: "https://example.com/aviator.glb",
      calibration: {
        productId: "44444444-4444-4444-8444-444444444444",
        category: "eyewear",
        anchorType: "noseBridge",
        transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
        unitScaleFactor: 1000,
        status: "published",
        versionNumber: 1,
      },
    }) as any;
    expect(glassesManifest.type).toBe("glasses");
    expect(glassesManifest.transform.scale).toEqual([1000, 1000, 1000]);
  });
});

describe("Furniture Ground-Level Alignment & Placement Profiles", () => {
  it("shifts center-origin furniture upward so bounding-box min.y touches y = 0", () => {
    const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.8));
    // BoxGeometry is centered at origin: y in [-0.45, +0.45]
    const aligned = alignObjectToSurface(boxMesh);
    expect(aligned.minY).toBeCloseTo(-0.45, 4);
    expect(aligned.offsetY).toBeCloseTo(0.45, 4);
    const afterBox = new THREE.Box3().setFromObject(boxMesh);
    expect(afterBox.min.y).toBeCloseTo(0, 4);
  });

  it("computes furniture scale from merchant dimensionsCm and selects surface profile for lamps", () => {
    const scale = computeFurnitureScaleFromDimensions([0.4, 0.45, 0.4], {
      width: 80,
      height: 90,
      depth: 80,
    });
    expect(scale).toBeCloseTo(2, 3);
    expect(getDefaultPlacementProfile("lamp")).toBe("surface");
    expect(getDefaultPlacementProfile("chair")).toBe("floor");
  });

  it("keeps bottom-origin furniture GLBs at offsetY = 0 without sinking or floating", () => {
    const geo = new THREE.BoxGeometry(0.8, 0.9, 0.8);
    geo.translate(0, 0.45, 0); // bottom-origin: y in [0, 0.9]
    const mesh = new THREE.Mesh(geo);
    const aligned = alignObjectToSurface(mesh);
    expect(aligned.minY).toBeCloseTo(0, 4);
    expect(aligned.offsetY).toBeCloseTo(0, 4);
    const afterBox = new THREE.Box3().setFromObject(mesh);
    expect(afterBox.min.y).toBeCloseTo(0, 4);
  });

  it("enforces deterministic WebXR tap-to-place and lock state transitions", () => {
    let s = transitionPlacementState("idle", "START_SCAN");
    expect(s).toBe("scanning");
    // Cannot lock before placing
    expect(transitionPlacementState(s, "CONFIRM_LOCK")).toBe("scanning");
    s = transitionPlacementState(s, "PLACE");
    expect(s).toBe("placed_unlocked");
    s = transitionPlacementState(s, "CONFIRM_LOCK");
    expect(s).toBe("locked");
    // Cannot place while locked; must reposition/reset first
    expect(transitionPlacementState(s, "PLACE")).toBe("locked");
    s = transitionPlacementState(s, "REPOSITION");
    expect(s).toBe("scanning");
    expect(transitionPlacementState(s, "END")).toBe("idle");
  });
});

describe("Jewellery Subtypes & Category Mapping Regression", () => {
  it("builds subtype-specific manifests for ring, watch, earrings, and 2D necklace", () => {
    const ring = buildTryOnItManifest({
      id: "55555555-5555-4555-8555-555555555555",
      name: "Gold Ring",
      category: "jewellery",
      subtype: "ring",
      glbUrl: "https://example.com/ring.glb",
      calibration: {
        productId: "55555555-5555-4555-8555-555555555555",
        category: "jewellery",
        anchorType: "ringFinger",
        transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
        jewellery: { finger: "middle", ringSizeMm: 19 },
        unitScaleFactor: 1000,
        status: "published",
        versionNumber: 1,
      },
    }) as any;
    expect(ring.type).toBe("ring");
    expect(ring.finger).toBe("middle");
    expect(ring.transform.scale).toEqual([1000, 1000, 1000]);

    const watch = buildTryOnItManifest({
      id: "66666666-6666-4666-8666-666666666666",
      name: "Chronograph",
      category: "jewellery",
      subtype: "watch",
      glbUrl: "https://example.com/watch.glb",
    }) as any;
    expect(watch.type).toBe("watch");

    const earrings = buildTryOnItManifest({
      id: "77777777-7777-4777-8777-777777777777",
      name: "Pearl Drop",
      category: "jewellery",
      subtype: "earrings",
      glbUrl: "https://example.com/earring.glb",
      calibration: {
        productId: "77777777-7777-4777-8777-777777777777",
        category: "jewellery",
        anchorType: "earLobe",
        transform: { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
        jewellery: { earringSide: "left" },
        status: "published",
        versionNumber: 1,
      },
    }) as any;
    expect(earrings.type).toBe("earrings");
    expect(earrings.side).toBe("left");

    const necklace2d = buildTryOnItManifest({
      id: "88888888-8888-4888-8888-888888888888",
      name: "Pendant",
      category: "jewellery",
      subtype: "necklace",
      imageUrl: "https://example.com/necklace.png",
    }) as any;
    expect(necklace2d.type).toBe("face.overlay2d");
    expect(necklace2d.anchor).toBe("chin");
  });

  it("maps canonical categories without corrupting unrelated fashion clothing", () => {
    expect(resolveCategory("eyewear", "sunglasses")).toEqual({ category: "eyewear", subtype: "sunglasses" });
    expect(resolveCategory("jewellery", "ring")).toEqual({ category: "jewellery", subtype: "ring" });
    expect(resolveCategory("furniture", "chair")).toEqual({ category: "furniture", subtype: "chair" });
    expect(resolveCategory("fashion", "top")).toEqual({ category: "clothing", subtype: "top" });
    expect(resolveCategory("fashion", null)).toEqual({ category: "clothing", subtype: "top" });
  });
});

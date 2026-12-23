import { describe, expect, it } from "vitest";
import { validateImageMetadata } from "../validation";
import { decideCategoryExperience, validateClothingAnchors } from "../capabilities";
import { applyClothingAdjustmentsToAnchors, buildTryOnItManifest, resolveCategory } from "../runtime-adapter";
import { canTransitionJob, type DeviceCapabilities } from "../types";
import { isValidShopDomain, signState, verifyState } from "@/lib/shopify-helpers.server";
import { signWorkerPayload, verifyWorkerCallbackSignature } from "@/lib/worker-crypto.server";
import { computeProductReadiness } from "../readiness";
import {
  analyzeRgbaBuffer,
  inferCategoryFromFilename,
  removeUniformBackgroundRgba,
  suggestInitialCalibration,
} from "../auto-pipeline";

const FULL_CAPS: DeviceCapabilities = {
  hasCameraApi: true,
  hasFrontCamera: true,
  hasBackCamera: true,
  hasWebGL: true,
  webglVersion: 2,
  maxTextureSize: 4096,
  hasWasm: true,
  hasWorkers: true,
  hasWebXRImmersiveAR: false,
  supportsQuickLook: false,
  supportsSceneViewer: false,
  deviceMemoryGb: 8,
  hardwareConcurrency: 8,
  devicePixelRatio: 2,
  isSecureContext: true,
  recommendedProfile: "high",
};

describe("Easibie 2D Image Validation", () => {
  it("validates image dimensions and rejects tiny images", () => {
    const ok = validateImageMetadata({ mimeType: "image/png", sizeBytes: 1024 * 500, width: 1024, height: 1024 });
    expect(ok.valid).toBe(true);
    expect(ok.score).toBe(100);

    const tooSmall = validateImageMetadata({ mimeType: "image/jpeg", sizeBytes: 50_000, width: 120, height: 120 });
    expect(tooSmall.valid).toBe(false);
  });

  it("warns when JPG is used for a transparent live camera overlay", () => {
    const jpgOverlay = validateImageMetadata({
      mimeType: "image/jpeg",
      sizeBytes: 500_000,
      width: 1024,
      height: 1024,
      requireTransparentFormat: true,
    });
    expect(jpgOverlay.valid).toBe(true);
    expect(jpgOverlay.checks.some((c) => c.name === "Transparency support" && !c.passed)).toBe(true);

    const pngOverlay = validateImageMetadata({
      mimeType: "image/png",
      sizeBytes: 500_000,
      width: 1024,
      height: 1024,
      requireTransparentFormat: true,
    });
    expect(pngOverlay.score).toBe(100);
  });

  it("rejects unsupported MIME types and oversized uploads", () => {
    expect(
      validateImageMetadata({ mimeType: "image/gif", sizeBytes: 100_000, width: 1000, height: 1000 }).valid,
    ).toBe(false);
    expect(
      validateImageMetadata({ mimeType: "image/png", sizeBytes: 20 * 1024 * 1024, width: 1024, height: 1024 }).valid,
    ).toBe(false);
  });
});

describe("Category Resolution & 2D Capability Engine", () => {
  it("resolves legacy and canonical categories accurately", () => {
    expect(resolveCategory("eyewear", "sunglasses")).toEqual({ category: "eyewear", subtype: "sunglasses" });
    expect(resolveCategory("fashion", "top")).toEqual({ category: "clothing", subtype: "top" });
    expect(resolveCategory("jewelry", "ring")).toEqual({ category: "jewellery", subtype: "ring" });
    expect(resolveCategory("furniture", "sofa")).toEqual({ category: "furniture", subtype: "sofa" });
  });

  it("routes furniture strictly to AI Photo Try-On", () => {
    const dec = decideCategoryExperience("furniture", FULL_CAPS, { hasImage: true });
    expect(dec.mode).toBe("ai_photo");
    expect(dec.state).toBe("supported");
  });

  it("selects live_2d for eyewear and jewellery when camera and transparent overlay are ready", () => {
    const eye = decideCategoryExperience("eyewear", FULL_CAPS, {
      hasImage: true,
      hasTransparentOverlay: true,
    });
    expect(eye.mode).toBe("live_2d");

    const jwl = decideCategoryExperience("jewellery", FULL_CAPS, {
      hasImage: true,
      hasTransparentOverlay: true,
    });
    expect(jwl.mode).toBe("live_2d");
  });

  it("falls back to ai_photo when live camera is disabled or clothing anchors are uncalibrated", () => {
    const noAnchors = decideCategoryExperience("clothing", FULL_CAPS, {
      hasImage: true,
      hasClothingAnchors: false,
    });
    expect(noAnchors.mode).toBe("ai_photo");

    const disabledLive = decideCategoryExperience("eyewear", FULL_CAPS, {
      hasImage: true,
      hasTransparentOverlay: true,
      liveEnabled: false,
    });
    expect(disabledLive.mode).toBe("ai_photo");
  });

  it("falls back to ai_photo when camera API or WebAssembly is absent", () => {
    const noCam: DeviceCapabilities = { ...FULL_CAPS, hasCameraApi: false, hasWebGL: false };
    const dec = decideCategoryExperience("eyewear", noCam, { hasImage: true });
    expect(dec.mode).toBe("ai_photo");
  });
});

describe("Clothing 2D Anchor Validation & Manifest", () => {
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
  });

  it("builds clothing.top manifest with applied scale, offsets, rotation, and opacity", () => {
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
    expect(adjusted.rightShoulder[0]).toBeGreaterThan(0.7);
    expect(adjusted.leftShoulder[1]).toBeLessThan(0.2);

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
          opacity: 0.9,
        },
        status: "published",
        versionNumber: 1,
      },
    }) as any;
    expect(m?.type).toBe("clothing.top");
    expect(m?.opacity).toBe(0.9);
  });
});

describe("Auto Image-to-2D Pipeline", () => {
  it("infers category/subtype from filenames", () => {
    expect(inferCategoryFromFilename("aviator-sunglasses.png")).toMatchObject({
      category: "eyewear",
      subtype: "sunglasses",
      confidence: "high",
    });
    expect(inferCategoryFromFilename("velvet-armchair.jpg")).toMatchObject({
      category: "furniture",
      subtype: "chair",
      confidence: "high",
    });
  });

  it("removes uniform studio background cleanly", () => {
    const w = 16;
    const h = 16;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const isProduct = x >= 4 && x <= 11 && y >= 4 && y <= 11;
        rgba[i] = isProduct ? 30 : 252;
        rgba[i + 1] = isProduct ? 40 : 252;
        rgba[i + 2] = isProduct ? 180 : 252;
        rgba[i + 3] = 255;
      }
    }
    const analysis = analyzeRgbaBuffer(rgba, w, h);
    expect(analysis.hasUniformBackground).toBe(true);
    const cleaned = removeUniformBackgroundRgba(rgba, w, h, analysis.estimatedBgRgb);
    expect(cleaned.removedRatio).toBeGreaterThan(0.5);
    expect(cleaned.rgba[3]).toBe(0);
    expect(cleaned.rgba[(8 * w + 8) * 4 + 3]).toBe(255);
  });

  it("suggests initial 4-point clothing anchors from foreground box", () => {
    const sug = suggestInitialCalibration({
      category: "clothing",
      subtype: "top",
      foregroundBox: { minX: 0.2, minY: 0.1, maxX: 0.8, maxY: 0.9, widthRatio: 0.6, heightRatio: 0.8 },
      hasGlb: false,
    });
    expect(sug.clothingAnchors?.leftShoulder[0]).toBeGreaterThan(0.2);
    expect(sug.clothingAnchors?.rightShoulder[0]).toBeLessThan(0.8);
  });
});

describe("Job State Machine & Security Helpers", () => {
  it("enforces valid job transitions", () => {
    expect(canTransitionJob("uploaded", "queued")).toBe(true);
    expect(canTransitionJob("uploaded", "published")).toBe(false);
    expect(canTransitionJob("published", "failed")).toBe(false);
  });

  it("validates Shopify domains and OAuth state signatures", () => {
    expect(isValidShopDomain("easibie-demo.myshopify.com")).toBe(true);
    expect(isValidShopDomain("evil.com")).toBe(false);
    process.env.SHOPIFY_API_SECRET = "test_shopify_secret_123";
    const state = signState("user-123", "nonce-abc");
    expect(verifyState(state)).toEqual({ userId: "user-123", nonce: "nonce-abc" });
  });

  it("verifies HMAC worker signatures", () => {
    const payload = JSON.stringify({ jobId: "job-1" });
    const sig = signWorkerPayload(payload, "secret-key");
    expect(verifyWorkerCallbackSignature(payload, sig, "secret-key")).toBe(true);
    expect(verifyWorkerCallbackSignature(payload, sig, "wrong-key")).toBe(false);
  });
});

describe("Smart Product Readiness System", () => {
  it("scores calibrated transparent eyewear as 100/100 ready", () => {
    const rep = computeProductReadiness({
      id: "11111111-1111-4111-8111-111111111111",
      product_name: "Aviator",
      status: "ready",
      is_public: true,
      ar_mode: "eyewear",
      ar_subtype: "sunglasses",
      original_image_url: "user/raw.jpg",
      processed_image_url: "user/raw-overlay.png",
      ar_customization: {
        ar_meta: {
          category: "eyewear",
          calibration_id: "cal-1",
        },
      },
    });
    expect(rep.score).toBe(100);
    expect(rep.status).toBe("ready");
    expect(rep.aiStatus).toBe("ready");
    expect(rep.liveStatus).toBe("ready");
    expect(rep.missingRequirements).toHaveLength(0);
  });

  it("flags uncalibrated clothing as needs_attention with Calibrate in Studio action", () => {
    const rep = computeProductReadiness({
      id: "22222222-2222-4222-8222-222222222222",
      product_name: "Tee",
      status: "ready",
      is_public: true,
      ar_mode: "clothing",
      ar_subtype: "top",
      original_image_url: "user/tee.png",
      processed_image_url: "user/tee.png",
      ar_customization: { ar_meta: { category: "clothing" } },
    });
    expect(rep.status).toBe("needs_attention");
    expect(rep.liveStatus).toBe("needs_calibration");
    expect(rep.recommendedAction?.to).toBe("/dashboard/products/22222222-2222-4222-8222-222222222222/customize");
  });

  it("marks furniture as AI Photo Try-On ready and Live Camera not_applicable", () => {
    const rep = computeProductReadiness({
      id: "33333333-3333-4333-8333-333333333333",
      product_name: "Sofa",
      status: "ready",
      is_public: true,
      ar_mode: "furniture",
      ar_subtype: "sofa",
      original_image_url: "user/sofa.jpg",
    });
    expect(rep.score).toBe(100);
    expect(rep.aiStatus).toBe("ready");
    expect(rep.liveStatus).toBe("not_applicable");
  });
});

import { recommendSmartSize, evaluateSizeGuard } from "@/lib/commerce/smart-size";
import { validateSafeProductUrl, scoreComplementaryMatch } from "@/lib/commerce/upsell";

describe("Smart Size, Size Guard & Same-Vendor Upsell Helpers", () => {
  it("recommends size from measurements and flags low confidence when only height/weight provided", () => {
    const chart = {
      system: "XS-XXL" as const,
      unit: "cm" as const,
      rows: [
        { size: "S", chestCm: [86, 93] as [number, number], waistCm: [71, 78] as [number, number] },
        { size: "M", chestCm: [94, 101] as [number, number], waistCm: [79, 86] as [number, number] },
        { size: "L", chestCm: [102, 109] as [number, number], waistCm: [87, 94] as [number, number] },
      ],
    };
    const exact = recommendSmartSize({ heightCm: 175, chestCm: 97, waistCm: 82, preferredFit: "regular" }, chart);
    expect(exact?.recommendedSize).toBe("M");
    expect(exact?.confidence).not.toBe("low");

    const coarse = recommendSmartSize({ heightCm: 175, weightKg: 70, preferredFit: "regular" }, chart);
    expect(coarse?.confidence).toBe("low");
  });

  it("warns via Size Guard when selected size differs from measurements", () => {
    const chart = {
      system: "XS-XXL" as const,
      unit: "cm" as const,
      rows: [
        { size: "S", chestCm: [86, 93] as [number, number], waistCm: [71, 78] as [number, number] },
        { size: "M", chestCm: [94, 101] as [number, number], waistCm: [79, 86] as [number, number] },
        { size: "L", chestCm: [102, 109] as [number, number], waistCm: [87, 94] as [number, number] },
      ],
    };
    const guard = evaluateSizeGuard("S", { chestCm: 105, waistCm: 90, preferredFit: "regular" }, chart);
    expect(guard.status).toBe("warning");
    expect(guard.suggestedSize).toBe("L");
    expect(guard.warnings.length).toBeGreaterThan(0);
  });

  it("validates safe product URLs and blocks javascript:/data: schemes", () => {
    expect(validateSafeProductUrl("https://shop.example.com/products/jacket")).toBe("https://shop.example.com/products/jacket");
    expect(validateSafeProductUrl("javascript:alert(1)")).toBeNull();
    expect(validateSafeProductUrl("data:text/html,<script>")).toBeNull();
  });

  it("scores complementary categories higher for Mix & Match upsells", () => {
    const src = { ar_mode: "clothing", ar_subtype: "top" };
    const eyewearScore = scoreComplementaryMatch(src, { id: "c1", ar_mode: "eyewear", ar_subtype: "sunglasses" });
    const sameCategoryScore = scoreComplementaryMatch(src, { id: "c2", ar_mode: "clothing", ar_subtype: "top" });
    expect(eyewearScore).toBeGreaterThan(sameCategoryScore);
  });
});

import {
  convertMeasurement,
  detectClothingTypeFromFilename,
  toSmartSizeChart,
  validateSizeChart,
} from "@/lib/commerce/clothing-sizing";
import { createEmptyRichChart } from "@/components/dashboard/SizeChartBuilder";

describe("Category-Based Clothing Sizing & Validation", () => {
  it("converts cm and inches accurately", () => {
    expect(convertMeasurement(10, "in", "cm")).toBe(25.4);
    expect(convertMeasurement(25.4, "cm", "in")).toBe(10);
  });

  it("detects clothing product types from filenames without overwriting low-confidence names", () => {
    expect(detectClothingTypeFromFilename("heavyweight-hoodie.png").productType).toBe("hoodie");
    expect(detectClothingTypeFromFilename("slim-denim-jeans.jpg").productType).toBe("jeans");
    expect(detectClothingTypeFromFilename("IMG_1234.jpg").confidence).toBe("low");
  });

  it("validates duplicate sizes, incomplete charts, and garment-to-body ease conversion", () => {
    const chart = createEmptyRichChart("tshirt");
    expect(validateSizeChart(chart).status).toBe("incomplete");

    chart.isDraft = false;
    chart.rows = [
      {
        id: "r1",
        size: "M",
        available: true,
        values: { chest: 104, shoulder: 45, bodyLength: 70, sleeveLength: 21 },
      },
    ];
    expect(validateSizeChart(chart).status).toBe("ready");

    const smart = toSmartSizeChart(chart);
    // Garment chest 104cm with regular fit (6cm ease) -> ~98cm body chest midpoint
    expect(smart.rows[0].chestCm?.[0]).toBeLessThan(100);

    chart.rows.push({ id: "r2", size: "M", available: true, values: { chest: 104 } });
    expect(validateSizeChart(chart).status).toBe("needs_attention");
  });
});

import { parseSizeChartText, createTemplateChart, STARTER_TEMPLATES } from "@/lib/commerce/size-chart-parser";

describe("Size Chart Text Parser & Starter Templates", () => {
  it("parses pipe-delimited supplier size chart text accurately", () => {
    const raw = `Size | Chest | Shoulder | Length | Sleeve\nS | 92 | 42 | 66 | 19\nM | 98 | 44 | 69 | 20`;
    const parsed = parseSizeChartText(raw);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0].size).toBe("S");
    expect(parsed.rows[0].values.chest).toBe(92);
    expect(parsed.rows[1].values.bodyLength).toBe(69);
    expect(parsed.unitConfident).toBe(false);
    expect(parsed.measurementTypeConfident).toBe(false);
  });

  it("detects explicit cm unit and garment measurement type", () => {
    const raw = `Garment measurements (cm)\nSize\tChest\tWaist\nM\t98\t82`;
    const parsed = parseSizeChartText(raw);
    expect(parsed.unitConfident).toBe(true);
    expect(parsed.detectedUnit).toBe("cm");
    expect(parsed.measurementTypeConfident).toBe(true);
    expect(parsed.detectedMeasurementType).toBe("garment");
  });

  it("creates empty starter templates without inventing measurements", () => {
    expect(STARTER_TEMPLATES.length).toBeGreaterThanOrEqual(16);
    const labels = STARTER_TEMPLATES.map((t) => t.label);
    expect(labels).toContain("Sportswear");
    expect(labels).toContain("Oversized Clothing");
    expect(labels).toContain("Regular Fit");
    expect(labels).toContain("Slim Fit");
    const tpl = createTemplateChart("jeans");
    expect(tpl.productType).toBe("jeans");
    expect(Object.keys(tpl.rows[0].values)).toHaveLength(0);
    const oversized = createTemplateChart("tshirt", "oversized");
    expect(oversized.fit?.fitProfile).toBe("oversized");
  });
});

import { SHARE_CARD_TEMPLATES, SHARE_TEMPLATE_CATEGORIES } from "@/lib/commerce/share-templates";

describe("Share Card Templates Catalog", () => {
  it("provides at least 50 distinct share card templates across 12 categories", () => {
    expect(SHARE_TEMPLATE_CATEGORIES.length).toBe(12);
    expect(SHARE_CARD_TEMPLATES.length).toBeGreaterThanOrEqual(50);
    const ids = new Set(SHARE_CARD_TEMPLATES.map((t) => t.id));
    expect(ids.size).toBe(SHARE_CARD_TEMPLATES.length);
  });
});

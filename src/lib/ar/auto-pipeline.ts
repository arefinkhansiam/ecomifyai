import type {
  ArCalibrationTransform,
  ArCategory,
  ArSubtype,
  ClothingAnchorsNorm,
} from "./types";

export interface CategoryDetectionResult {
  category: ArCategory;
  subtype: ArSubtype;
  confidence: "high" | "medium" | "low";
  reason: string;
}

export interface ForegroundBoxNorm {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  widthRatio: number;
  heightRatio: number;
}

export interface ImageAnalysisResult {
  width: number;
  height: number;
  hasExistingTransparency: boolean;
  hasUniformBackground: boolean;
  estimatedBgRgb: [number, number, number];
  foregroundBox: ForegroundBoxNorm;
}

export interface AutoCalibrationSuggestion {
  category: ArCategory;
  subtype?: ArSubtype;
  anchorType: string;
  transform: ArCalibrationTransform;
  clothingAnchors?: ClothingAnchorsNorm;
  readyFor2dLiveAr: boolean;
  requiresGlbFor3dAr: boolean;
  summary: string;
  merchantActionRequired: string[];
}

const KEYWORD_RULES: Array<{
  pattern: RegExp;
  category: ArCategory;
  subtype: ArSubtype;
  confidence: "high" | "medium";
}> = [
  { pattern: /\b(sunglass|sunglasses|aviator|wayfarer|shades)\b/i, category: "eyewear", subtype: "sunglasses", confidence: "high" },
  { pattern: /\b(glass|glasses|eyeglass|eyeglasses|eyewear|frame|optical|spectacle)\b/i, category: "eyewear", subtype: "glasses", confidence: "high" },
  { pattern: /\b(ring|solitaire|band)\b/i, category: "jewellery", subtype: "ring", confidence: "high" },
  { pattern: /\b(earring|earrings|stud|hoop|drop)\b/i, category: "jewellery", subtype: "earrings", confidence: "high" },
  { pattern: /\b(necklace|pendant|choker|chain|locket)\b/i, category: "jewellery", subtype: "necklace", confidence: "high" },
  { pattern: /\b(bracelet|bangle|cuff)\b/i, category: "jewellery", subtype: "bracelet", confidence: "high" },
  { pattern: /\b(watch|timepiece|chronograph)\b/i, category: "jewellery", subtype: "watch", confidence: "high" },
  { pattern: /\b(pant|pants|trouser|trousers|jeans|short|shorts|skirt)\b/i, category: "clothing", subtype: "bottom", confidence: "high" },
  { pattern: /\b(shirt|tshirt|t-shirt|tee|hoodie|jacket|coat|sweater|blouse|top|polo|overshirt)\b/i, category: "clothing", subtype: "top", confidence: "high" },
  { pattern: /\b(sofa|couch|sectional|loveseat)\b/i, category: "furniture", subtype: "sofa", confidence: "high" },
  { pattern: /\b(chair|armchair|stool|recliner|boucle)\b/i, category: "furniture", subtype: "chair", confidence: "high" },
  { pattern: /\b(table|desk|nightstand|coffee-table)\b/i, category: "furniture", subtype: "table", confidence: "high" },
  { pattern: /\b(bed|bedframe|mattress)\b/i, category: "furniture", subtype: "bed", confidence: "high" },
  { pattern: /\b(cabinet|dresser|bookshelf|wardrobe|credenza)\b/i, category: "furniture", subtype: "cabinet", confidence: "high" },
];

export function inferCategoryFromFilename(
  filename: string,
  width?: number,
  height?: number,
): CategoryDetectionResult {
  const clean = filename.replace(/[_-]+/g, " ");
  for (const rule of KEYWORD_RULES) {
    if (rule.pattern.test(clean)) {
      return {
        category: rule.category,
        subtype: rule.subtype,
        confidence: rule.confidence,
        reason: `Matched "${clean.match(rule.pattern)?.[0]}" in filename`,
      };
    }
  }

  if (width && height && width / height >= 1.6) {
    return {
      category: "eyewear",
      subtype: "glasses",
      confidence: "low",
      reason: "Wide horizontal aspect ratio; defaulted to eyewear (please verify).",
    };
  }

  return {
    category: "clothing",
    subtype: "top",
    confidence: "low",
    reason: "No category keyword detected in filename; please confirm category.",
  };
}

function colorDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
}

export function analyzeRgbaBuffer(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): ImageAnalysisResult {
  let transparentBorder = 0;
  let totalBorder = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;

  const samplePixel = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    totalBorder += 1;
    if (rgba[idx + 3] < 245) transparentBorder += 1;
    sumR += rgba[idx];
    sumG += rgba[idx + 1];
    sumB += rgba[idx + 2];
  };

  const stepX = Math.max(1, Math.floor(width / 32));
  const stepY = Math.max(1, Math.floor(height / 32));
  for (let x = 0; x < width; x += stepX) {
    samplePixel(x, 0);
    samplePixel(x, height - 1);
  }
  for (let y = 0; y < height; y += stepY) {
    samplePixel(0, y);
    samplePixel(width - 1, y);
  }

  const bgR = Math.round(sumR / Math.max(1, totalBorder));
  const bgG = Math.round(sumG / Math.max(1, totalBorder));
  const bgB = Math.round(sumB / Math.max(1, totalBorder));
  const hasExistingTransparency = transparentBorder / Math.max(1, totalBorder) > 0.35;

  // Check border color uniformity
  let matchingBorder = 0;
  const checkUniform = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    if (colorDist(rgba[idx], rgba[idx + 1], rgba[idx + 2], bgR, bgG, bgB) < 60) {
      matchingBorder += 1;
    }
  };
  for (let x = 0; x < width; x += stepX) {
    checkUniform(x, 0);
    checkUniform(x, height - 1);
  }
  for (let y = 0; y < height; y += stepY) {
    checkUniform(0, y);
    checkUniform(width - 1, y);
  }
  const hasUniformBackground = !hasExistingTransparency && matchingBorder / Math.max(1, totalBorder) > 0.72;

  // Compute foreground bounding box
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let fgCount = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const a = rgba[idx + 3];
      const isFg = hasExistingTransparency
        ? a > 25
        : a > 25 && colorDist(rgba[idx], rgba[idx + 1], rgba[idx + 2], bgR, bgG, bgB) > 55;
      if (isFg) {
        fgCount += 1;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (fgCount === 0 || maxX <= minX || maxY <= minY) {
    return {
      width,
      height,
      hasExistingTransparency,
      hasUniformBackground,
      estimatedBgRgb: [bgR, bgG, bgB],
      foregroundBox: { minX: 0.1, minY: 0.1, maxX: 0.9, maxY: 0.9, widthRatio: 0.8, heightRatio: 0.8 },
    };
  }

  const nMinX = Number((minX / width).toFixed(3));
  const nMinY = Number((minY / height).toFixed(3));
  const nMaxX = Number((maxX / width).toFixed(3));
  const nMaxY = Number((maxY / height).toFixed(3));

  return {
    width,
    height,
    hasExistingTransparency,
    hasUniformBackground,
    estimatedBgRgb: [bgR, bgG, bgB],
    foregroundBox: {
      minX: nMinX,
      minY: nMinY,
      maxX: nMaxX,
      maxY: nMaxY,
      widthRatio: Number((nMaxX - nMinX).toFixed(3)),
      heightRatio: Number((nMaxY - nMinY).toFixed(3)),
    },
  };
}

/**
 * Edge-connected flood-fill background removal for uniform studio backgrounds.
 * Preserves interior white/neutral product pixels that are enclosed by the product boundary.
 */
export function removeUniformBackgroundRgba(
  input: Uint8ClampedArray,
  width: number,
  height: number,
  bgRgb: [number, number, number],
  tolerance = 65,
): { rgba: Uint8ClampedArray; removedPixels: number; removedRatio: number } {
  const rgba = new Uint8ClampedArray(input);
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgLike = (pIdx: number) => {
    const i = pIdx * 4;
    if (rgba[i + 3] < 20) return true;
    return colorDist(rgba[i], rgba[i + 1], rgba[i + 2], bgRgb[0], bgRgb[1], bgRgb[2]) <= tolerance;
  };

  const enqueue = (x: number, y: number) => {
    const p = y * width + x;
    if (visited[p] || !isBgLike(p)) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  let removedPixels = 0;
  while (head < tail) {
    const p = queue[head++];
    rgba[p * 4 + 3] = 0;
    removedPixels += 1;

    const x = p % width;
    const y = (p - x) / width;
    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  return {
    rgba,
    removedPixels,
    removedRatio: Number((removedPixels / Math.max(1, total)).toFixed(3)),
  };
}

export function suggestInitialCalibration(params: {
  category: ArCategory;
  subtype?: ArSubtype;
  foregroundBox: ForegroundBoxNorm;
  hasGlb?: boolean;
}): AutoCalibrationSuggestion {
  const { category, subtype, foregroundBox: box, hasGlb } = params;
  const centerX = (box.minX + box.maxX) / 2;
  const centerY = (box.minY + box.maxY) / 2;

  if (category === "eyewear") {
    const scale2d = Number(Math.max(0.95, Math.min(1.65, 0.9 / Math.max(0.25, box.widthRatio))).toFixed(2));
    return {
      category,
      subtype: subtype ?? "glasses",
      anchorType: "noseBridge",
      transform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        offset2d: [Number((0.5 - centerX).toFixed(3)), Number((0.5 - centerY).toFixed(3))],
        scale2d,
      },
      readyFor2dLiveAr: true,
      requiresGlbFor3dAr: !hasGlb,
      summary: hasGlb
        ? "3D GLB eyewear model ready for head-tracked Live AR."
        : "Transparent 2D eyewear overlay prepared with nose-bridge alignment.",
      merchantActionRequired: hasGlb
        ? ["Verify temple & nose-bridge alignment in Calibration Studio."]
        : [
            "Confirm frame width (mm) for accurate sizing.",
            "Optional: upload a .glb 3D model for side-angle temple occlusion.",
          ],
    };
  }

  if (category === "jewellery") {
    const sub = subtype ?? "ring";
    const anchorType =
      sub === "ring"
        ? "ringFinger"
        : sub === "watch" || sub === "bracelet"
          ? "wrist"
          : sub === "necklace"
            ? "chin"
            : "earLobe";
    const scale2d = Number(Math.max(0.45, Math.min(1.1, 0.45 / Math.max(0.2, box.widthRatio))).toFixed(2));
    return {
      category,
      subtype: sub,
      anchorType,
      transform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
        offset2d: sub === "necklace" ? [0, 0.28] : [0, 0],
        scale2d,
      },
      readyFor2dLiveAr: true,
      requiresGlbFor3dAr: !hasGlb && (sub === "ring" || sub === "watch" || sub === "bracelet"),
      summary: hasGlb
        ? `3D GLB ${sub} asset ready for live ${anchorType} tracking.`
        : `Transparent 2D ${sub} overlay prepared for ${anchorType} anchor.`,
      merchantActionRequired:
        sub === "ring"
          ? [
              "Enter ring inner diameter (mm) and default finger.",
              ...(hasGlb ? [] : ["Recommended: upload a .glb 3D ring for realistic finger wrap."]),
            ]
          : ["Verify placement offset in Calibration Studio before publishing."],
    };
  }

  if (category === "clothing") {
    const w = Math.max(0.15, box.widthRatio);
    const h = Math.max(0.15, box.heightRatio);
    const clothingAnchors: ClothingAnchorsNorm = {
      leftShoulder: [Number((box.minX + w * 0.16).toFixed(3)), Number((box.minY + h * 0.12).toFixed(3))],
      rightShoulder: [Number((box.maxX - w * 0.16).toFixed(3)), Number((box.minY + h * 0.12).toFixed(3))],
      leftHip: [Number((box.minX + w * 0.22).toFixed(3)), Number((box.maxY - h * 0.08).toFixed(3))],
      rightHip: [Number((box.maxX - w * 0.22).toFixed(3)), Number((box.maxY - h * 0.08).toFixed(3))],
    };
    return {
      category,
      subtype: subtype ?? "top",
      anchorType: "torso",
      transform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: [1, 1, 1],
      },
      clothingAnchors,
      readyFor2dLiveAr: true,
      requiresGlbFor3dAr: false,
      summary: "Transparent 2D garment asset + 4-point shoulder/hip pose anchors generated automatically.",
      merchantActionRequired: [
        "Verify the 4 shoulder/hip anchor pins on your garment photo.",
        "Live camera uses 2D body-aligned overlay; AI Photo Try-On remains available for photorealistic fitting.",
      ],
    };
  }

  // Furniture: single 2D photo cannot produce accurate 3D room-scale geometry
  return {
    category: "furniture",
    subtype: subtype ?? "chair",
    anchorType: "floorPlane",
    transform: {
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    },
    readyFor2dLiveAr: false,
    requiresGlbFor3dAr: !hasGlb,
    summary: hasGlb
      ? "3D GLB furniture model ready for room-scale WebXR / Scene Viewer / Quick Look."
      : "2D photo cleaned for catalog & AI Room Preview. A single 2D photo cannot generate metric 3D room AR.",
    merchantActionRequired: hasGlb
      ? ["Enter physical Width / Height / Depth (cm) to lock real-world scale."]
      : [
          "Upload a .glb 3D model for real-world WebXR / Scene Viewer / Quick Look room placement.",
          "Enter physical Width / Height / Depth (cm).",
        ],
  };
}

import { validateClothingAnchors } from "./capabilities";
import { resolveCategory } from "./runtime-adapter";
import type { ArCategory } from "./types";

export interface ReadinessCheckItem {
  key: string;
  label: string;
  status: "complete" | "needs_attention" | "missing";
  detail: string;
  fixTo?: string;
}

export interface ProductReadinessReport {
  score: number;
  status: "ready" | "needs_attention" | "incomplete";
  category: ArCategory;
  subtype?: string;
  aiStatus: "ready" | "disabled" | "incomplete";
  liveStatus: "ready" | "needs_calibration" | "needs_overlay" | "not_applicable" | "disabled";
  checks: ReadinessCheckItem[];
  missingRequirements: string[];
  recommendedAction: { label: string; to: string } | null;
}

export function computeProductReadiness(product: {
  id: string;
  product_name?: string;
  status?: string;
  is_public?: boolean;
  ar_mode?: string | null;
  ar_subtype?: string | null;
  original_image_url?: string | null;
  processed_image_url?: string | null;
  ar_customization?: any;
}): ProductReadinessReport {
  const meta = (product.ar_customization?.ar_meta ?? {}) as Record<string, any>;
  const resolved = resolveCategory(meta.category || product.ar_mode, product.ar_subtype);
  const category = resolved.category;
  const subtype = resolved.subtype;

  const hasOriginal = Boolean(product.original_image_url);
  const hasProcessed = Boolean(product.processed_image_url);
  const hasImage = hasOriginal || hasProcessed;
  const processedPath = (product.processed_image_url || "").toLowerCase();
  const isTransparentFormat =
    hasProcessed &&
    (processedPath.includes(".png") ||
      processedPath.includes(".webp") ||
      processedPath.includes("-overlay") ||
      processedPath.includes("-ar.png") ||
      processedPath !== (product.original_image_url || "").toLowerCase());

  const aiEnabled = meta.ai_enabled !== false;
  const liveEnabled = category !== "furniture" && meta.live_enabled !== false;

  const clothingAnchors = meta.category_params?.clothingAnchors ?? meta.clothingAnchors;
  const hasClothingCal = validateClothingAnchors(clothingAnchors);
  const hasAccessoryCal = Boolean(
    meta.calibration_id ||
      (meta.category_params && Object.keys(meta.category_params).length > 0),
  );
  const isCalibrated =
    category === "furniture"
      ? true
      : category === "clothing"
        ? hasClothingCal
        : hasAccessoryCal;

  const checks: ReadinessCheckItem[] = [];

  // 1. Product Image
  checks.push({
    key: "product_image",
    label: "Product image",
    status: hasImage ? "complete" : "missing",
    detail: hasImage ? "Reference image uploaded." : "Upload a product photo to enable try-on.",
    fixTo: hasImage ? undefined : "/dashboard/upload",
  });

  // 2. Category & Subtype
  checks.push({
    key: "category",
    label: "Category & subtype",
    status: category && subtype ? "complete" : "needs_attention",
    detail: subtype ? `${category} · ${subtype}` : `${category} (subtype not set)`,
    fixTo: `/dashboard/products/${product.id}/customize`,
  });

  // 3. Transparent 2D Overlay (for eyewear, jewellery, clothing)
  if (category !== "furniture") {
    checks.push({
      key: "overlay",
      label: "Transparent 2D overlay",
      status: isTransparentFormat ? "complete" : hasImage ? "needs_attention" : "missing",
      detail: isTransparentFormat
        ? "Transparent PNG/WebP overlay ready."
        : hasImage
          ? "Using standard image; transparent PNG/WebP recommended for live camera."
          : "No overlay image uploaded.",
      fixTo: `/dashboard/products/${product.id}/customize`,
    });
  }

  // 4. 2D Calibration
  if (category !== "furniture") {
    checks.push({
      key: "calibration",
      label:
        category === "clothing"
          ? "4-point garment calibration"
          : category === "eyewear"
            ? "Face alignment calibration"
            : "Landmark calibration",
      status: isCalibrated ? "complete" : "needs_attention",
      detail: isCalibrated
        ? "2D alignment and scale calibrated."
        : category === "clothing"
          ? "Calibrate shoulder and hip anchors to enable Live 2D Camera."
          : "Fine-tune offset, scale, and rotation in Calibration Studio.",
      fixTo: `/dashboard/products/${product.id}/calibrate`,
    });
  }

  // 5. Storefront visibility
  checks.push({
    key: "visibility",
    label: "Storefront status",
    status: product.is_public !== false && (product.status === "ready" || product.status === "published")
      ? "complete"
      : "needs_attention",
    detail:
      product.is_public === false
        ? "Hidden from storefront."
        : product.status === "ready" || product.status === "published"
          ? "Published and ready for shoppers."
          : `Current status: ${product.status || "processing"}.`,
    fixTo: `/dashboard/products/${product.id}/customize`,
  });

  // Compute real 0-100 score from actual checks
  const pointsPerCheck: number[] = checks.map((c) => (c.status === "complete" ? 1 : c.status === "needs_attention" ? 0.5 : 0));
  const rawScore = pointsPerCheck.reduce((sum, p) => sum + p, 0) / Math.max(1, checks.length);
  const score = Math.round(rawScore * 100);

  const missingRequirements = checks
    .filter((c) => c.status !== "complete")
    .map((c) => `${c.label}: ${c.detail}`);

  const aiStatus: ProductReadinessReport["aiStatus"] = !hasImage
    ? "incomplete"
    : !aiEnabled
      ? "disabled"
      : "ready";

  let liveStatus: ProductReadinessReport["liveStatus"] = "not_applicable";
  if (category !== "furniture") {
    if (!liveEnabled) liveStatus = "disabled";
    else if (!hasImage) liveStatus = "needs_overlay";
    else if (category === "clothing" && !hasClothingCal) liveStatus = "needs_calibration";
    else if (!isCalibrated) liveStatus = "needs_calibration";
    else liveStatus = "ready";
  }

  const status: ProductReadinessReport["status"] =
    !hasImage || score < 50
      ? "incomplete"
      : missingRequirements.length === 0
        ? "ready"
        : "needs_attention";

  const firstIncomplete = checks.find((c) => c.status !== "complete" && c.fixTo);
  const recommendedAction = firstIncomplete?.fixTo
    ? {
        label:
          firstIncomplete.key === "calibration"
            ? "Calibrate in Studio"
            : firstIncomplete.key === "product_image"
              ? "Upload Image"
              : "Fix Setup",
        to: firstIncomplete.fixTo,
      }
    : null;

  return {
    score,
    status,
    category,
    subtype,
    aiStatus,
    liveStatus,
    checks,
    missingRequirements,
    recommendedAction,
  };
}

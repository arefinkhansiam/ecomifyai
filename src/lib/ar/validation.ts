import type { AssetValidationCheck, AssetValidationResult } from "./types";

export function validateImageMetadata(params: {
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  maxMb?: number;
  requireTransparentFormat?: boolean;
}): AssetValidationResult {
  const checks: AssetValidationCheck[] = [];
  const maxMb = params.maxMb ?? 15;
  const mime = params.mimeType.toLowerCase();
  const okMime = ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(mime);

  checks.push({
    name: "Image format",
    passed: okMime,
    detail: okMime ? `Supported (${params.mimeType})` : `Unsupported MIME type: ${params.mimeType}`,
    severity: okMime ? "info" : "error",
  });

  if (params.requireTransparentFormat) {
    const isAlphaCapable = mime === "image/png" || mime === "image/webp";
    checks.push({
      name: "Transparency support",
      passed: isAlphaCapable,
      detail: isAlphaCapable
        ? "PNG/WebP alpha channel supported for live 2D camera overlay."
        : "JPG/JPEG does not support transparency; upload a transparent PNG or WebP for crisp live camera overlays.",
      severity: isAlphaCapable ? "info" : "warning",
    });
  }

  const okSize = params.sizeBytes > 0 && params.sizeBytes <= maxMb * 1024 * 1024;
  checks.push({
    name: "File size",
    passed: okSize,
    detail: `${(params.sizeBytes / (1024 * 1024)).toFixed(2)} MB (limit ${maxMb} MB)`,
    severity: okSize ? "info" : "error",
  });

  const minRes = Math.min(params.width, params.height);
  const okRes = minRes >= 320;
  checks.push({
    name: "Resolution",
    passed: okRes,
    detail: okRes
      ? `${params.width}×${params.height}px`
      : `${params.width}×${params.height}px is below 320px minimum`,
    severity: okRes ? "info" : "error",
  });

  const highRes = minRes >= 720;
  checks.push({
    name: "Recommended clarity",
    passed: highRes,
    detail: highRes ? "720px+ high-clarity source" : "Under 720px; 1024px+ recommended for crisp try-on",
    severity: highRes ? "info" : "warning",
  });

  const format: AssetValidationResult["format"] =
    mime.includes("png") ? "png" : mime.includes("webp") ? "webp" : "jpg";

  const errorCount = checks.filter((c) => !c.passed && c.severity === "error").length;
  const warnCount = checks.filter((c) => !c.passed && c.severity === "warning").length;

  return {
    valid: errorCount === 0,
    score: Math.max(0, 100 - errorCount * 40 - warnCount * 10),
    format,
    fileSizeBytes: params.sizeBytes,
    checks,
  };
}

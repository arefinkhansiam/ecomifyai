import { validateImageMetadata } from "./validation";
import {
  analyzeRgbaBuffer,
  inferCategoryFromFilename,
  removeUniformBackgroundRgba,
  suggestInitialCalibration,
  type AutoCalibrationSuggestion,
  type CategoryDetectionResult,
  type ImageAnalysisResult,
} from "./auto-pipeline";
import type { ArCategory, ArSubtype, AssetValidationResult } from "./types";

export interface ProcessedImagePipelineOutput {
  validation: AssetValidationResult;
  detection: CategoryDetectionResult;
  analysis: ImageAnalysisResult;
  suggestion: AutoCalibrationSuggestion;
  processedFile: File | null;
  processedPreviewUrl: string | null;
  backgroundRemoved: boolean;
  removedRatio: number;
}

export async function runClientAutoAssetPipeline(
  file: File,
  overrideCategory?: ArCategory,
  overrideSubtype?: ArSubtype,
  hasGlb = false,
): Promise<ProcessedImagePipelineOutput> {
  const bitmap = await createImageBitmap(file);
  const width = bitmap.width;
  const height = bitmap.height;

  const validation = validateImageMetadata({
    mimeType: file.type,
    sizeBytes: file.size,
    width,
    height,
  });

  const detection = inferCategoryFromFilename(file.name, width, height);
  const category = overrideCategory ?? detection.category;
  const subtype = overrideSubtype ?? (overrideCategory ? undefined : detection.subtype);

  // Downscale analysis canvas for fast, deterministic pixel inspection (max 512px)
  const maxSide = 512;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const aw = Math.max(1, Math.round(width * scale));
  const ah = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = aw;
  canvas.height = ah;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close?.();
    throw new Error("Canvas 2D context unavailable for image preparation.");
  }

  ctx.drawImage(bitmap, 0, 0, aw, ah);
  const imgData = ctx.getImageData(0, 0, aw, ah);
  const analysis = analyzeRgbaBuffer(imgData.data, aw, ah);

  let processedFile: File | null = null;
  let processedPreviewUrl: string | null = null;
  let backgroundRemoved = false;
  let removedRatio = 0;
  let finalAnalysis = analysis;

  if (analysis.hasUniformBackground && !analysis.hasExistingTransparency) {
    // Run full-resolution background removal on up to 1280px for crisp AR PNG output
    const outScale = Math.min(1, 1280 / Math.max(width, height));
    const ow = Math.max(1, Math.round(width * outScale));
    const oh = Math.max(1, Math.round(height * outScale));
    const outCanvas = document.createElement("canvas");
    outCanvas.width = ow;
    outCanvas.height = oh;
    const outCtx = outCanvas.getContext("2d");
    if (outCtx) {
      outCtx.drawImage(bitmap, 0, 0, ow, oh);
      const outData = outCtx.getImageData(0, 0, ow, oh);
      const res = removeUniformBackgroundRgba(outData.data, ow, oh, analysis.estimatedBgRgb);
      if (res.removedRatio > 0.05 && res.removedRatio < 0.96) {
        outData.data.set(res.rgba);
        outCtx.putImageData(outData, 0, 0);
        finalAnalysis = analyzeRgbaBuffer(res.rgba, ow, oh);
        const blob = await new Promise<Blob | null>((resolve) => outCanvas.toBlob(resolve, "image/png"));
        if (blob) {
          const base = file.name.replace(/\.[^.]+$/, "");
          processedFile = new File([blob], `${base}-ar.png`, { type: "image/png" });
          processedPreviewUrl = URL.createObjectURL(blob);
          backgroundRemoved = true;
          removedRatio = res.removedRatio;
        }
      }
    }
  }

  bitmap.close?.();

  const suggestion = suggestInitialCalibration({
    category,
    subtype,
    foregroundBox: finalAnalysis.foregroundBox,
    hasGlb,
  });

  return {
    validation,
    detection,
    analysis: finalAnalysis,
    suggestion,
    processedFile,
    processedPreviewUrl,
    backgroundRemoved,
    removedRatio,
  };
}

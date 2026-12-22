import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canTransitionJob, type JobStatus } from "./ar/types";

const ProductIdInput = z.object({ productId: z.string().uuid() });

const CreateJobInput = z.object({
  productId: z.string().uuid(),
  category: z.enum(["eyewear", "jewellery", "clothing", "furniture"]),
  jobType: z.enum(["asset_preparation", "bg_removal", "3d_reconstruction", "glb_optimization", "ai_vto"]),
  idempotencyKey: z.string().min(4).max(128).optional(),
  inputMeta: z.record(z.string(), z.unknown()).optional(),
});

const SaveCalibrationInput = z.object({
  productId: z.string().uuid(),
  assetVersionId: z.string().uuid().optional().nullable(),
  category: z.enum(["eyewear", "jewellery", "clothing", "furniture"]),
  subtype: z.string().optional().nullable(),
  anchorType: z.string().min(1).max(64),
  transform: z.object({
    position: z.tuple([z.number(), z.number(), z.number()]),
    rotation: z.tuple([z.number(), z.number(), z.number()]),
    scale: z.tuple([z.number(), z.number(), z.number()]),
    offset2d: z.tuple([z.number(), z.number()]).optional(),
    scale2d: z.number().optional(),
  }),
  dimensionsCm: z
    .object({
      width: z.number().positive().optional(),
      height: z.number().positive().optional(),
      depth: z.number().positive().optional(),
    })
    .optional(),
  categoryParams: z.record(z.string(), z.unknown()).optional(),
  assetUnit: z.enum(["m", "cm", "mm", "unknown"]).optional(),
  unitScaleFactor: z.number().positive().optional(),
  placementProfile: z.enum(["floor", "surface", "wall"]).optional(),
  publish: z.boolean().optional(),
});

const RegisterAssetVersionInput = z.object({
  productId: z.string().uuid(),
  assetType: z.enum(["original_image", "processed_png", "glb", "usdz", "clothing_overlay"]),
  storagePath: z.string().min(1).max(1024),
  fileSizeBytes: z.number().int().min(0),
  validationResult: z.record(z.string(), z.unknown()),
  qualityScore: z.number().int().min(0).max(100),
  publishImmediately: z.boolean().optional(),
});

const RollbackVersionInput = z.object({
  productId: z.string().uuid(),
  versionId: z.string().uuid(),
});

async function assertProductOwner(supabase: any, productId: string, userId: string) {
  const sb = supabase as any;
  const { data: prod, error } = await sb
    .from("ar_products")
    .select("id, user_id, product_name, ar_mode, ar_subtype, status, ar_customization")
    .eq("id", productId)
    .maybeSingle();
  if (error || !prod || prod.user_id !== userId) {
    throw new Error("Unauthorized or product not found");
  }
  return prod;
}

export const getProductPipelineState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ProductIdInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const product = await assertProductOwner(supabase, data.productId, userId);

    const sb = supabase as any;
    const [{ data: jobs }, { data: versions }, { data: calibrations }] = await Promise.all([
      sb
        .from("ar_processing_jobs")
        .select("*")
        .eq("product_id", data.productId)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(20),
      sb
        .from("ar_asset_versions")
        .select("*")
        .eq("product_id", data.productId)
        .eq("user_id", userId)
        .order("version_number", { ascending: false })
        .limit(30),
      sb
        .from("ar_calibrations")
        .select("*")
        .eq("product_id", data.productId)
        .eq("user_id", userId)
        .order("version_number", { ascending: false })
        .limit(20),
    ]);

    return {
      product,
      jobs: jobs ?? [],
      versions: versions ?? [],
      calibrations: calibrations ?? [],
      gpuWorkerConfigured: !!process.env.GPU_WORKER_URL,
    };
  });

export const createProcessingJob = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => CreateJobInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertProductOwner(supabase, data.productId, userId);

    const sb = supabase as any;
    if (data.idempotencyKey) {
      const { data: existing } = await sb
        .from("ar_processing_jobs")
        .select("*")
        .eq("user_id", userId)
        .eq("idempotency_key", data.idempotencyKey)
        .maybeSingle();
      if (existing) return { job: existing, deduplicated: true };
    }

    const requiresGpu = data.jobType === "3d_reconstruction" || data.jobType === "bg_removal";
    const gpuUrl = process.env.GPU_WORKER_URL;

    if (requiresGpu && !gpuUrl) {
      const { data: job } = await sb
        .from("ar_processing_jobs")
        .insert({
          product_id: data.productId,
          user_id: userId,
          idempotency_key: data.idempotencyKey ?? null,
          category: data.category,
          job_type: data.jobType,
          status: "failed",
          provider: "unconfigured",
          error_message:
            "External GPU worker (GPU_WORKER_URL) is not configured. Upload a pre-built GLB or transparent PNG, or configure GPU_WORKER_URL.",
          input_meta: data.inputMeta ?? {},
        })
        .select()
        .single();
      return { job, deduplicated: false, blocked: true };
    }

    const { data: job, error } = await sb
      .from("ar_processing_jobs")
      .insert({
        product_id: data.productId,
        user_id: userId,
        idempotency_key: data.idempotencyKey ?? null,
        category: data.category,
        job_type: data.jobType,
        status: "queued",
        provider: gpuUrl ? "gpu_worker" : "local_validation",
        input_meta: data.inputMeta ?? {},
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    // If GPU_WORKER_URL is configured, dispatch asynchronously with signed 1h image URL and HMAC callback signature
    if (requiresGpu && gpuUrl) {
      const { signWorkerPayload } = await import("@/lib/worker-crypto.server");
      const { data: prodRow } = await supabase
        .from("ar_products")
        .select("original_image_url, processed_image_url, ar_subtype, extra_images")
        .eq("id", data.productId)
        .maybeSingle();

      const imgPath = (prodRow as any)?.original_image_url || (prodRow as any)?.processed_image_url;
      let inputImageUrl: string | null = null;
      if (imgPath) {
        if (/^https?:\/\//i.test(imgPath)) {
          inputImageUrl = imgPath;
        } else {
          const { data: signed } = await supabase.storage.from("product-images").createSignedUrl(imgPath, 3600);
          inputImageUrl = signed?.signedUrl ?? null;
        }
      }

      const appUrl = (process.env.PUBLIC_APP_URL || "https://easibie.com").replace(/\/$/, "");
      const payloadObj: Record<string, unknown> = {
        jobId: job.id,
        productId: data.productId,
        category: data.category,
        subtype: (prodRow as any)?.ar_subtype ?? null,
        inputImageUrl,
        additionalAngleUrls: [],
        targetPolycount: 40000,
        textureResolution: 1024,
        callbackUrl: `${appUrl}/api/public/ar-worker-callback`,
      };
      const workerToken = process.env.GPU_WORKER_TOKEN || "";
      if (workerToken) {
        payloadObj.signature = signWorkerPayload(JSON.stringify(payloadObj), workerToken);
      }

      fetch(`${gpuUrl.replace(/\/$/, "")}/v1/reconstruct-3d`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(workerToken ? { Authorization: `Bearer ${workerToken}` } : {}),
        },
        body: JSON.stringify(payloadObj),
      }).catch(async (err) => {
        if (canTransitionJob("queued", "failed")) {
          await sb
            .from("ar_processing_jobs")
            .update({ status: "failed", error_message: `Worker dispatch failed: ${err?.message || "unreachable"}` })
            .eq("id", job.id);
        }
      });
    }

    return { job, deduplicated: false, blocked: false };
  });

export const registerAssetVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => RegisterAssetVersionInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertProductOwner(supabase, data.productId, userId);

    const sb = supabase as any;
    const { data: latest } = await sb
      .from("ar_asset_versions")
      .select("version_number")
      .eq("product_id", data.productId)
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextVer = (latest?.version_number ?? 0) + 1;
    const status = data.publishImmediately ? "published" : "ready_for_review";

    const { data: version, error } = await sb
      .from("ar_asset_versions")
      .insert({
        product_id: data.productId,
        user_id: userId,
        version_number: nextVer,
        asset_type: data.assetType,
        storage_path: data.storagePath,
        file_size_bytes: data.fileSizeBytes,
        validation_result: data.validationResult,
        quality_score: data.qualityScore,
        status,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    if (data.publishImmediately) {
      const updates: Record<string, unknown> = {
        status: "ready",
      };
      if (data.assetType === "glb") updates.glb_url = data.storagePath;
      if (data.assetType === "usdz") updates.usdz_url = data.storagePath;
      if (data.assetType === "processed_png") updates.processed_image_url = data.storagePath;

      await supabase.from("ar_products").update(updates as any).eq("id", data.productId).eq("user_id", userId);
    }

    return { version };
  });

export const saveCalibration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SaveCalibrationInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertProductOwner(supabase, data.productId, userId);

    const sb = supabase as any;
    const { data: latest } = await sb
      .from("ar_calibrations")
      .select("version_number")
      .eq("product_id", data.productId)
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextVer = (latest?.version_number ?? 0) + 1;
    const status = data.publish ? "published" : "draft";

    let calibration: any = null;
    const { data: calRow, error } = await sb
      .from("ar_calibrations")
      .insert({
        product_id: data.productId,
        asset_version_id: data.assetVersionId ?? null,
        user_id: userId,
        version_number: nextVer,
        category: data.category,
        subtype: data.subtype ?? null,
        anchor_type: data.anchorType,
        transform: data.transform,
        dimensions_cm: data.dimensionsCm ?? {},
        category_params: data.categoryParams ?? {},
        status,
        created_by: userId,
      })
      .select()
      .single();

    if (error) {
      // If ar_calibrations migration hasn't been applied remotely yet, fall back to ar_products.ar_customization.ar_meta
      if (!/schema cache|not find|does not exist/i.test(error.message)) {
        throw new Error(error.message);
      }
      calibration = {
        id: data.productId,
        product_id: data.productId,
        version_number: nextVer,
        category: data.category,
        anchor_type: data.anchorType,
        transform: data.transform,
        status,
      };
    } else {
      calibration = calRow;
    }

    // Sync active calibration snapshot onto ar_products.ar_customization.ar_meta for fast storefront reads
    if (data.publish || error) {
      const { data: cur } = await supabase
        .from("ar_products")
        .select("ar_customization")
        .eq("id", data.productId)
        .eq("user_id", userId)
        .maybeSingle();
      const prevCust = ((cur as any)?.ar_customization || {}) as Record<string, unknown>;
      const prevMeta = ((prevCust as any)?.ar_meta || {}) as Record<string, unknown>;
      const nextMeta = {
        ...prevMeta,
        category: data.category,
        subtype: data.subtype,
        calibration_id: calibration.id,
        calibration_version: nextVer,
        anchor_type: data.anchorType,
        transform: data.transform,
        dimensionsCm: data.dimensionsCm ?? {},
        category_params: data.categoryParams ?? {},
        ...(data.assetUnit ? { asset_unit: data.assetUnit } : {}),
        ...(data.unitScaleFactor ? { unit_scale_factor: data.unitScaleFactor } : {}),
        ...(data.placementProfile ? { placement_profile: data.placementProfile } : {}),
        ...((data.categoryParams as any)?.clothingAnchors
          ? { clothingAnchors: (data.categoryParams as any).clothingAnchors }
          : {}),
      };
      const updatePayload = {
        ar_mode: data.category,
        ar_category: data.category,
        ar_customization: {
          ...prevCust,
          ar_meta: nextMeta,
        },
      };
      const { error: upErr } = await supabase
        .from("ar_products")
        .update(updatePayload as any)
        .eq("id", data.productId)
        .eq("user_id", userId);
      if (upErr && /check constraint|ar_mode|ar_category|schema cache|does not exist/i.test(upErr.message)) {
        const { ar_category: _omitCat, ...legacyUpdate } = updatePayload;
        await supabase
          .from("ar_products")
          .update({
            ...legacyUpdate,
            ar_mode: data.category === "furniture" ? "furniture" : "fashion",
          } as any)
          .eq("id", data.productId)
          .eq("user_id", userId);
      }
    }

    return { calibration };
  });

export const rollbackAssetVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => RollbackVersionInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertProductOwner(supabase, data.productId, userId);

    const sb = supabase as any;
    const { data: target, error } = await sb
      .from("ar_asset_versions")
      .select("*")
      .eq("id", data.versionId)
      .eq("product_id", data.productId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !target) throw new Error("Asset version not found");

    const updates: Record<string, unknown> = {
      status: "ready",
    };
    if (target.asset_type === "glb") updates.glb_url = target.storage_path;
    else if (target.asset_type === "usdz") updates.usdz_url = target.storage_path;
    else if (target.asset_type === "processed_png" || target.asset_type === "original_image") {
      updates.processed_image_url = target.storage_path;
    }

    await supabase.from("ar_products").update(updates as any).eq("id", data.productId).eq("user_id", userId);
    await sb
      .from("ar_asset_versions")
      .update({ status: "published" })
      .eq("id", target.id);

    return { ok: true, restoredVersion: target.version_number };
  });

export const updateJobStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      jobId: z.string().uuid(),
      nextStatus: z.string(),
      errorMessage: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const sb = supabase as any;
    const { data: job } = await sb
      .from("ar_processing_jobs")
      .select("id, status, user_id")
      .eq("id", data.jobId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!job) throw new Error("Job not found");
    if (!canTransitionJob(job.status as JobStatus, data.nextStatus as JobStatus)) {
      throw new Error(`Invalid job transition: ${job.status} -> ${data.nextStatus}`);
    }

    const { data: updated, error } = await sb
      .from("ar_processing_jobs")
      .update({
        status: data.nextStatus,
        error_message: data.errorMessage ?? null,
        updated_at: new Date().toISOString(),
        ...(data.nextStatus === "published" || data.nextStatus === "failed" || data.nextStatus === "cancelled"
          ? { completed_at: new Date().toISOString() }
          : {}),
      })
      .eq("id", data.jobId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { job: updated };
  });

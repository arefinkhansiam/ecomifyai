import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { verifyWorkerCallbackSignature } from "@/lib/worker-crypto.server";

const CallbackSchema = z.object({
  jobId: z.string().uuid(),
  productId: z.string().uuid(),
  status: z.enum(["completed", "failed"]),
  glbStoragePath: z.string().min(1).max(1024).optional(),
  fileSizeBytes: z.number().int().nonnegative().optional(),
  polycount: z.number().int().nonnegative().optional(),
  errorMessage: z.string().max(1000).optional(),
  metrics: z
    .object({
      inferenceTimeMs: z.number().optional(),
      preprocessingTimeMs: z.number().optional(),
      optimizationTimeMs: z.number().optional(),
    })
    .optional(),
  validation: z
    .object({
      validGlb: z.boolean(),
      hasNormals: z.boolean().optional(),
      hasPbrMaterial: z.boolean().optional(),
    })
    .optional(),
  signature: z.string().optional(),
});

export const Route = createFileRoute("/api/public/ar-worker-callback")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const workerToken = process.env.GPU_WORKER_TOKEN;
        if (!workerToken) {
          return Response.json(
            { error: "GPU_WORKER_TOKEN is not configured" },
            { status: 503 },
          );
        }

        const rawBody = await request.text();
        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(rawBody);
        } catch {
          return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
        }

        const headerSig = request.headers.get("x-easibie-signature");
        const bodySig =
          typeof (parsedJson as any)?.signature === "string"
            ? (parsedJson as any).signature
            : undefined;

        if (!verifyWorkerCallbackSignature(rawBody, headerSig || bodySig, workerToken)) {
          return Response.json({ error: "Invalid worker signature" }, { status: 401 });
        }

        const parsed = CallbackSchema.safeParse(parsedJson);
        if (!parsed.success) {
          return Response.json(
            { error: parsed.error.issues[0]?.message || "Invalid callback payload" },
            { status: 400 },
          );
        }

        const data = parsed.data;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const sb = supabaseAdmin as any;

        const { data: job, error: jobErr } = await sb
          .from("ar_processing_jobs")
          .select("id, user_id, product_id, status")
          .eq("id", data.jobId)
          .eq("product_id", data.productId)
          .maybeSingle();

        if (jobErr || !job) {
          return Response.json({ error: "Processing job not found" }, { status: 404 });
        }

        const nowIso = new Date().toISOString();
        const totalDurationMs =
          (data.metrics?.inferenceTimeMs ?? 0) +
          (data.metrics?.preprocessingTimeMs ?? 0) +
          (data.metrics?.optimizationTimeMs ?? 0);

        if (data.status === "failed" || !data.glbStoragePath || data.validation?.validGlb === false) {
          const errMsg = data.errorMessage || "3D reconstruction failed quality validation.";
          await sb
            .from("ar_processing_jobs")
            .update({
              status: "failed",
              error_message: errMsg,
              duration_ms: totalDurationMs || null,
              output_meta: { metrics: data.metrics, validation: data.validation },
              updated_at: nowIso,
              completed_at: nowIso,
            })
            .eq("id", data.jobId);

          await sb
            .from("ar_products")
            .update({ error_message: errMsg, processing_step: "failed" })
            .eq("id", data.productId);

          return Response.json({ ok: true, status: "failed" }, { status: 200 });
        }

        // Prevent path traversal / cross-tenant storage injection
        if (!data.glbStoragePath.startsWith(`${job.user_id}/`)) {
          return Response.json({ error: "Invalid storage path ownership" }, { status: 403 });
        }

        const { data: latestVer } = await sb
          .from("ar_asset_versions")
          .select("version_number")
          .eq("product_id", data.productId)
          .order("version_number", { ascending: false })
          .limit(1)
          .maybeSingle();

        const nextVer = (latestVer?.version_number ?? 0) + 1;
        const qualityScore = data.validation?.hasNormals && data.validation?.hasPbrMaterial ? 95 : 80;

        await sb.from("ar_asset_versions").insert({
          product_id: data.productId,
          user_id: job.user_id,
          version_number: nextVer,
          asset_type: "glb",
          storage_path: data.glbStoragePath,
          file_size_bytes: data.fileSizeBytes ?? 0,
          validation_result: {
            valid: true,
            polycount: data.polycount ?? 0,
            ...(data.validation ?? {}),
          },
          quality_score: qualityScore,
          status: "ready_for_review",
        });

        await sb
          .from("ar_processing_jobs")
          .update({
            status: "ready_for_review",
            duration_ms: totalDurationMs || null,
            output_meta: {
              glbStoragePath: data.glbStoragePath,
              polycount: data.polycount,
              metrics: data.metrics,
              validation: data.validation,
            },
            error_message: null,
            updated_at: nowIso,
            completed_at: nowIso,
          })
          .eq("id", data.jobId);

        await sb
          .from("ar_products")
          .update({
            glb_url: data.glbStoragePath,
            status: "ready",
            processing_step: "ready_for_review",
            processing_progress: 100,
            error_message: null,
          })
          .eq("id", data.productId);

        return Response.json({ ok: true, status: "ready_for_review", versionNumber: nextVer }, { status: 200 });
      },
    },
  },
});

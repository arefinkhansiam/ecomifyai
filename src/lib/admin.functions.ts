import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canTransitionJob } from "@/lib/ar/types";

function isAdminUser(userId: string, email?: string | null): boolean {
  const rawIds = (process.env.ADMIN_USER_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const rawEmails = (process.env.ADMIN_EMAILS || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (rawIds.includes(userId)) return true;
  if (email && rawEmails.includes(email.toLowerCase())) return true;
  return false;
}

export const getAdminOperationsOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: { user: auth } } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");
    if (!isAdminUser(auth.id, auth.email)) {
    return {
      authorized: false as const,
      reason: "Admin access requires your user ID or email in ADMIN_USER_IDS / ADMIN_EMAILS.",
    };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const sb = supabaseAdmin as any;

  const [jobsRes, productsRes, plansRes, eventsRes] = await Promise.all([
    sb
      .from("ar_processing_jobs")
      .select("id, product_id, user_id, job_type, status, attempts, error_message, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(50),
    sb
      .from("ar_products")
      .select("id, ar_mode, status", { count: "exact" })
      .limit(200),
    sb
      .from("user_plans")
      .select("plan, billing_status")
      .limit(200),
    sb
      .from("tryon_events")
      .select("event_type, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const jobs = (jobsRes.data ?? []) as any[];
  const failedJobs = jobs.filter((j) => j.status === "failed");
  const activeJobs = jobs.filter((j) => ["queued", "validating", "preprocessing", "generating", "optimizing"].includes(j.status));

  return {
    authorized: true as const,
    systemHealth: {
      lovableCloudDb: !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      lovableCloudAi: !!process.env.LOVABLE_API_KEY,
      gpuWorkerOptional: !!process.env.GPU_WORKER_URL,
      shopifyIntegration: !!process.env.SHOPIFY_API_KEY && !!process.env.SHOPIFY_API_SECRET,
    },
    counts: {
      totalProducts: productsRes.count ?? (productsRes.data?.length ?? 0),
      totalJobsLoaded: jobs.length,
      failedJobs: failedJobs.length,
      activeJobs: activeJobs.length,
      recentEvents: eventsRes.data?.length ?? 0,
      paidSubscriptions: ((plansRes.data ?? []) as any[]).filter((p) => p.plan !== "free" && p.billing_status === "active").length,
    },
    jobs,
  };
});

export const retryProcessingJob = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { jobId: string }) => d)
  .handler(async ({ context, data }) => {
    const { data: { user: auth } } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");
    if (!isAdminUser(auth.id, auth.email)) {
      throw new Error("Admin authorization required.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const sb = supabaseAdmin as any;
    const { data: job, error } = await sb
      .from("ar_processing_jobs")
      .select("id, status, attempts")
      .eq("id", data.jobId)
      .maybeSingle();
    if (error || !job) throw new Error("Processing job not found.");

    if (!canTransitionJob(job.status as any, "queued")) {
      throw new Error(`Cannot retry job from status '${job.status}'.`);
    }

    const { error: upErr } = await sb
      .from("ar_processing_jobs")
      .update({
        status: "queued",
        error_message: null,
        attempts: (job.attempts ?? 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.jobId);
    if (upErr) throw new Error(upErr.message);

    return { ok: true };
  });

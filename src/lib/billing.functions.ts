import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const downgradeToFreePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: { user: auth } } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_plans")
      .upsert({ user_id: auth.id, plan: "free", billing_status: "active" }, { onConflict: "user_id" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

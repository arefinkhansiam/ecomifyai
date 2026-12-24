import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getPlanConfig, normalizePlanId } from "./plans";

const SwitchPlanInput = z.object({
  plan: z.enum(["free", "starter", "growth", "scale"]),
});

export const switchWorkspacePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SwitchPlanInput.parse(d))
  .handler(async ({ data, context }) => {
    const {
      data: { user: auth },
    } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const sb = supabaseAdmin as any;
    const nextPlan = getPlanConfig(normalizePlanId(data.plan));

    const { data: existingPlan } = await sb
      .from("user_plans")
      .select("plan, billing_status, billing_start_date, billing_end_date")
      .eq("user_id", auth.id)
      .maybeSingle();

    const prevPlan = getPlanConfig(existingPlan?.plan);
    const now = new Date();
    const cycleStart = existingPlan?.billing_start_date ?? now.toISOString();
    const cycleEndDate = new Date(cycleStart);
    cycleEndDate.setUTCMonth(cycleEndDate.getUTCMonth() + 1);
    const cycleEnd = existingPlan?.billing_end_date ?? cycleEndDate.toISOString();

    // Update user_plans without deleting any existing merchant products
    const { error: planErr } = await sb.from("user_plans").upsert(
      {
        user_id: auth.id,
        plan: nextPlan.id,
        ar_product_limit: nextPlan.productLimit,
        billing_status: "active",
        billing_start_date: cycleStart,
        billing_end_date: cycleEnd,
      },
      { onConflict: "user_id" },
    );
    if (planErr) throw new Error(planErr.message);

    // Ensure credit wallet exists, then update allocation cleanly without duplicate allocation
    await sb.rpc("ensure_and_reset_credit_wallet", { p_merchant_id: auth.id });
    const { data: wallet } = await sb
      .from("credit_wallets")
      .select("*")
      .eq("merchant_id", auth.id)
      .maybeSingle();

    if (wallet) {
      let nextAvailable = Number(wallet.available_credits ?? nextPlan.monthlyCredits);
      const delta = nextPlan.monthlyCredits - prevPlan.monthlyCredits;
      if (delta > 0) {
        nextAvailable = Math.min(nextPlan.monthlyCredits, nextAvailable + delta);
        const idemKey = `plan_upgrade:${nextPlan.id}:${wallet.billing_cycle_start}`;
        await sb
          .from("credit_ledger")
          .insert({
            merchant_id: auth.id,
            operation_type: "plan_upgrade",
            feature_id: `plan_${nextPlan.id}`,
            feature_label: `Plan Upgraded to ${nextPlan.name}`,
            credits_changed: delta,
            balance_after: nextAvailable,
            transaction_status: "completed",
            idempotency_key: idemKey,
          })
          .then(() => {});
      } else if (delta < 0) {
        nextAvailable = Math.min(nextAvailable, nextPlan.monthlyCredits);
      }

      await sb
        .from("credit_wallets")
        .update({
          monthly_allocated_credits: nextPlan.monthlyCredits,
          available_credits: nextAvailable,
          updated_at: new Date().toISOString(),
        })
        .eq("merchant_id", auth.id);
    }

    return { ok: true, plan: nextPlan.id, productLimit: nextPlan.productLimit, monthlyCredits: nextPlan.monthlyCredits };
  });

export const downgradeToFreePlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const {
      data: { user: auth },
    } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_plans")
      .upsert(
        { user_id: auth.id, plan: "free", ar_product_limit: 5, billing_status: "active" },
        { onConflict: "user_id" },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

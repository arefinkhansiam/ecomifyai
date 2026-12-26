import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  DEFAULT_TOOL_COSTS,
  OUT_OF_CREDITS_MESSAGE,
  checkProductCapacity,
  type CreditLedgerEntry,
  type CreditWalletState,
  type ToolCostConfig,
} from "./credits";
import { ESTIMATED_GEMINI_IMAGE_COST_USD, getPlanConfig, normalizePlanId } from "./plans";

export interface ReserveCreditResult {
  ok: boolean;
  ledgerId?: string;
  cost: number;
  availableCredits: number;
  requiredCredits?: number;
  deduplicated?: boolean;
  degraded?: boolean;
  error?: string;
  message?: string;
}

export function isTransientCreditRpcError(err: unknown): boolean {
  const msg = String(
    (err as any)?.message ?? (err as any)?.details ?? (err as any)?.hint ?? err ?? "",
  ).toLowerCase();
  const code = String((err as any)?.code ?? "").toUpperCase();
  if (["55P03", "57014", "08000", "08003", "08006"].includes(code)) return true;
  return (
    msg.includes("lock timeout") ||
    msg.includes("statement timeout") ||
    msg.includes("canceling statement") ||
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("connection") ||
    msg.includes("fetch failed") ||
    msg.includes("network") ||
    msg.includes("econnreset") ||
    msg.includes("etimedout") ||
    msg.includes("econnrefused") ||
    msg.includes("socket hang up") ||
    msg.includes("pgrst") ||
    msg.includes("502") ||
    msg.includes("503") ||
    msg.includes("504")
  );
}

export async function getMerchantCreditWallet(merchantId: string): Promise<CreditWalletState> {
  const sb = supabaseAdmin as any;

  const { data: planRow } = await sb
    .from("user_plans")
    .select("plan, billing_status, billing_start_date, billing_end_date")
    .eq("user_id", merchantId)
    .maybeSingle();

  const plan = getPlanConfig(planRow?.plan);
  const subStatus = (planRow?.billing_status || "active") as CreditWalletState["subscriptionStatus"];

  const { data: rpcWallet, error: rpcErr } = await sb.rpc("ensure_and_reset_credit_wallet", {
    p_merchant_id: merchantId,
  });

  if (!rpcErr && rpcWallet) {
    return {
      merchantId,
      planId: plan.id,
      subscriptionStatus: subStatus,
      monthlyAllocatedCredits: Number(rpcWallet.monthly_allocated_credits ?? plan.monthlyCredits),
      monthlyUsedCredits: Number(rpcWallet.monthly_used_credits ?? 0),
      availableCredits: Number(rpcWallet.available_credits ?? plan.monthlyCredits),
      billingCycleStart: rpcWallet.billing_cycle_start ?? new Date().toISOString(),
      billingCycleEnd:
        rpcWallet.billing_cycle_end ?? new Date(Date.now() + 30 * 86400_000).toISOString(),
      lastResetAt: rpcWallet.last_reset_at ?? new Date().toISOString(),
    };
  }

  // Fallback read if RPC hasn't been applied remotely yet
  const { data: walletRow } = await sb
    .from("credit_wallets")
    .select("*")
    .eq("merchant_id", merchantId)
    .maybeSingle();

  if (walletRow) {
    return {
      merchantId,
      planId: plan.id,
      subscriptionStatus: subStatus,
      monthlyAllocatedCredits: Number(walletRow.monthly_allocated_credits ?? plan.monthlyCredits),
      monthlyUsedCredits: Number(walletRow.monthly_used_credits ?? 0),
      availableCredits: Number(walletRow.available_credits ?? plan.monthlyCredits),
      billingCycleStart: walletRow.billing_cycle_start,
      billingCycleEnd: walletRow.billing_cycle_end,
      lastResetAt: walletRow.last_reset_at,
    };
  }

  const now = new Date();
  const next = new Date(now);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return {
    merchantId,
    planId: plan.id,
    subscriptionStatus: subStatus,
    monthlyAllocatedCredits: plan.monthlyCredits,
    monthlyUsedCredits: 0,
    availableCredits: plan.monthlyCredits,
    billingCycleStart: planRow?.billing_start_date ?? now.toISOString(),
    billingCycleEnd: planRow?.billing_end_date ?? next.toISOString(),
    lastResetAt: now.toISOString(),
  };
}

export async function reserveMerchantCredits(params: {
  merchantId: string;
  featureId: string;
  idempotencyKey?: string;
  referenceId?: string;
  featureLabel?: string;
  estimatedCostUsd?: number | null;
  allowFailOpenOnTransient?: boolean;
}): Promise<ReserveCreditResult> {
  const sb = supabaseAdmin as any;
  const tool = DEFAULT_TOOL_COSTS[params.featureId];
  const estUsd =
    params.estimatedCostUsd !== undefined
      ? params.estimatedCostUsd
      : tool?.category === "tryon"
        ? Number(process.env.GEMINI_ESTIMATED_IMAGE_COST_USD || ESTIMATED_GEMINI_IMAGE_COST_USD)
        : tool?.estimatedApiCostUsd ?? null;
  const failOpen =
    params.allowFailOpenOnTransient ?? process.env.CREDITS_FAIL_OPEN_ON_TRANSIENT === "true";

  try {
    const { data, error } = await sb.rpc("reserve_merchant_credits", {
      p_merchant_id: params.merchantId,
      p_feature_id: params.featureId,
      p_idempotency_key: params.idempotencyKey ?? null,
      p_reference_id: params.referenceId ?? null,
      p_feature_label: params.featureLabel ?? tool?.featureLabel ?? params.featureId,
      p_estimated_cost_usd: estUsd,
    });

    if (error) {
      console.error("[credits] reserve_merchant_credits RPC error:", error.message);
      if (failOpen && isTransientCreditRpcError(error)) {
        console.warn("[credits] transient RPC error; gracefully degrading reservation");
        return {
          ok: true,
          degraded: true,
          cost: tool?.creditCost ?? 1,
          availableCredits: 0,
        };
      }
      return {
        ok: false,
        cost: tool?.creditCost ?? 1,
        availableCredits: 0,
        error: "credit_system_unavailable",
        message: "Credit verification unavailable. Please try again.",
      };
    }

    if (!data?.ok) {
      return {
        ok: false,
        cost: Number(data?.required_credits ?? tool?.creditCost ?? 1),
        requiredCredits: Number(data?.required_credits ?? tool?.creditCost ?? 1),
        availableCredits: Number(data?.available_credits ?? 0),
        error: data?.error ?? "insufficient_credits",
        message: OUT_OF_CREDITS_MESSAGE,
      };
    }

    return {
      ok: true,
      ledgerId: data.ledger_id,
      cost: Number(data.cost ?? 1),
      availableCredits: Number(data.available_credits ?? 0),
      deduplicated: Boolean(data.deduplicated),
    };
  } catch (err: any) {
    console.error("[credits] reserve_merchant_credits exception:", err?.message ?? err);
    if (failOpen && isTransientCreditRpcError(err)) {
      console.warn("[credits] transient exception; gracefully degrading reservation");
      return {
        ok: true,
        degraded: true,
        cost: tool?.creditCost ?? 1,
        availableCredits: 0,
      };
    }
    return {
      ok: false,
      cost: tool?.creditCost ?? 1,
      availableCredits: 0,
      error: "credit_system_unavailable",
      message: "Credit verification unavailable. Please try again.",
    };
  }
}

export async function finalizeMerchantCreditReservation(
  ledgerId?: string,
  actualCostUsd?: number | null,
): Promise<void> {
  if (!ledgerId) return;
  try {
    const sb = supabaseAdmin as any;
    const { error } = await sb.rpc("finalize_credit_reservation", {
      p_ledger_id: ledgerId,
      p_actual_cost_usd: actualCostUsd ?? null,
    });
    if (error) {
      console.error("[credits] finalize_credit_reservation error:", error.message);
    }
  } catch (err: any) {
    console.error("[credits] finalize_credit_reservation exception:", err?.message ?? err);
  }
}

export async function refundMerchantCreditReservation(
  ledgerId?: string,
  reason = "operation_failed",
): Promise<void> {
  if (!ledgerId) return;
  try {
    const sb = supabaseAdmin as any;
    const { error } = await sb.rpc("refund_credit_reservation", {
      p_ledger_id: ledgerId,
      p_reason: reason,
    });
    if (error) {
      console.error("[credits] refund_credit_reservation error:", error.message);
    }
  } catch (err: any) {
    console.error("[credits] refund_credit_reservation exception:", err?.message ?? err);
  }
}

export async function getMerchantCreditLedger(
  merchantId: string,
  limit = 50,
): Promise<CreditLedgerEntry[]> {
  const sb = supabaseAdmin as any;
  const { data, error } = await sb
    .from("credit_ledger")
    .select("*")
    .eq("merchant_id", merchantId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];

  return (data as any[]).map((row) => ({
    id: row.id,
    merchantId: row.merchant_id,
    operationType: row.operation_type,
    featureId: row.feature_id,
    featureLabel: row.feature_label,
    creditsChanged: Number(row.credits_changed),
    balanceAfter: Number(row.balance_after),
    transactionStatus: row.transaction_status,
    idempotencyKey: row.idempotency_key,
    referenceId: row.reference_id,
    estimatedCostUsd: row.estimated_cost_usd != null ? Number(row.estimated_cost_usd) : null,
    actualCostUsd: row.actual_cost_usd != null ? Number(row.actual_cost_usd) : null,
    createdAt: row.created_at,
  }));
}

export async function getConfiguredToolCosts(): Promise<ToolCostConfig[]> {
  const sb = supabaseAdmin as any;
  const { data, error } = await sb
    .from("credit_tool_costs")
    .select("*")
    .eq("is_active", true)
    .order("category", { ascending: true });

  if (error || !data || data.length === 0) {
    return Object.values(DEFAULT_TOOL_COSTS);
  }

  return (data as any[]).map((r) => ({
    featureId: r.feature_id,
    featureLabel: r.feature_label,
    category: r.category,
    creditCost: Number(r.credit_cost),
    estimatedApiCostUsd: r.estimated_api_cost_usd != null ? Number(r.estimated_api_cost_usd) : null,
  }));
}

export async function getMerchantProductCapacity(merchantId: string) {
  const sb = supabaseAdmin as any;
  const [{ count }, { data: planRow }] = await Promise.all([
    sb
      .from("ar_products")
      .select("id", { count: "exact", head: true })
      .eq("user_id", merchantId),
    sb.from("user_plans").select("plan").eq("user_id", merchantId).maybeSingle(),
  ]);

  const activeCount = count ?? 0;
  return checkProductCapacity(activeCount, normalizePlanId(planRow?.plan));
}

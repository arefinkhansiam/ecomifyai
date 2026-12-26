import { getPlanConfig, normalizePlanId, type PlanId } from "./plans";

export type CreditOperationType =
  | "deduction"
  | "refund"
  | "monthly_reset"
  | "plan_upgrade"
  | "adjustment";

export type CreditTransactionStatus =
  | "reserved"
  | "completed"
  | "refunded"
  | "failed";

export interface ToolCostConfig {
  featureId: string;
  featureLabel: string;
  category: "tryon" | "utility_tool" | "ai_tool";
  creditCost: number;
  estimatedApiCostUsd?: number | null;
}

export const DEFAULT_TOOL_COSTS: Record<string, ToolCostConfig> = {
  ai_photo_tryon: {
    featureId: "ai_photo_tryon",
    featureLabel: "AI Photo Try-On",
    category: "tryon",
    creditCost: 1,
    estimatedApiCostUsd: 0.045,
  },
  ai_photo_tryon_regeneration: {
    featureId: "ai_photo_tryon_regeneration",
    featureLabel: "AI Photo Try-On Regeneration",
    category: "tryon",
    creditCost: 1,
    estimatedApiCostUsd: 0.045,
  },
  profit_calculator: {
    featureId: "profit_calculator",
    featureLabel: "Profit Calculator",
    category: "utility_tool",
    creditCost: 1,
  },
  roas_calculator: {
    featureId: "roas_calculator",
    featureLabel: "ROAS Calculator",
    category: "utility_tool",
    creditCost: 1,
  },
  shipping_calculator: {
    featureId: "shipping_calculator",
    featureLabel: "Shipping Calculator",
    category: "utility_tool",
    creditCost: 1,
  },
  discount_calculator: {
    featureId: "discount_calculator",
    featureLabel: "Discount Calculator",
    category: "utility_tool",
    creditCost: 1,
  },
  pricing_calculator: {
    featureId: "pricing_calculator",
    featureLabel: "Product Pricing Calculator",
    category: "utility_tool",
    creditCost: 1,
  },
  size_converter: {
    featureId: "size_converter",
    featureLabel: "Size Converter",
    category: "utility_tool",
    creditCost: 1,
  },
  product_title_generator: {
    featureId: "product_title_generator",
    featureLabel: "Product Title Generator",
    category: "ai_tool",
    creditCost: 1,
  },
  product_description_generator: {
    featureId: "product_description_generator",
    featureLabel: "Product Description Generator",
    category: "ai_tool",
    creditCost: 1,
  },
  image_compressor: {
    featureId: "image_compressor",
    featureLabel: "Image Compressor",
    category: "utility_tool",
    creditCost: 1,
  },
  background_remover: {
    featureId: "background_remover",
    featureLabel: "Background Remover",
    category: "ai_tool",
    creditCost: 1,
  },
};

export interface CreditWalletState {
  merchantId: string;
  planId: PlanId;
  subscriptionStatus: "active" | "trialing" | "cancelled" | "expired" | "past_due";
  monthlyAllocatedCredits: number;
  monthlyUsedCredits: number;
  availableCredits: number;
  billingCycleStart: string;
  billingCycleEnd: string;
  lastResetAt: string;
}

export interface CreditLedgerEntry {
  id: string;
  merchantId: string;
  operationType: CreditOperationType;
  featureId: string;
  featureLabel: string;
  creditsChanged: number;
  balanceAfter: number;
  transactionStatus: CreditTransactionStatus;
  idempotencyKey?: string | null;
  referenceId?: string | null;
  estimatedCostUsd?: number | null;
  actualCostUsd?: number | null;
  createdAt: string;
}

export const OUT_OF_CREDITS_MESSAGE =
  "You're out of credits. Upgrade your plan or purchase additional credits to continue.";

export const STOREFRONT_LIMIT_REACHED_MESSAGE_EN =
  "This store has temporarily reached its monthly virtual try-on limit. Please contact the store owner.";

export const STOREFRONT_LIMIT_REACHED_MESSAGE_BN =
  "এই স্টোরটি সাময়িকভাবে তাদের মাসিক ভার্চুয়াল ট্রাই-অন সীমায় পৌঁছেছে। অনুগ্রহ করে স্টোর মালিকের সাথে যোগাযোগ করুন।";

export function detectShopperLanguage(preferred?: "en" | "bn"): "en" | "bn" {
  if (preferred === "bn" || preferred === "en") return preferred;
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage?.getItem("easibie_lang");
      if (stored === "bn" || stored === "en") return stored;
    } catch {}
    if (typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("bn")) {
      return "bn";
    }
  }
  return "en";
}

export function getShopperTryOnErrorMessage(
  status: number,
  body?: { error?: string; reason?: string; message?: string } | null,
  preferredLang?: "en" | "bn",
): string {
  const lang = detectShopperLanguage(preferredLang);
  if (
    status === 402 ||
    body?.error === "insufficient_credits" ||
    body?.reason === "credits_exhausted"
  ) {
    return lang === "bn"
      ? STOREFRONT_LIMIT_REACHED_MESSAGE_BN
      : STOREFRONT_LIMIT_REACHED_MESSAGE_EN;
  }
  if (status === 429 || body?.reason === "busy") {
    return lang === "bn"
      ? "এখন প্রচুর চাপ রয়েছে — অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।"
      : "AI try-on is busy right now — please try again in a moment.";
  }
  return lang === "bn"
    ? "ভার্চুয়াল ট্রাই-অন সাময়িকভাবে অনুপলব্ধ। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।"
    : "Virtual try-on is temporarily unavailable. Please try again in a moment.";
}

export function checkProductCapacity(activeCount: number, planId: string | null | undefined) {
  const plan = getPlanConfig(planId);
  const allowed = activeCount < plan.productLimit;
  return {
    allowed,
    activeCount,
    productLimit: plan.productLimit,
    planId: plan.id,
    planName: plan.name,
    message: allowed
      ? null
      : `You've reached your ${plan.name} plan limit of ${plan.productLimit} active products. Upgrade your plan to add more products.`,
  };
}

export function addOneMonthIso(iso: string): string {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString();
}

/**
 * In-memory atomic Universal Credit Ledger used for unit testing and deterministic verification
 * of concurrency, idempotency, refunds, and billing-cycle resets.
 */
export class InMemoryCreditStore {
  private wallets = new Map<string, CreditWalletState>();
  private ledger: CreditLedgerEntry[] = [];
  private idempotencyIndex = new Map<string, string>(); // `${merchantId}:${key}` -> ledgerId
  private toolCosts: Record<string, ToolCostConfig> = { ...DEFAULT_TOOL_COSTS };

  constructor(initialWallets?: CreditWalletState[]) {
    for (const w of initialWallets ?? []) {
      this.wallets.set(w.merchantId, { ...w });
    }
  }

  setToolCost(featureId: string, cost: number) {
    const existing = this.toolCosts[featureId] ?? {
      featureId,
      featureLabel: featureId,
      category: "utility_tool" as const,
      creditCost: cost,
    };
    this.toolCosts[featureId] = { ...existing, creditCost: cost };
  }

  initWallet(
    merchantId: string,
    planId: PlanId,
    nowIso = new Date().toISOString(),
    subscriptionStatus: CreditWalletState["subscriptionStatus"] = "active",
  ): CreditWalletState {
    const plan = getPlanConfig(planId);
    const wallet: CreditWalletState = {
      merchantId,
      planId: plan.id,
      subscriptionStatus,
      monthlyAllocatedCredits: plan.monthlyCredits,
      monthlyUsedCredits: 0,
      availableCredits: plan.monthlyCredits,
      billingCycleStart: nowIso,
      billingCycleEnd: addOneMonthIso(nowIso),
      lastResetAt: nowIso,
    };
    this.wallets.set(merchantId, wallet);
    return { ...wallet };
  }

  getWallet(merchantId: string, nowIso = new Date().toISOString()): CreditWalletState {
    let w = this.wallets.get(merchantId);
    if (!w) {
      w = this.initWallet(merchantId, "free", nowIso);
    }
    this.applyMonthlyResetIfDue(w, nowIso);
    return { ...w };
  }

  getLedger(merchantId: string): CreditLedgerEntry[] {
    return this.ledger.filter((e) => e.merchantId === merchantId).map((e) => ({ ...e }));
  }

  private applyMonthlyResetIfDue(w: CreditWalletState, nowIso: string) {
    const nowMs = Date.parse(nowIso);
    if (Number.isNaN(nowMs)) return;

    const canRenew = w.planId === "free" || w.subscriptionStatus === "active" || w.subscriptionStatus === "trialing";
    if (!canRenew) return;

    if (nowMs < Date.parse(w.billingCycleEnd)) return;

    while (Date.parse(w.billingCycleEnd) <= nowMs) {
      w.billingCycleStart = w.billingCycleEnd;
      w.billingCycleEnd = addOneMonthIso(w.billingCycleEnd);
    }

    const cycleKey = `${w.merchantId}:monthly_reset:${w.billingCycleStart}`;
    if (this.idempotencyIndex.has(cycleKey)) return;

    const alloc = getPlanConfig(w.planId).monthlyCredits;
    w.monthlyAllocatedCredits = alloc;
    w.monthlyUsedCredits = 0;
    w.availableCredits = alloc;
    w.lastResetAt = nowIso;

    const entryId = `led_${this.ledger.length + 1}`;
    this.idempotencyIndex.set(cycleKey, entryId);
    this.ledger.push({
      id: entryId,
      merchantId: w.merchantId,
      operationType: "monthly_reset",
      featureId: "monthly_allocation",
      featureLabel: `Monthly Credit Reset (${getPlanConfig(w.planId).name})`,
      creditsChanged: alloc,
      balanceAfter: alloc,
      transactionStatus: "completed",
      idempotencyKey: `monthly_reset:${w.billingCycleStart}`,
      createdAt: nowIso,
    });
  }

  reserve(params: {
    merchantId: string;
    featureId: string;
    idempotencyKey?: string;
    referenceId?: string;
    nowIso?: string;
  }) {
    const nowIso = params.nowIso ?? new Date().toISOString();
    const w = this.wallets.get(params.merchantId) ?? this.initWallet(params.merchantId, "free", nowIso);
    this.applyMonthlyResetIfDue(w, nowIso);

    if (params.idempotencyKey) {
      const existingId = this.idempotencyIndex.get(`${params.merchantId}:${params.idempotencyKey}`);
      if (existingId) {
        const existing = this.ledger.find((e) => e.id === existingId)!;
        return {
          ok: true as const,
          deduplicated: true,
          ledgerId: existing.id,
          cost: Math.abs(existing.creditsChanged),
          availableCredits: w.availableCredits,
        };
      }
    }

    const tool = this.toolCosts[params.featureId];
    const cost = tool?.creditCost ?? 1;
    const label = tool?.featureLabel ?? params.featureId;

    if (w.availableCredits < cost) {
      return {
        ok: false as const,
        error: "insufficient_credits" as const,
        availableCredits: w.availableCredits,
        requiredCredits: cost,
        message: OUT_OF_CREDITS_MESSAGE,
      };
    }

    w.availableCredits -= cost;
    w.monthlyUsedCredits += cost;

    const entryId = `led_${this.ledger.length + 1}`;
    if (params.idempotencyKey) {
      this.idempotencyIndex.set(`${params.merchantId}:${params.idempotencyKey}`, entryId);
    }
    this.ledger.push({
      id: entryId,
      merchantId: params.merchantId,
      operationType: "deduction",
      featureId: params.featureId,
      featureLabel: label,
      creditsChanged: -cost,
      balanceAfter: w.availableCredits,
      transactionStatus: "reserved",
      idempotencyKey: params.idempotencyKey ?? null,
      referenceId: params.referenceId ?? null,
      estimatedCostUsd: tool?.estimatedApiCostUsd ?? null,
      createdAt: nowIso,
    });

    return {
      ok: true as const,
      deduplicated: false,
      ledgerId: entryId,
      cost,
      availableCredits: w.availableCredits,
    };
  }

  finalize(ledgerId: string, actualCostUsd?: number) {
    const entry = this.ledger.find((e) => e.id === ledgerId);
    if (!entry || entry.transactionStatus !== "reserved") return false;
    entry.transactionStatus = "completed";
    if (typeof actualCostUsd === "number") entry.actualCostUsd = actualCostUsd;
    return true;
  }

  refund(ledgerId: string, reason = "operation_failed", nowIso = new Date().toISOString()) {
    const entry = this.ledger.find((e) => e.id === ledgerId);
    if (!entry || entry.transactionStatus !== "reserved") {
      return { ok: false as const, alreadyResolved: true };
    }
    const w = this.wallets.get(entry.merchantId)!;
    const amt = Math.abs(entry.creditsChanged);
    entry.transactionStatus = "refunded";
    w.availableCredits += amt;
    w.monthlyUsedCredits = Math.max(0, w.monthlyUsedCredits - amt);

    const refundKey = `${entry.merchantId}:refund:${ledgerId}`;
    if (!this.idempotencyIndex.has(refundKey)) {
      const refId = `led_${this.ledger.length + 1}`;
      this.idempotencyIndex.set(refundKey, refId);
      this.ledger.push({
        id: refId,
        merchantId: entry.merchantId,
        operationType: "refund",
        featureId: entry.featureId,
        featureLabel: `${entry.featureLabel} (Refund)`,
        creditsChanged: amt,
        balanceAfter: w.availableCredits,
        transactionStatus: "completed",
        idempotencyKey: `refund:${ledgerId}`,
        referenceId: entry.referenceId ?? reason,
        createdAt: nowIso,
      });
    }

    return { ok: true as const, refunded: amt, availableCredits: w.availableCredits };
  }

  changePlan(merchantId: string, nextPlanRaw: string, nowIso = new Date().toISOString()) {
    const nextPlan = normalizePlanId(nextPlanRaw);
    const nextConfig = getPlanConfig(nextPlan);
    const w = this.wallets.get(merchantId) ?? this.initWallet(merchantId, nextPlan, nowIso);
    const prevPlan = getPlanConfig(w.planId);

    w.planId = nextPlan;
    w.monthlyAllocatedCredits = nextConfig.monthlyCredits;

    if (nextConfig.monthlyCredits > prevPlan.monthlyCredits) {
      // Upgrade: grant the new plan's remaining credit delta or full allocation cleanly without double allocation
      const delta = nextConfig.monthlyCredits - prevPlan.monthlyCredits;
      w.availableCredits = Math.min(nextConfig.monthlyCredits, w.availableCredits + delta);
      const upgKey = `${merchantId}:upgrade:${nextPlan}:${w.billingCycleStart}`;
      if (!this.idempotencyIndex.has(upgKey)) {
        const entryId = `led_${this.ledger.length + 1}`;
        this.idempotencyIndex.set(upgKey, entryId);
        this.ledger.push({
          id: entryId,
          merchantId,
          operationType: "plan_upgrade",
          featureId: `plan_${nextPlan}`,
          featureLabel: `Plan Upgraded to ${nextConfig.name}`,
          creditsChanged: delta,
          balanceAfter: w.availableCredits,
          transactionStatus: "completed",
          idempotencyKey: `upgrade:${nextPlan}:${w.billingCycleStart}`,
          createdAt: nowIso,
        });
      }
    } else {
      // Downgrade: clamp available credits to new cap without deleting products or negative balance
      w.availableCredits = Math.min(w.availableCredits, nextConfig.monthlyCredits);
    }

    return { ...w };
  }
}

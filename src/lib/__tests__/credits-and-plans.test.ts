import { describe, expect, it } from "vitest";
import {
  SUBSCRIPTION_PLANS,
  canAccessEntitlement,
  getPlanConfig,
  normalizePlanId,
} from "@/lib/plans";
import {
  InMemoryCreditStore,
  OUT_OF_CREDITS_MESSAGE,
  STOREFRONT_LIMIT_REACHED_MESSAGE_BN,
  STOREFRONT_LIMIT_REACHED_MESSAGE_EN,
  checkProductCapacity,
  getShopperTryOnErrorMessage,
} from "@/lib/credits";
import { isTransientCreditRpcError } from "@/lib/credits.server";

describe("Official Subscription Plans", () => {
  it("defines exact prices, monthly credits, and product limits for all 4 tiers", () => {
    const byId = Object.fromEntries(SUBSCRIPTION_PLANS.map((p) => [p.id, p]));
    expect(Object.keys(byId)).toEqual(["free", "starter", "growth", "scale"]);

    expect(byId.free.priceUsd).toBe(0);
    expect(byId.free.monthlyCredits).toBe(10);
    expect(byId.free.productLimit).toBe(5);

    expect(byId.starter.priceUsd).toBe(29);
    expect(byId.starter.monthlyCredits).toBe(250);
    expect(byId.starter.productLimit).toBe(10);

    expect(byId.growth.priceUsd).toBe(49);
    expect(byId.growth.monthlyCredits).toBe(500);
    expect(byId.growth.productLimit).toBe(50);
    expect(byId.growth.recommended).toBe(true);

    expect(byId.scale.priceUsd).toBe(99);
    expect(byId.scale.monthlyCredits).toBe(1000);
    expect(byId.scale.productLimit).toBe(200);
  });

  it("maps legacy pro plan to scale and enforces entitlements", () => {
    expect(normalizePlanId("pro")).toBe("scale");
    expect(getPlanConfig("pro").monthlyCredits).toBe(1000);
    expect(canAccessEntitlement("free", "utilityTools")).toBe(true);
    expect(canAccessEntitlement("free", "smartSize")).toBe(false);
    expect(canAccessEntitlement("growth", "smartSize")).toBe(true);
    expect(canAccessEntitlement("growth", "advancedAnalytics")).toBe(false);
    expect(canAccessEntitlement("scale", "advancedAnalytics")).toBe(true);
  });
});

describe("Universal Credit System", () => {
  it("deducts 1 credit per successful AI Photo Try-On and 1 per regeneration", () => {
    const store = new InMemoryCreditStore();
    store.initWallet("m1", "free", "2026-01-01T00:00:00.000Z");

    const r1 = store.reserve({
      merchantId: "m1",
      featureId: "ai_photo_tryon",
      idempotencyKey: "gen-1",
      referenceId: "sess-1",
    });
    expect(r1.ok).toBe(true);
    if (r1.ok) {
      expect(r1.cost).toBe(1);
      expect(r1.availableCredits).toBe(9);
      store.finalize(r1.ledgerId);
    }

    const r2 = store.reserve({
      merchantId: "m1",
      featureId: "ai_photo_tryon_regeneration",
      idempotencyKey: "gen-2",
      referenceId: "sess-1",
    });
    expect(r2.ok).toBe(true);
    if (r2.ok) {
      expect(r2.availableCredits).toBe(8);
      store.finalize(r2.ledgerId);
    }
  });

  it("charges 4 credits for 4 images in 1 session and 4 credits for 4 separate sessions", () => {
    const store = new InMemoryCreditStore();
    store.initWallet("m_single_session", "starter", "2026-01-01T00:00:00.000Z");
    store.initWallet("m_multi_session", "starter", "2026-01-01T00:00:00.000Z");

    for (let i = 0; i < 4; i++) {
      const a = store.reserve({
        merchantId: "m_single_session",
        featureId: "ai_photo_tryon",
        idempotencyKey: `s1-${i}`,
        referenceId: "session-A",
      });
      if (a.ok) store.finalize(a.ledgerId);

      const b = store.reserve({
        merchantId: "m_multi_session",
        featureId: "ai_photo_tryon",
        idempotencyKey: `s2-${i}`,
        referenceId: `session-${i}`,
      });
      if (b.ok) store.finalize(b.ledgerId);
    }

    expect(store.getWallet("m_single_session").monthlyUsedCredits).toBe(4);
    expect(store.getWallet("m_single_session").availableCredits).toBe(246);
    expect(store.getWallet("m_multi_session").monthlyUsedCredits).toBe(4);
    expect(store.getWallet("m_multi_session").availableCredits).toBe(246);
  });

  it("deducts configured utility tool cost from the same wallet and refunds failed runs once", () => {
    const store = new InMemoryCreditStore();
    store.initWallet("m1", "free", "2026-01-01T00:00:00.000Z");
    store.setToolCost("profit_calculator", 1);

    const okRun = store.reserve({
      merchantId: "m1",
      featureId: "profit_calculator",
      idempotencyKey: "tool-1",
    });
    expect(okRun.ok).toBe(true);
    if (okRun.ok) store.finalize(okRun.ledgerId);
    expect(store.getWallet("m1").availableCredits).toBe(9);

    const failRun = store.reserve({
      merchantId: "m1",
      featureId: "product_description_generator",
      idempotencyKey: "tool-2",
    });
    expect(failRun.ok).toBe(true);
    if (failRun.ok) {
      expect(store.getWallet("m1").availableCredits).toBe(8);
      const ref1 = store.refund(failRun.ledgerId, "gateway_error");
      expect(ref1.ok).toBe(true);
      // Duplicate refund must be prevented
      const ref2 = store.refund(failRun.ledgerId, "gateway_error");
      expect(ref2.ok).toBe(false);
      expect(store.getWallet("m1").availableCredits).toBe(9);
    }
  });

  it("prevents duplicate deductions with idempotency keys and blocks overspending", () => {
    const store = new InMemoryCreditStore();
    store.initWallet("m1", "free", "2026-01-01T00:00:00.000Z");

    const first = store.reserve({
      merchantId: "m1",
      featureId: "ai_photo_tryon",
      idempotencyKey: "same-req",
    });
    const dup = store.reserve({
      merchantId: "m1",
      featureId: "ai_photo_tryon",
      idempotencyKey: "same-req",
    });
    expect(first.ok).toBe(true);
    expect(dup.ok).toBe(true);
    if (dup.ok) expect(dup.deduplicated).toBe(true);
    expect(store.getWallet("m1").availableCredits).toBe(9);

    // Exhaust remaining 9 credits
    for (let i = 0; i < 9; i++) {
      const r = store.reserve({ merchantId: "m1", featureId: "ai_photo_tryon", idempotencyKey: `k-${i}` });
      expect(r.ok).toBe(true);
    }
    expect(store.getWallet("m1").availableCredits).toBe(0);

    // 11th request must be blocked cleanly without negative balance
    const over = store.reserve({ merchantId: "m1", featureId: "ai_photo_tryon", idempotencyKey: "over" });
    expect(over.ok).toBe(false);
    if (!over.ok) {
      expect(over.error).toBe("insufficient_credits");
      expect(over.message).toBe(OUT_OF_CREDITS_MESSAGE);
    }
    expect(store.getWallet("m1").availableCredits).toBe(0);
  });

  it("resets monthly credits once per billing cycle and isolates merchants", () => {
    const store = new InMemoryCreditStore();
    store.initWallet("mA", "starter", "2026-01-15T10:00:00.000Z");
    store.initWallet("mB", "free", "2026-01-15T10:00:00.000Z");

    store.reserve({
      merchantId: "mA",
      featureId: "ai_photo_tryon",
      idempotencyKey: "a1",
      nowIso: "2026-01-15T10:05:00.000Z",
    });
    expect(store.getWallet("mA", "2026-01-20T00:00:00.000Z").availableCredits).toBe(249);
    expect(store.getWallet("mB", "2026-01-20T00:00:00.000Z").availableCredits).toBe(10);

    // Next billing cycle reset
    const afterReset1 = store.getWallet("mA", "2026-02-15T10:05:00.000Z");
    expect(afterReset1.availableCredits).toBe(250);
    expect(afterReset1.monthlyUsedCredits).toBe(0);

    // Calling again in same cycle does NOT double allocate
    store.reserve({
      merchantId: "mA",
      featureId: "ai_photo_tryon",
      idempotencyKey: "a2",
      nowIso: "2026-02-16T00:00:00.000Z",
    });
    const afterReset2 = store.getWallet("mA", "2026-02-16T01:00:00.000Z");
    expect(afterReset2.availableCredits).toBe(249);
  });

  it("keeps product limits separate from credits and preserves data on downgrade", () => {
    expect(checkProductCapacity(4, "free").allowed).toBe(true);
    expect(checkProductCapacity(5, "free").allowed).toBe(false);
    expect(checkProductCapacity(9, "starter").allowed).toBe(true);
    expect(checkProductCapacity(10, "starter").allowed).toBe(false);
    expect(checkProductCapacity(49, "growth").allowed).toBe(true);
    expect(checkProductCapacity(50, "growth").allowed).toBe(false);
    expect(checkProductCapacity(199, "scale").allowed).toBe(true);
    expect(checkProductCapacity(200, "scale").allowed).toBe(false);

    // Downgrade preserves existing products (e.g. 25 products) and blocks new creation
    const downgraded = checkProductCapacity(25, "starter");
    expect(downgraded.allowed).toBe(false);
    expect(downgraded.activeCount).toBe(25);
    expect(downgraded.productLimit).toBe(10);
  });
});

describe("Production Try-On & Credit RPC Hardening", () => {
  it("maps HTTP 402 and insufficient_credits to polite shopper-friendly messages without raw codes", () => {
    const enMsg = getShopperTryOnErrorMessage(402, { error: "insufficient_credits" }, "en");
    expect(enMsg).toBe(STOREFRONT_LIMIT_REACHED_MESSAGE_EN);
    expect(enMsg).not.toContain("insufficient_credits");

    const bnMsg = getShopperTryOnErrorMessage(402, { error: "insufficient_credits" }, "bn");
    expect(bnMsg).toBe(STOREFRONT_LIMIT_REACHED_MESSAGE_BN);

    const fallbackMsg = getShopperTryOnErrorMessage(200, { reason: "credits_exhausted" }, "en");
    expect(fallbackMsg).toBe(STOREFRONT_LIMIT_REACHED_MESSAGE_EN);

    const unavailableMsg = getShopperTryOnErrorMessage(503, { error: "credit_system_unavailable" }, "en");
    expect(unavailableMsg).not.toContain("credit_system_unavailable");
  });

  it("identifies transient RPC connection and lock timeout errors for fail-safe handling", () => {
    expect(isTransientCreditRpcError({ code: "55P03", message: "lock timeout" })).toBe(true);
    expect(isTransientCreditRpcError({ code: "57014", message: "statement timeout" })).toBe(true);
    expect(isTransientCreditRpcError(new Error("TypeError: fetch failed"))).toBe(true);
    expect(isTransientCreditRpcError({ code: "23505", message: "duplicate key value" })).toBe(false);
  });
});

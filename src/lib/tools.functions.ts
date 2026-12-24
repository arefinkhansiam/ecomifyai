import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ToolResultValue = string | number | boolean | string[];
export type ToolResultMap = Record<string, ToolResultValue>;

const ExecuteToolInput = z.object({
  featureId: z.enum([
    "profit_calculator",
    "roas_calculator",
    "shipping_calculator",
    "discount_calculator",
    "pricing_calculator",
    "size_converter",
    "product_title_generator",
    "product_description_generator",
  ]),
  idempotencyKey: z.string().min(4).max(120),
  payload: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]).optional()),
});

function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

export const executeUtilityToolFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ExecuteToolInput.parse(d))
  .handler(async ({ data, context }) => {
    const {
      data: { user: auth },
    } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");

    const {
      reserveMerchantCredits,
      finalizeMerchantCreditReservation,
      refundMerchantCreditReservation,
    } = await import("./credits.server");

    const reservation = await reserveMerchantCredits({
      merchantId: auth.id,
      featureId: data.featureId,
      idempotencyKey: data.idempotencyKey,
      referenceId: data.featureId,
    });

    if (!reservation.ok) {
      return {
        ok: false as const,
        error: reservation.error || "insufficient_credits",
        message: reservation.message,
        availableCredits: reservation.availableCredits,
        requiredCredits: reservation.requiredCredits ?? 1,
      };
    }

    try {
      const p = data.payload;
      let result: ToolResultMap = {};

      switch (data.featureId) {
        case "profit_calculator": {
          const price = num(p.sellingPrice);
          const cost = num(p.unitCost);
          const shipping = num(p.shippingCost);
          const adSpend = num(p.adCost);
          const feePct = num(p.platformFeePct, 2.9);
          const feeFixed = num(p.platformFeeFixed, 0.3);
          const fees = (price * feePct) / 100 + feeFixed;
          const totalCost = cost + shipping + adSpend + fees;
          const netProfit = price - totalCost;
          const marginPct = price > 0 ? (netProfit / price) * 100 : 0;
          const roiPct = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;
          result = {
            revenue: Number(price.toFixed(2)),
            fees: Number(fees.toFixed(2)),
            totalCost: Number(totalCost.toFixed(2)),
            netProfit: Number(netProfit.toFixed(2)),
            marginPct: Number(marginPct.toFixed(1)),
            roiPct: Number(roiPct.toFixed(1)),
          };
          break;
        }
        case "roas_calculator": {
          const revenue = num(p.adRevenue);
          const spend = num(p.adSpend);
          const marginPct = num(p.grossMarginPct, 50);
          const roas = spend > 0 ? revenue / spend : 0;
          const breakEvenRoas = marginPct > 0 ? 100 / marginPct : 0;
          const netAfterAds = revenue * (marginPct / 100) - spend;
          result = {
            roas: Number(roas.toFixed(2)),
            breakEvenRoas: Number(breakEvenRoas.toFixed(2)),
            profitable: roas >= breakEvenRoas,
            netAfterAds: Number(netAfterAds.toFixed(2)),
          };
          break;
        }
        case "shipping_calculator": {
          const weightKg = num(p.weightKg, 0.5);
          const baseRate = num(p.baseRate, 4.5);
          const perKg = num(p.perKgRate, 3.0);
          const packaging = num(p.packagingCost, 1.0);
          const zoneMultiplier = num(p.zoneMultiplier, 1);
          const total = (baseRate + weightKg * perKg) * zoneMultiplier + packaging;
          result = {
            estimatedShippingCost: Number(total.toFixed(2)),
            suggestedCustomerCharge: Number((Math.ceil(total * 2) / 2).toFixed(2)),
          };
          break;
        }
        case "discount_calculator": {
          const original = num(p.originalPrice);
          const discountPct = num(p.discountPct);
          const cost = num(p.unitCost);
          const salePrice = original * (1 - discountPct / 100);
          const savings = original - salePrice;
          const marginAfterDiscount =
            salePrice > 0 ? ((salePrice - cost) / salePrice) * 100 : 0;
          result = {
            salePrice: Number(salePrice.toFixed(2)),
            customerSavings: Number(savings.toFixed(2)),
            marginAfterDiscountPct: Number(marginAfterDiscount.toFixed(1)),
          };
          break;
        }
        case "pricing_calculator": {
          const cost = num(p.unitCost);
          const targetMarginPct = Math.min(95, Math.max(1, num(p.targetMarginPct, 60)));
          const feePct = num(p.platformFeePct, 2.9);
          const denom = 1 - targetMarginPct / 100 - feePct / 100;
          const recommendedPrice = denom > 0 ? cost / denom : cost * 2.5;
          const charmPrice = Math.max(1, Math.floor(recommendedPrice)) - 0.01;
          result = {
            recommendedPrice: Number(recommendedPrice.toFixed(2)),
            charmPrice: Number(charmPrice.toFixed(2)),
            projectedGrossProfit: Number((recommendedPrice - cost).toFixed(2)),
          };
          break;
        }
        case "size_converter": {
          const size = str(p.size, "M").toUpperCase();
          const map: Record<string, { us: string; uk: string; eu: string; chestCm: string }> = {
            XS: { us: "34", uk: "34", eu: "44", chestCm: "86–91 cm" },
            S: { us: "36", uk: "36", eu: "46", chestCm: "91–97 cm" },
            M: { us: "38–40", uk: "38–40", eu: "48–50", chestCm: "97–102 cm" },
            L: { us: "42", uk: "42", eu: "52", chestCm: "102–107 cm" },
            XL: { us: "44", uk: "44", eu: "54", chestCm: "107–114 cm" },
            XXL: { us: "46", uk: "46", eu: "56", chestCm: "114–122 cm" },
          };
          result = map[size] ?? {
            us: size,
            uk: size,
            eu: size,
            chestCm: "Check product size chart",
          };
          break;
        }
        case "product_title_generator": {
          const product = str(p.productName, "Tailored Overshirt");
          const material = str(p.material, "Organic Cotton");
          const audience = str(p.audience, "Everyday");
          const titles = [
            `${material} ${product} — ${audience} Fit`,
            `Premium ${product} in ${material} | Modern ${audience} Essential`,
            `${audience} ${material} ${product} — Breathable Tailored Cut`,
          ];
          result = { titles };
          break;
        }
        case "product_description_generator": {
          const product = str(p.productName, "Tailored Overshirt");
          const material = str(p.material, "Organic Cotton");
          const highlights = str(p.highlights, "relaxed drape, breathable weave, easy care");
          const description = `Designed for effortless daily wear, the ${product} is crafted from ${material} for a clean silhouette and lasting comfort. Featuring ${highlights}, it pairs seamlessly with casual or layered outfits. Check Smart Size before checkout for your ideal fit.`;
          result = { description };
          break;
        }
      }

      await finalizeMerchantCreditReservation(reservation.ledgerId);
      return {
        ok: true as const,
        result,
        creditsDeducted: reservation.cost,
        availableCredits: reservation.availableCredits,
      };
    } catch (e: any) {
      await refundMerchantCreditReservation(reservation.ledgerId, e?.message ?? "tool_failed");
      return {
        ok: false as const,
        error: "tool_execution_failed",
        message: e?.message || "Tool failed. Reserved credits have been refunded.",
        availableCredits: reservation.availableCredits + reservation.cost,
        requiredCredits: reservation.cost,
      };
    }
  });

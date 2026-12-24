import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getCreditWalletOverviewFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const {
      data: { user: auth },
    } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");

    const {
      getMerchantCreditWallet,
      getMerchantCreditLedger,
      getMerchantProductCapacity,
      getConfiguredToolCosts,
    } = await import("./credits.server");

    const [wallet, ledger, capacity, toolCosts] = await Promise.all([
      getMerchantCreditWallet(auth.id),
      getMerchantCreditLedger(auth.id, 50),
      getMerchantProductCapacity(auth.id),
      getConfiguredToolCosts(),
    ]);

    return { wallet, ledger, capacity, toolCosts };
  });

export const checkProductCapacityFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const {
      data: { user: auth },
    } = await context.supabase.auth.getUser();
    if (!auth) throw new Error("Unauthorized");

    const { getMerchantProductCapacity } = await import("./credits.server");
    return getMerchantProductCapacity(auth.id);
  });

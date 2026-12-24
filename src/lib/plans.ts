export type PlanId = "free" | "starter" | "growth" | "scale";

export interface SubscriptionPlanConfig {
  id: PlanId;
  name: string;
  tagline: string;
  priceUsd: number;
  priceLabel: string;
  unit: string;
  monthlyCredits: number;
  productLimit: number;
  recommended?: boolean;
  badgeText?: string;
  cta: string;
  href: string;
  features: string[];
  entitlements: {
    utilityTools: boolean;
    aiPhotoTryOn: boolean;
    basicProductManagement: boolean;
    basicStorefrontAccess: boolean;
    basicStorefrontCustomization: boolean;
    creditUsageHistory: boolean;
    smartSize: boolean;
    sizeGuard: boolean;
    completeYourLook: boolean;
    customStorefrontBranding: boolean;
    shopifyIntegration: boolean;
    advancedProductManagement: boolean;
    advancedStorefrontCustomization: boolean;
    advancedAnalytics: boolean;
    advancedRecommendations: boolean;
    prioritySupport: boolean;
    removeEasibieBranding: boolean;
  };
}

export const UNIVERSAL_CREDIT_RULE_COPY =
  "1 credit = 1 new AI Try-On image. Other credit-consuming tools use credits according to their usage cost.";

export const ESTIMATED_GEMINI_IMAGE_COST_USD = 0.045;

export const SUBSCRIPTION_PLANS: SubscriptionPlanConfig[] = [
  {
    id: "free",
    name: "Free",
    tagline: "Get started with AI Try-On",
    priceUsd: 0,
    priceLabel: "$0",
    unit: "/month",
    monthlyCredits: 10,
    productLimit: 5,
    cta: "Start for free",
    href: "/auth?mode=signup",
    features: [
      "10 monthly credits",
      "Up to 5 products",
      "Access to available E-commerce Utility Tools",
      "AI Photo Try-On",
      "Basic product management",
      "Basic storefront access",
      "Standard Easibie branding",
    ],
    entitlements: {
      utilityTools: true,
      aiPhotoTryOn: true,
      basicProductManagement: true,
      basicStorefrontAccess: true,
      basicStorefrontCustomization: false,
      creditUsageHistory: true,
      smartSize: false,
      sizeGuard: false,
      completeYourLook: false,
      customStorefrontBranding: false,
      shopifyIntegration: false,
      advancedProductManagement: false,
      advancedStorefrontCustomization: false,
      advancedAnalytics: false,
      advancedRecommendations: false,
      prioritySupport: false,
      removeEasibieBranding: false,
    },
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "For growing online stores",
    priceUsd: 29,
    priceLabel: "$29",
    unit: "/month",
    monthlyCredits: 250,
    productLimit: 10,
    cta: "Get Starter",
    href: "/checkout?plan=starter",
    features: [
      "250 monthly credits",
      "Up to 10 products",
      "Everything included in Free",
      "AI Photo Try-On",
      "Product management",
      "Basic storefront customization",
      "E-commerce Utility Tools",
      "Credit usage history",
      "Standard support",
    ],
    entitlements: {
      utilityTools: true,
      aiPhotoTryOn: true,
      basicProductManagement: true,
      basicStorefrontAccess: true,
      basicStorefrontCustomization: true,
      creditUsageHistory: true,
      smartSize: false,
      sizeGuard: false,
      completeYourLook: false,
      customStorefrontBranding: false,
      shopifyIntegration: false,
      advancedProductManagement: false,
      advancedStorefrontCustomization: false,
      advancedAnalytics: false,
      advancedRecommendations: false,
      prioritySupport: false,
      removeEasibieBranding: true,
    },
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Best for scaling fashion brands",
    priceUsd: 49,
    priceLabel: "$49",
    unit: "/month",
    monthlyCredits: 500,
    productLimit: 50,
    recommended: true,
    badgeText: "Recommended",
    cta: "Choose Growth",
    href: "/checkout?plan=growth",
    features: [
      "500 monthly credits",
      "Up to 50 products",
      "Everything included in Starter",
      "AI Photo Try-On",
      "Smart Size & Size Guard",
      "Complete Your Look",
      "Custom storefront branding",
      "Shopify integration",
      "Advanced product management",
      "Priority support",
    ],
    entitlements: {
      utilityTools: true,
      aiPhotoTryOn: true,
      basicProductManagement: true,
      basicStorefrontAccess: true,
      basicStorefrontCustomization: true,
      creditUsageHistory: true,
      smartSize: true,
      sizeGuard: true,
      completeYourLook: true,
      customStorefrontBranding: true,
      shopifyIntegration: true,
      advancedProductManagement: true,
      advancedStorefrontCustomization: false,
      advancedAnalytics: false,
      advancedRecommendations: false,
      prioritySupport: true,
      removeEasibieBranding: true,
    },
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "High-volume commerce & analytics",
    priceUsd: 99,
    priceLabel: "$99",
    unit: "/month",
    monthlyCredits: 1000,
    productLimit: 200,
    cta: "Choose Scale",
    href: "/checkout?plan=scale",
    features: [
      "1,000 monthly credits",
      "Up to 200 products",
      "Everything included in Growth",
      "Advanced storefront customization",
      "Advanced analytics",
      "Advanced product recommendations",
      "Higher product capacity",
      "Priority support",
    ],
    entitlements: {
      utilityTools: true,
      aiPhotoTryOn: true,
      basicProductManagement: true,
      basicStorefrontAccess: true,
      basicStorefrontCustomization: true,
      creditUsageHistory: true,
      smartSize: true,
      sizeGuard: true,
      completeYourLook: true,
      customStorefrontBranding: true,
      shopifyIntegration: true,
      advancedProductManagement: true,
      advancedStorefrontCustomization: true,
      advancedAnalytics: true,
      advancedRecommendations: true,
      prioritySupport: true,
      removeEasibieBranding: true,
    },
  },
];

export function normalizePlanId(raw?: string | null): PlanId {
  const val = (raw || "free").toLowerCase().trim();
  if (val === "starter") return "starter";
  if (val === "growth") return "growth";
  if (val === "scale" || val === "pro") return "scale";
  return "free";
}

export function getPlanConfig(raw?: string | null): SubscriptionPlanConfig {
  const id = normalizePlanId(raw);
  return SUBSCRIPTION_PLANS.find((p) => p.id === id) ?? SUBSCRIPTION_PLANS[0];
}

export function canAccessEntitlement(
  planId: string | null | undefined,
  key: keyof SubscriptionPlanConfig["entitlements"],
): boolean {
  return Boolean(getPlanConfig(planId).entitlements[key]);
}

import { resolveCategory } from "@/lib/ar/runtime-adapter";

export type UpsellMode = "merchant" | "ai" | "hybrid";

export interface ProductUpsellConfig {
  mode: UpsellMode;
  aiEnabled: boolean;
  manualProductIds: string[];
  heading?: string;
}

export function validateSafeProductUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

const COMPLEMENTARY_SUBTYPES: Record<string, string[]> = {
  top: ["bottom", "glasses", "sunglasses", "watch", "bracelet", "necklace", "earrings"],
  bottom: ["top", "glasses", "sunglasses", "watch", "bracelet"],
  glasses: ["top", "earrings", "necklace", "watch"],
  sunglasses: ["top", "earrings", "necklace", "watch"],
  ring: ["bracelet", "watch", "earrings", "necklace"],
  bracelet: ["ring", "watch", "earrings", "top"],
  watch: ["ring", "bracelet", "top", "glasses", "sunglasses"],
  earrings: ["necklace", "ring", "glasses", "sunglasses", "top"],
  necklace: ["earrings", "ring", "bracelet", "top"],
  chair: ["table", "sofa", "cabinet"],
  sofa: ["table", "chair", "cabinet"],
  table: ["chair", "sofa"],
  bed: ["cabinet", "table"],
  cabinet: ["chair", "sofa", "table"],
};

export function scoreComplementaryMatch(
  source: { ar_mode?: string | null; ar_subtype?: string | null; dominant_color?: string | null; ar_customization?: any },
  candidate: { id: string; ar_mode?: string | null; ar_subtype?: string | null; dominant_color?: string | null; ar_customization?: any },
): number {
  const srcResolved = resolveCategory(source.ar_customization?.ar_meta?.category || source.ar_mode, source.ar_subtype);
  const candResolved = resolveCategory(candidate.ar_customization?.ar_meta?.category || candidate.ar_mode, candidate.ar_subtype);

  const srcSub = (srcResolved.subtype || srcResolved.category).toLowerCase();
  const candSub = (candResolved.subtype || candResolved.category).toLowerCase();

  let score = 1;
  const complements = COMPLEMENTARY_SUBTYPES[srcSub] ?? [];
  const idx = complements.indexOf(candSub);
  if (idx >= 0) {
    score += 20 - idx * 2;
  } else if (candResolved.category !== srcResolved.category) {
    // Cross-category accessory pairing
    if (
      (srcResolved.category === "clothing" && (candResolved.category === "eyewear" || candResolved.category === "jewellery")) ||
      ((srcResolved.category === "eyewear" || srcResolved.category === "jewellery") && candResolved.category === "clothing")
    ) {
      score += 10;
    }
  }

  if (source.dominant_color && candidate.dominant_color && source.dominant_color === candidate.dominant_color) {
    score += 3;
  }

  return score;
}

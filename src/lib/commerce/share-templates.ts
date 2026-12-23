export type ShareTemplateCategory =
  | "Editorial"
  | "Minimal"
  | "Luxury"
  | "Floral"
  | "Modern"
  | "Magazine"
  | "Soft Aesthetic"
  | "Streetwear"
  | "Elegant"
  | "Lifestyle"
  | "Seasonal"
  | "Creative";

export type ShareCardLayout =
  | "full_bleed"
  | "framed_gallery"
  | "split_before_after"
  | "arch_portrait"
  | "magazine_cover"
  | "polaroid_card"
  | "editorial_band"
  | "minimal_atelier";

export type ShareMotif = "none" | "gold_rule" | "floral_frame" | "grid_lines" | "street_stamp" | "soft_dots";

export interface ShareCardTemplateSpec {
  id: string;
  name: string;
  category: ShareTemplateCategory;
  layout: ShareCardLayout;
  motif: ShareMotif;
  bg: string;
  cardBg: string;
  text: string;
  accent: string;
  subtext: string;
  fontStyle: "serif" | "sans" | "mono";
}

const CATEGORIES: Array<{
  cat: ShareTemplateCategory;
  styles: Array<Omit<ShareCardTemplateSpec, "id" | "category">>;
}> = [
  {
    cat: "Editorial",
    styles: [
      { name: "Vogue Noir", layout: "full_bleed", motif: "gold_rule", bg: "#09090B", cardBg: "#18181B", text: "#FFFFFF", accent: "#E4E4E7", subtext: "#A1A1AA", fontStyle: "serif" },
      { name: "Parisian Column", layout: "editorial_band", motif: "grid_lines", bg: "#F8FAFC", cardBg: "#FFFFFF", text: "#09090B", accent: "#155EEF", subtext: "#52525B", fontStyle: "serif" },
      { name: "Studio Contrast", layout: "framed_gallery", motif: "none", bg: "#111827", cardBg: "#1F2937", text: "#F9FAFB", accent: "#60A5FA", subtext: "#9CA3AF", fontStyle: "sans" },
      { name: "Split Runway", layout: "split_before_after", motif: "grid_lines", bg: "#0F172A", cardBg: "#1E293B", text: "#FFFFFF", accent: "#38BDF8", subtext: "#94A3B8", fontStyle: "sans" },
      { name: "Atelier Arch", layout: "arch_portrait", motif: "gold_rule", bg: "#FAF7F2", cardBg: "#FFFFFF", text: "#1C1917", accent: "#B45309", subtext: "#78716C", fontStyle: "serif" },
    ],
  },
  {
    cat: "Minimal",
    styles: [
      { name: "Pure Gallery", layout: "minimal_atelier", motif: "none", bg: "#FFFFFF", cardBg: "#FAFAFA", text: "#09090B", accent: "#155EEF", subtext: "#71717A", fontStyle: "sans" },
      { name: "Nordic Crisp", layout: "framed_gallery", motif: "none", bg: "#F4F4F5", cardBg: "#FFFFFF", text: "#18181B", accent: "#155EEF", subtext: "#52525B", fontStyle: "sans" },
      { name: "Swiss Grid", layout: "editorial_band", motif: "grid_lines", bg: "#FFFFFF", cardBg: "#F8FAFC", text: "#09090B", accent: "#09090B", subtext: "#71717A", fontStyle: "mono" },
      { name: "Clean Split", layout: "split_before_after", motif: "none", bg: "#FAFAFA", cardBg: "#FFFFFF", text: "#09090B", accent: "#155EEF", subtext: "#71717A", fontStyle: "sans" },
      { name: "Soft Polaroid", layout: "polaroid_card", motif: "none", bg: "#F1F5F9", cardBg: "#FFFFFF", text: "#0F172A", accent: "#155EEF", subtext: "#64748B", fontStyle: "sans" },
    ],
  },
  {
    cat: "Luxury",
    styles: [
      { name: "Champagne Gold", layout: "arch_portrait", motif: "gold_rule", bg: "#1C1917", cardBg: "#292524", text: "#FEF3C7", accent: "#D97706", subtext: "#D6D3D1", fontStyle: "serif" },
      { name: "Silk Ivory", layout: "framed_gallery", motif: "gold_rule", bg: "#FDFBF7", cardBg: "#FFFFFF", text: "#292524", accent: "#B45309", subtext: "#78716C", fontStyle: "serif" },
      { name: "Midnight Atelier", layout: "magazine_cover", motif: "gold_rule", bg: "#09090B", cardBg: "#18181B", text: "#FAFAFA", accent: "#F59E0B", subtext: "#A1A1AA", fontStyle: "serif" },
      { name: "Emerald Velvet", layout: "full_bleed", motif: "gold_rule", bg: "#064E3B", cardBg: "#065F46", text: "#ECFDF5", accent: "#FDE68A", subtext: "#A7F3D0", fontStyle: "serif" },
      { name: "Cobalt Maison", layout: "editorial_band", motif: "gold_rule", bg: "#0B1938", cardBg: "#112554", text: "#FFFFFF", accent: "#60A5FA", subtext: "#BFDBFE", fontStyle: "serif" },
    ],
  },
  {
    cat: "Floral",
    styles: [
      { name: "Botanical Ivory", layout: "arch_portrait", motif: "floral_frame", bg: "#FAF8F5", cardBg: "#FFFFFF", text: "#1F2937", accent: "#059669", subtext: "#6B7280", fontStyle: "serif" },
      { name: "Blush Petal", layout: "framed_gallery", motif: "floral_frame", bg: "#FFF1F2", cardBg: "#FFFFFF", text: "#881337", accent: "#E11D48", subtext: "#9F1239", fontStyle: "serif" },
      { name: "Sage Garden", layout: "polaroid_card", motif: "floral_frame", bg: "#F0FDF4", cardBg: "#FFFFFF", text: "#14532D", accent: "#16A34A", subtext: "#166534", fontStyle: "serif" },
      { name: "Meadow Split", layout: "split_before_after", motif: "floral_frame", bg: "#FEFCE8", cardBg: "#FFFFFF", text: "#422006", accent: "#CA8A04", subtext: "#713F12", fontStyle: "serif" },
      { name: "Spring Bloom", layout: "minimal_atelier", motif: "floral_frame", bg: "#EFF6FF", cardBg: "#FFFFFF", text: "#1E3A8A", accent: "#155EEF", subtext: "#3B82F6", fontStyle: "serif" },
    ],
  },
  {
    cat: "Modern",
    styles: [
      { name: "Cobalt Tech", layout: "editorial_band", motif: "grid_lines", bg: "#155EEF", cardBg: "#FFFFFF", text: "#09090B", accent: "#155EEF", subtext: "#52525B", fontStyle: "sans" },
      { name: "Slate Frame", layout: "framed_gallery", motif: "grid_lines", bg: "#0F172A", cardBg: "#FFFFFF", text: "#0F172A", accent: "#155EEF", subtext: "#475569", fontStyle: "sans" },
      { name: "Clean Bento", layout: "minimal_atelier", motif: "soft_dots", bg: "#F8FAFC", cardBg: "#FFFFFF", text: "#09090B", accent: "#155EEF", subtext: "#64748B", fontStyle: "sans" },
      { name: "Dual Focus", layout: "split_before_after", motif: "none", bg: "#FFFFFF", cardBg: "#F8FAFC", text: "#09090B", accent: "#155EEF", subtext: "#52525B", fontStyle: "sans" },
      { name: "Mono Strip", layout: "full_bleed", motif: "grid_lines", bg: "#18181B", cardBg: "#27272A", text: "#FFFFFF", accent: "#3B82F6", subtext: "#A1A1AA", fontStyle: "mono" },
    ],
  },
  {
    cat: "Magazine",
    styles: [
      { name: "Cover Issue", layout: "magazine_cover", motif: "none", bg: "#FFFFFF", cardBg: "#FAFAFA", text: "#09090B", accent: "#155EEF", subtext: "#52525B", fontStyle: "serif" },
      { name: "Lookbook Fall", layout: "magazine_cover", motif: "gold_rule", bg: "#27272A", cardBg: "#18181B", text: "#FAFAFA", accent: "#F59E0B", subtext: "#D4D4D8", fontStyle: "serif" },
      { name: "Runway Press", layout: "editorial_band", motif: "none", bg: "#FAFAFA", cardBg: "#FFFFFF", text: "#09090B", accent: "#DC2626", subtext: "#52525B", fontStyle: "serif" },
      { name: "Double Spread", layout: "split_before_after", motif: "grid_lines", bg: "#F4F4F5", cardBg: "#FFFFFF", text: "#09090B", accent: "#09090B", subtext: "#52525B", fontStyle: "serif" },
      { name: "Archive Feature", layout: "framed_gallery", motif: "gold_rule", bg: "#1E293B", cardBg: "#0F172A", text: "#F8FAFC", accent: "#60A5FA", subtext: "#94A3B8", fontStyle: "serif" },
    ],
  },
  {
    cat: "Soft Aesthetic",
    styles: [
      { name: "Sky Mist", layout: "arch_portrait", motif: "soft_dots", bg: "#EFF6FF", cardBg: "#FFFFFF", text: "#1E3A8A", accent: "#155EEF", subtext: "#64748B", fontStyle: "sans" },
      { name: "Oatmeal Linen", layout: "polaroid_card", motif: "soft_dots", bg: "#F5F5F4", cardBg: "#FFFFFF", text: "#292524", accent: "#78716C", subtext: "#78716C", fontStyle: "serif" },
      { name: "Cloud Silk", layout: "minimal_atelier", motif: "soft_dots", bg: "#F8FAFC", cardBg: "#FFFFFF", text: "#334155", accent: "#3B82F6", subtext: "#64748B", fontStyle: "sans" },
      { name: "Warm Sand", layout: "framed_gallery", motif: "none", bg: "#FEF3C7", cardBg: "#FFFFFF", text: "#451A03", accent: "#D97706", subtext: "#78350F", fontStyle: "serif" },
      { name: "Rose Quartz", layout: "arch_portrait", motif: "soft_dots", bg: "#FDF2F8", cardBg: "#FFFFFF", text: "#831843", accent: "#DB2777", subtext: "#9D174D", fontStyle: "serif" },
    ],
  },
  {
    cat: "Streetwear",
    styles: [
      { name: "Drop Capsule", layout: "full_bleed", motif: "street_stamp", bg: "#09090B", cardBg: "#18181B", text: "#FFFFFF", accent: "#22C55E", subtext: "#A1A1AA", fontStyle: "mono" },
      { name: "Concrete Raw", layout: "editorial_band", motif: "street_stamp", bg: "#E4E4E7", cardBg: "#FFFFFF", text: "#09090B", accent: "#09090B", subtext: "#52525B", fontStyle: "mono" },
      { name: "Skate Zine", layout: "polaroid_card", motif: "street_stamp", bg: "#18181B", cardBg: "#FAFAFA", text: "#09090B", accent: "#155EEF", subtext: "#52525B", fontStyle: "mono" },
      { name: "Urban Split", layout: "split_before_after", motif: "street_stamp", bg: "#09090B", cardBg: "#27272A", text: "#FFFFFF", accent: "#38BDF8", subtext: "#A1A1AA", fontStyle: "mono" },
      { name: "Hype Archive", layout: "magazine_cover", motif: "street_stamp", bg: "#111827", cardBg: "#1F2937", text: "#F9FAFB", accent: "#F59E0B", subtext: "#9CA3AF", fontStyle: "mono" },
    ],
  },
  {
    cat: "Elegant",
    styles: [
      { name: "Pearl Classic", layout: "arch_portrait", motif: "gold_rule", bg: "#FFFFFF", cardBg: "#F8FAFC", text: "#0F172A", accent: "#155EEF", subtext: "#475569", fontStyle: "serif" },
      { name: "Satin Slate", layout: "framed_gallery", motif: "none", bg: "#334155", cardBg: "#FFFFFF", text: "#0F172A", accent: "#155EEF", subtext: "#64748B", fontStyle: "serif" },
      { name: "Evening Gala", layout: "full_bleed", motif: "gold_rule", bg: "#1E1B4B", cardBg: "#312E81", text: "#FFFFFF", accent: "#93C5FD", subtext: "#C7D2FE", fontStyle: "serif" },
      { name: "Bridal Suite", layout: "minimal_atelier", motif: "floral_frame", bg: "#FFFBEB", cardBg: "#FFFFFF", text: "#292524", accent: "#B45309", subtext: "#78716C", fontStyle: "serif" },
      { name: "Tailored Cut", layout: "editorial_band", motif: "gold_rule", bg: "#F1F5F9", cardBg: "#FFFFFF", text: "#0F172A", accent: "#0F172A", subtext: "#475569", fontStyle: "serif" },
    ],
  },
  {
    cat: "Lifestyle",
    styles: [
      { name: "Weekend Sun", layout: "polaroid_card", motif: "soft_dots", bg: "#FFF7ED", cardBg: "#FFFFFF", text: "#431407", accent: "#EA580C", subtext: "#7C2D12", fontStyle: "sans" },
      { name: "Coastal Blue", layout: "framed_gallery", motif: "none", bg: "#EFF6FF", cardBg: "#FFFFFF", text: "#0F172A", accent: "#155EEF", subtext: "#475569", fontStyle: "sans" },
      { name: "Daily Fit", layout: "split_before_after", motif: "soft_dots", bg: "#F8FAFC", cardBg: "#FFFFFF", text: "#09090B", accent: "#155EEF", subtext: "#64748B", fontStyle: "sans" },
      { name: "Cafe Casual", layout: "arch_portrait", motif: "none", bg: "#F5F5F4", cardBg: "#FFFFFF", text: "#1C1917", accent: "#D97706", subtext: "#57534E", fontStyle: "sans" },
      { name: "City Walk", layout: "minimal_atelier", motif: "grid_lines", bg: "#FFFFFF", cardBg: "#F4F4F5", text: "#09090B", accent: "#155EEF", subtext: "#52525B", fontStyle: "sans" },
    ],
  },
  {
    cat: "Seasonal",
    styles: [
      { name: "Summer Breeze", layout: "arch_portrait", motif: "floral_frame", bg: "#ECFEFF", cardBg: "#FFFFFF", text: "#164E63", accent: "#0891B2", subtext: "#0E7490", fontStyle: "sans" },
      { name: "Autumn Wool", layout: "framed_gallery", motif: "gold_rule", bg: "#FEF2F2", cardBg: "#FFFFFF", text: "#7F1D1D", accent: "#B91C1C", subtext: "#991B1B", fontStyle: "serif" },
      { name: "Winter Frost", layout: "minimal_atelier", motif: "grid_lines", bg: "#F0F9FF", cardBg: "#FFFFFF", text: "#0C4A6E", accent: "#155EEF", subtext: "#0369A1", fontStyle: "sans" },
      { name: "Festive Glow", layout: "magazine_cover", motif: "gold_rule", bg: "#450A0A", cardBg: "#7F1D1D", text: "#FEF2F2", accent: "#FCD34D", subtext: "#FECACA", fontStyle: "serif" },
      { name: "Spring Pastel", layout: "polaroid_card", motif: "floral_frame", bg: "#F0FDF4", cardBg: "#FFFFFF", text: "#064E3B", accent: "#10B981", subtext: "#047857", fontStyle: "sans" },
    ],
  },
  {
    cat: "Creative",
    styles: [
      { name: "Blueprint Grid", layout: "editorial_band", motif: "grid_lines", bg: "#1E3A8A", cardBg: "#FFFFFF", text: "#1E3A8A", accent: "#155EEF", subtext: "#3B82F6", fontStyle: "mono" },
      { name: "Pop Poster", layout: "magazine_cover", motif: "street_stamp", bg: "#FEF08A", cardBg: "#FFFFFF", text: "#09090B", accent: "#155EEF", subtext: "#3F3F46", fontStyle: "sans" },
      { name: "Gallery Cutout", layout: "arch_portrait", motif: "soft_dots", bg: "#E0E7FF", cardBg: "#FFFFFF", text: "#1E1B4B", accent: "#155EEF", subtext: "#4338CA", fontStyle: "sans" },
      { name: "Mirror Dual", layout: "split_before_after", motif: "gold_rule", bg: "#09090B", cardBg: "#18181B", text: "#FFFFFF", accent: "#60A5FA", subtext: "#A1A1AA", fontStyle: "serif" },
      { name: "Studio Stamp", layout: "polaroid_card", motif: "street_stamp", bg: "#FAFAFA", cardBg: "#FFFFFF", text: "#09090B", accent: "#155EEF", subtext: "#71717A", fontStyle: "mono" },
    ],
  },
];

export const SHARE_CARD_TEMPLATES: ShareCardTemplateSpec[] = CATEGORIES.flatMap((group) =>
  group.styles.map((s, idx) => ({
    ...s,
    id: `${group.cat.toLowerCase().replace(/\s+/g, "-")}-${idx + 1}`,
    category: group.cat,
  })),
);

export const SHARE_TEMPLATE_CATEGORIES: ShareTemplateCategory[] = CATEGORIES.map((c) => c.cat);

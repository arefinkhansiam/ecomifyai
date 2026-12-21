# Scope: Milestone 1 — Foundations & Design System

## Architecture
- Framework: TanStack React Start, Vite 7, Tailwind CSS v4, TypeScript 5.8
- Core Design System: Mint Canvas (`#F4FAF4`) & Crisp White Bento Grid (`#FFFFFF`) with Deep Forest Green Contrast (`#415635`, `#111C10`) and Signature Luminous Mint Action Accents (`#B6F49D`, hover `#A6EA8C`).
- Key Interfaces: Shared CSS utility classes, canonical pricing matrix (`PricingCards.tsx`), document metadata (`__root.tsx`), type-safe route search params.

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 51 | Global Mint/Forest Design System | Global CSS variables, bento card tokens, button classes, legacy class restorations | M1 | explorer_1 |
| 52 | Type Safety & Clean Compilation | Zero TypeScript errors across all routes; resolve TS2741 in DashboardShell.tsx | M1 | explorer_1 |
| 53 | Canonical Pricing Plans Matrix | Single source of truth for pricing plans in PricingCards.tsx (Free $0, Starter $10, Growth $39, Pro $49) | M1 | explorer_1 |
| 54 | Document Metadata & Title | Brand title and metadata in `__root.tsx` ("Easibie — AI Virtual Try-On & Spatial AR for Fashion Retailers") | M1 | dispatch |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | Foundations & Design System | `styles.css`, `DashboardShell.tsx`, `dashboard.embed.tsx`, `PricingCards.tsx`, `__root.tsx` | none | IN_PROGRESS |

## Interface Contracts
### Design Tokens (`src/styles.css` ↔ All Components)
- Canvas Background: `--bg: #F4FAF4`, `--surface: #FFFFFF`
- Card Surfaces: `.card-optivize`, `.card-bento` (`background: #FFFFFF; border: 1px solid #E0EFE0; border-radius: 20px;`)
- Accent Forest Card: `.card-forest` (`background: #415635; color: #FFFFFF; border-radius: 20px;`)
- Legacy Compatible Classes: `.card-soft`, `.card-tile`, `.pill`, `.blob` (modernized to mint/forest palette)
- Action Mint Button: `.btn-mint-primary` (`background: #B6F49D; color: #142612; font-weight: 600; border-radius: 9999px;`)
- Forest Contrast Button: `.btn-forest` (`background: #415635; color: #FFFFFF; font-weight: 600; border-radius: 9999px;`)
- Text Contrast: `--ink: #111C10` (headings), `--ink-muted: #556852` (subtitles/body)
- Gradients: `.text-gradient-forest`, `.text-gradient-ocean`

### Canonical Pricing Matrix (`src/components/PricingCards.tsx`)
```typescript
export interface Plan {
  name: "Free" | "Starter" | "Growth" | "Pro";
  price: string; // "$0", "$10", "$39", "$49"
  period: string; // "/month"
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaText: string;
  productLimit: number;
}
```

### Route Search Params (`src/routes/_authenticated/dashboard.embed.tsx`)
```typescript
// validateSearch must allow optional product:
validateSearch: z.object({
  product: z.string().optional(),
})
```

## Code Layout
- `src/styles.css`: Global design tokens, bento card classes, button variants, legacy classes.
- `src/components/DashboardShell.tsx`: Navigation link to `/dashboard/embed`.
- `src/routes/_authenticated/dashboard.embed.tsx`: Search param validation for `product`.
- `src/components/PricingCards.tsx`: Authoritative `PLANS` array and types.
- `src/routes/__root.tsx`: Document title, meta tags, fonts, root layout.

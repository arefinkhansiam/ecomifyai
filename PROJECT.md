# Project: Easibie UI/UX Redesign & Overhaul

## Architecture
- **Framework & Runtime**: TanStack React Start (SSR + Server Functions), Vite 7, React 19, Tailwind CSS v4, Nitro server engine.
- **Design System & Aesthetic**: "The Haute-Tech Atelier" — Mint Canvas (`#F4FAF4`) & Crisp White Bento Grid (`#FFFFFF`) with Deep Forest Green Contrast (`#415635`, `#111C10`) and Signature Luminous Mint Action Accents (`#B6F49D`, hover `#A6EA8C`). Clean modern typography (Plus Jakarta Sans / Inter).
- **Computer Vision & AR Engine**: MediaPipe Tasks-Vision (33-point body pose & 468-point face tracking) + Google Gemini 2.5 Flash via Lovable AI Gateway for neural cloth draping.
- **Merchant SaaS & Analytics**: Supabase Postgres (17 tables), Recharts visualization, WYSIWYG storefront customizer, Shopify OAuth integration, and embed code generator.
- **Data Flow**:
  - Shopper Flow: Upload Photo / Live Camera -> MediaPipe Pose Detection -> AI Neural Draping -> Split Reveal & Sizing Advisory -> Save / Share / Direct Checkout.
  - Merchant Flow: Product Ingestion -> AI Hero Isolation -> Customizer -> Storefront Embed -> Real-Time Analytics & Return Reduction Tracking.

---

## Feature Inventory
Every single feature identified during the Survey phase is mapped to a designated Milestone:

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Fashion Category Switcher | Switch between tops, bottoms, jackets, dresses, jewellery, makeup | M4 | spec_miner |
| 2 | Portrait Photo Ingestion | Drag & drop or file picker upload with <15MB validation | M4 | spec_miner |
| 3 | EXIF Auto-Orientation | Automatic normalization of uploaded photos using EXIF orientation tags | M4 | spec_miner |
| 4 | Live Camera Shutter | WebRTC camera stream with warm-up check, snapshot capture | M4 | spec_miner |
| 5 | Camera Flipping | Front selfie / rear camera toggle | M4 | spec_miner |
| 6 | MediaPipe Pose Tracking | Client-side 33-point body landmark detection via WebAssembly | M4 | spec_miner |
| 7 | Facial Mesh Tracking | 468-point facial mesh tracking for cosmetics | M4 | spec_miner |
| 8 | Landmark Smoothing | Exponential moving average smoothing for jitter-free tracking | M4 | spec_miner |
| 9 | Ghost Positioning Guides | Canvas silhouette overlay guiding user posture and distance | M4 | spec_miner |
| 10 | AI Cloud Try-On Engine | Generative cloth transfer via Google Gemini 2.5 Flash | M4 | spec_miner |
| 11 | Multi-Angle Synthesis | Integrates up to 5 multi-angle reference photos for 3D realism | M4 | spec_miner |
| 12 | Progressive Loading Bar | Animated 0%-100% progress bar with AI step badges | M4 | spec_miner |
| 13 | Split Comparison Slider | Interactive 0%-100% curtain slider comparing before vs after try-on | M4 | spec_miner |
| 14 | AI Fit & Size Advisor | Size recommendation (S/M/L) with fit confidence score | M4 | spec_miner |
| 15 | Branded Watermarked Export | Canvas compositor applying vendor branding & store name on export | M4 | spec_miner |
| 16 | Native Web Share API | Invokes mobile native share sheet or falls back to clipboard URL copy | M4 | spec_miner |
| 17 | Sentiment Feedback Voting | Shopper "Like" or "Not for me" voting with telemetry logging | M4 | spec_miner |
| 18 | Alternative Product Carousel | Displays alternative garment cards when shopper dislikes fit | M4 | spec_miner |
| 19 | Wishlist Persistence | Saves liked garments directly to browser localStorage wishlist | M4 | spec_miner |
| 20 | AR Capability Detection | Automatic detection of device AR capabilities (QuickLook/SceneViewer) | M4 | spec_miner |
| 21 | 360° 3D Orbit & Pan | Interactive 3D model orbit manipulation with inertia damping | M4 | spec_miner |
| 22 | Studio Lighting Switcher | Switcher between Studio Neutral, Golden Hour, Runway, Daylight | M4 | spec_miner |
| 23 | Exploded Layer Inspection | Separates garment components (shell, lining, buttons) on normals | M4 | spec_miner |
| 24 | Fabric Wireframe Mode | Toggles between photorealistic PBR material and polygonal mesh | M4 | spec_miner |
| 25 | Desktop-to-Mobile QR Bridge | High-contrast QR code generated in desktop viewer for phone AR | M4 | spec_miner |
| 26 | Telemetry Beacon | Transmits session duration, device, and interactions on exit | M4 | spec_miner |
| 27 | Topline KPI Cards | Live summary cards: Total Try-Ons, Ready Products, Views, Sessions | M5 | spec_miner |
| 28 | Time-Range Trend Chart | Recharts area graph with 7d, 30d, 90d, 1y filters | M5 | spec_miner |
| 29 | 5-Stage Conversion Funnel | Visualizes progression from Views to Started, Completed, Liked | M5 | spec_miner |
| 30 | Demographic Splits | Donut and bar charts showing device types, OS, and countries | M5 | spec_miner |
| 31 | Product Leaderboard | Ranks products by view count, try-ons completed, like/share rate | M5 | spec_miner |
| 32 | Behavioral Telemetry & CSV | Granular customer session log with 1-click CSV export | M5 | spec_miner |
| 33 | AI Marketing Analyst | Generates executive summaries, peak hours, and 3 recommendations | M5 | spec_miner |
| 34 | Multi-Angle Ingestion | Upload modal accepting primary photo plus supporting angles | M5 | spec_miner |
| 35 | 5-Step Pipeline Tracker | Real-time progression tracker (Upload, Scanning, Angles, Mockup) | M5 | spec_miner |
| 36 | AI Hero Cutout Generator | Background removal and studio lighting enhancement on raw photos | M5 | spec_miner |
| 37 | WYSIWYG Button Customizer | Controls for label, solid vs gradient, radius, shadows, glow | M5 | spec_miner |
| 38 | WYSIWYG Viewer Customizer | Customizes viewer modal background, fonts, accent colors, badges | M5 | spec_miner |
| 39 | Watermark Configuration | Controls position (bottom-right/left/center), opacity, and branding | M5 | spec_miner |
| 40 | Alternative Product Mapping | Selects and ranks up to 4 alternative products to cross-sell | M5 | spec_miner |
| 41 | Multi-Device Mockup Frame | Toggles preview frame between iPhone viewport and desktop window | M5 | spec_miner |
| 42 | Embed Code Generator | Generates direct links, universal JS widget, Liquid, and iframes | M5 | spec_miner |
| 43 | Shopify OAuth App Bridge | Connects merchant Shopify store via OAuth, validates store handle | M5 | spec_miner |
| 44 | 1-Click Shopify Try-On | Synced catalog table with instant toggle to enable try-on buttons | M5 | spec_miner |
| 45 | Subscription Tier Manager | Tiers: Free ($0), Starter ($10), Growth ($39), Pro ($49/mo) | M5 | spec_miner |
| 46 | Floating AI Support Bot | Draggable chat widget offering guidance on setup, embeds, plans | M5 | spec_miner |
| 47 | Mint Bento Hero Showcase | Landing hero with mint grid aesthetic, animated stats, and metrics | M2 | spec_miner |
| 48 | ROI Calculator | Interactive sliders calculating return cost savings and revenue lift | M2 | spec_miner |
| 49 | Industry Solutions Tabs | Interactive showcase highlighting fashion, jewellery, beauty cases | M2 | spec_miner |
| 50 | Pricing & FAQ Accordion | Tier comparison grid with monthly/annual toggle and FAQ items | M2 | spec_miner |
| 51 | Global Mint/Forest Design System | Styles, CSS variables, utility classes, and design tokens | M1 | explorer_1 |
| 52 | Type Safety & Clean Compilation | Zero TypeScript errors across all routes and components | M1 | explorer_1 |
| 53 | Canonical Pricing Plans Matrix | Single source of truth for pricing plans in PricingCards.tsx | M1 | explorer_1 |
| 54 | Global Navbar & Brand Identity | Header navigation with active working anchors and brand logo | M2 | explorer_1 |
| 55 | Global Footer & Legal Links | Marketing footer with brand links, social channels, and copyright | M2 | explorer_1 |
| 56 | About Us Page Redesign | High-end fashion-tech story, mission, and team cards | M3 | explorer_1 |
| 57 | How It Works Page Redesign | Step-by-step interactive workflow and visual architecture diagrams | M3 | explorer_1 |
| 58 | Dedicated Pricing Page Redesign | Full 4-tier matrix, enterprise inquiries, and feature breakdown | M3 | explorer_1 |
| 59 | Auth & Checkout Page Polish | Card-in-canvas authentication and subscription checkout flows | M3 | explorer_1 |
| 60 | E2E Regression Verification | 100% pass across all E2E test tiers and zero build failures | M6 | orchestrator |

---

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Foundations & Design System | Global CSS tokens (`styles.css`), clean typecheck (`DashboardShell.tsx` & route search), canonical pricing matrix (`PricingCards.tsx`), `__root.tsx` brand metadata | none | IN_PROGRESS (Conv: 51ea72a7-89f9-4d93-8904-c72c846cfed6) |
| M2 | Brand Landing Page & Marketing Overhaul | Complete redesign of `index.tsx` (Mint/White Bento Grid, Hero, Interactive Try-On Demo, ROI Calculator, Solutions tabs, Testimonials, FAQ), `Navbar.tsx`, `Footer.tsx` | M1 | PLANNED |
| M3 | Information & Commercial Subpages | Redesign of `/about`, `/how-it-works`, `/pricing`, `/checkout`, and `/auth` with the unified design language and responsive layouts | M1 | PLANNED |
| M4 | Interactive Try-On Studio & AR Viewer | Upgrade `InlineTryOnDemo.tsx`, `/try-ar`, `/ar/view/$productId`, and `LiveAROverlay.tsx` with luxury fashion items, split slider, 360° AR orbit, lighting presets, and camera tracking | M1 | PLANNED |
| M5 | Merchant SaaS Dashboard & Analytics | Harmonize `DashboardShell.tsx` and all `/dashboard/*` views with executive KPIs (-38% returns), Recharts graphs, customizer, upload wizard, and Shopify sync | M1 | PLANNED |
| M6 | E2E Test Suite Validation & Hardening | Pass 100% of E2E tests (Tiers 1-4), adversarial coverage hardening (Tier 5), zero build errors (`npm run build`), responsive & interactive verification | M2, M3, M4, M5 | PLANNED |

## Parallel Tracks
- **E2E Testing Track**: Active (Conv: 99ed1dd5-7069-4330-862f-4cdfc0e31258). Designing Tiers 1-4 opaque-box test suite; will publish `TEST_INFRA.md` and `TEST_READY.md`.
- **Implementation Track**: Active with Milestone 1.

---

## Interface Contracts

### Design Tokens (`src/styles.css` ↔ All Components)
- Canvas Background: `--bg: #F4FAF4`, `--surface: #FFFFFF`
- Card Surfaces: `.card-optivize` (`background: #FFFFFF; border: 1px solid #E0EFE0; border-radius: 20px;`)
- Accent Forest Card: `.card-forest` (`background: #415635; color: #FFFFFF; border-radius: 20px;`)
- Action Mint Button: `.btn-mint-primary` (`background: #B6F49D; color: #142612; font-weight: 600; border-radius: 9999px;`)
- Forest Contrast Button: `.btn-forest` (`background: #415635; color: #FFFFFF; font-weight: 600; border-radius: 9999px;`)
- Text Contrast: `--ink: #111C10` (headings), `--ink-muted: #556852` (subtitles/body)

### Canonical Pricing Matrix (`src/components/PricingCards.tsx` ↔ `index.tsx`, `pricing.tsx`, `checkout.tsx`, `billing.tsx`)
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

### Try-On Garment Contract (`src/components/InlineTryOnDemo.tsx`)
```typescript
export interface TryOnGarment {
  id: string;
  name: string;
  brand: string;
  price: string;
  category: "top" | "dress" | "jacket" | "jewellery" | "cosmetics";
  thumbnail: string;
  modelOverlayUrl?: string;
  hint: string;
}
```

---

## Code Layout
- `src/styles.css`: Global design tokens, bento card classes, button variants, and animations.
- `src/routes/__root.tsx`: Document shell, typography, query client provider, and global toast.
- `src/routes/index.tsx`: Brand landing page and bento grid layout.
- `src/components/Navbar.tsx`: Global navigation header with responsive mobile drawer.
- `src/components/Footer.tsx`: Global marketing footer with legal and social links.
- `src/components/InlineTryOnDemo.tsx`: Interactive try-on studio component.
- `src/components/PricingCards.tsx`: Canonical pricing cards and plans constants.
- `src/routes/about.tsx`, `how-it-works.tsx`, `pricing.tsx`: Public company and pricing subpages.
- `src/routes/auth.tsx`, `checkout.tsx`: User authentication and subscription checkout.
- `src/routes/ar.view.$productId.tsx`: Flagship consumer AR viewport.
- `src/components/LiveAROverlay.tsx`: Real-time camera tracking and MediaPipe pose overlay.
- `src/components/DashboardShell.tsx`: Merchant SaaS layout shell and sidebar.
- `src/routes/_authenticated/dashboard.*.tsx`: Merchant dashboard operational views.
- `e2e/` (or `test/`): E2E test suites created by the E2E Testing Track.

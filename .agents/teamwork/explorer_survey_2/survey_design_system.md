# Easibie Design System & Luxury Fashion-Tech UI/UX Architecture Specification

**Brand Identity**: Easibie — The Spatial Haute-Tech Atelier  
**Document Type**: Architecture & Design System Specification  
**Version**: 2.0.0 (Luxury Haute Couture & Spatial Computing Edition)  
**Author**: Explorer Survey Agent 2 (UI/UX & Design System Architect)  
**Target Codebase**: `C:\ecomifyai` (TanStack React Start / Vite / Tailwind CSS v4 / Framer Motion / Lucide / Radix UI / MediaPipe)  
**Status**: Authoritative Architectural Baseline  

---

## 1. Executive Summary & Creative Direction

### 1.1 Brand Manifesto & Creative Philosophy
**Easibie** sits at the unprecedented intersection of **haute couture editorial prestige** and **hyper-precise spatial AI engineering**. Where conventional e-commerce SaaS platforms treat sizing and visualization as mundane utility plugins with generic forms and cold tables, Easibie transforms online garment exploration into a **digital luxury atelier fitting session**. 

Drawing creative inspiration from the editorial restraint of *Vogue* and *Vanity Fair*, the avant-garde tactile curation of *Gentle Monster* and *SSENSE*, and the volumetric spatial ergonomics of *Apple Vision Pro (visionOS)*, the Easibie design language elevates virtual try-on from a tech gimmick into an indispensable luxury shopping ritual.

### 1.2 Core Pillars of the Easibie Experience
1. **Luminous Precision (Editorial Restraint Meets AI Insight)**:
   High-contrast, stark editorial typography juxtaposed with ultra-fine champagne gold lines and laser-calibrated neural mesh overlays. No unnecessary clutter; every pixel serves either aesthetic desire or purchasing confidence.
2. **Weightless Spatial Depth (True Volumetric Glassmorphism)**:
   Translucent frosted surfaces (`backdrop-blur-2xl`), multi-tiered z-axis layering, dynamic rim lighting, and subtle iridescent specular reflections that give 3D garments and user portraits organic presence.
3. **Tactile Haptic Feedback & Micro-Interactions**:
   Delightful physics-based fluid spring animations (via Framer Motion), silky before-and-after split drags, tension heatmap visualizers, and interactive fabric macro-zoom loupes that communicate textile weave and drape.
4. **Merchant Authority & Measurable ROI**:
   The merchant portal translates complex AI computer vision metrics into elegant, high-impact executive visualizations—highlighting return rate reductions, conversion rate uplifts, and customer dwell time with editorial clarity.

---

## 2. Design Tokens & Color Architecture

The Easibie design token system is structured for Tailwind CSS v4, supporting both a primary **Obsidian Haute Dark** mode (the signature editorial brand look) and a **Porcelain Atelier Light** mode for daylight editorial browsing and merchant reporting.

### 2.1 The Obsidian Haute Dark Palette (Primary Signature)

| Token Name | CSS Custom Property | Hex / Value | Semantic Role |
| :--- | :--- | :--- | :--- |
| `void-black` | `--color-void` | `#030305` | Ultimate canvas background, infinite deep backdrop |
| `obsidian-deep` | `--color-obsidian` | `#08080C` | Primary background for cards, hero containers, and canvas |
| `obsidian-surface`| `--color-surface` | `#0F0F17` | Elevated card surfaces, floating modals, sidebars |
| `onyx-glass` | `--color-glass` | `rgba(18, 18, 28, 0.72)` | Spatial UI panels, glass cards with `backdrop-blur-2xl` |
| `graphite-border`| `--color-border-subtle`| `rgba(255, 255, 255, 0.08)` | Hairline dividers, subtle card borders (`border-white/10`) |
| `graphite-hover` | `--color-border-hover` | `rgba(230, 202, 158, 0.28)` | Hover highlight state with warm champagne sheen |
| `champagne-aurum`| `--color-champagne` | `#E6CA9E` | Primary signature luxury accent, primary CTAs, active indicators |
| `champagne-glow` | `--color-champagne-glow` | `#F5E8D0` | High-specular highlights, primary button hover, focus rings |
| `bronze-muted` | `--color-bronze` | `#A3895B` | Secondary icons, muted timestamps, rating stars |
| `pure-white` | `--color-ink-primary` | `#FFFFFF` | Primary headlines, hero titles, key numerical metrics |
| `silver-mist` | `--color-ink-secondary` | `#A1A1AA` | Body copy, secondary descriptions, metadata |
| `graphite-dim` | `--color-ink-muted` | `#71717A` | Inactive tabs, placeholder text, footnote disclaimers |

### 2.2 AI Neural & Spatial Telemetry Accents

| Token Name | Hex Code | RGB / Alpha | Usage & Context |
| :--- | :--- | :--- | :--- |
| `laser-violet` | `#8B5CF6` | `rgba(139, 92, 246, 0.9)` | AI Neural processing indicators, posture tracking wireframes |
| `electric-cyan` | `#06B6D4` | `rgba(6, 182, 212, 0.9)` | Spatial AR coordinate points, 3D vertex highlights |
| `neural-emerald`| `#10B981` | `rgba(16, 185, 129, 0.9)` | Ideal fit match (95%+ match score), return rate drop indicator |
| `tension-crimson`| `#F43F5E` | `rgba(244, 63, 94, 0.9)` | Tight fit alert, high return risk garment indicator |
| `amber-warmth` | `#F59E0B` | `rgba(245, 158, 11, 0.9)` | Loose fit alert, low stock indicator |
| `iridescent-sheen`| — | `linear-gradient(135deg, #E6CA9E 0%, #D4AF37 25%, #A78BFA 65%, #38BDF8 100%)` | Premium gradient badges, Pro badges, AI avatar borders |

### 2.3 The Porcelain Atelier Light Palette (Secondary / High-Key Editorial)

| Token Name | Hex Code | Semantic Role |
| :--- | :--- | :--- |
| `porcelain-canvas` | `#FAFAFC` | Clean alabaster canvas background |
| `porcelain-surface` | `#FFFFFF` | Crisp white cards, floating drawer sheets |
| `cashmere-tint` | `#F3F3F7` | Neutral section dividers, inactive tab pills |
| `parchment-border` | `#E4E4EB` | Subtle card outlines, input borders |
| `slate-ink` | `#09090B` | Pitch-black editorial typography, high-contrast headings |
| `taupe-ink` | `#52525B` | Editorial descriptions, subtitle labels |
| `champagne-deep` | `#967844` | High-contrast luxury accent for light backgrounds |

### 2.4 Spatial Glassmorphism & Elevation Tiers

```css
/* Tier 1: Subsurface Glass (Cards, Lists, Tiles) */
.glass-subsurface {
  background: rgba(15, 15, 23, 0.65);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 4px 24px -1px rgba(0, 0, 0, 0.4);
}

/* Tier 2: Floating Spatial Panel (Modals, Try-On Studio viewport, AR HUD) */
.glass-floating {
  background: rgba(10, 10, 15, 0.82);
  backdrop-filter: blur(28px) saturate(160%);
  -webkit-backdrop-filter: blur(28px) saturate(160%);
  border: 1px solid rgba(230, 202, 158, 0.18);
  box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.65), 0 0 1px 1px rgba(255, 255, 255, 0.1) inset;
}

/* Tier 3: Luminous Active Accent Glass (Selected Garment, Active Camera HUD) */
.glass-luminous {
  background: linear-gradient(135deg, rgba(230, 202, 158, 0.12) 0%, rgba(15, 15, 23, 0.85) 100%);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(230, 202, 158, 0.45);
  box-shadow: 0 0 35px -5px rgba(230, 202, 158, 0.22);
}
```

---

## 3. Typography System & Editorial Pairing

The Easibie typographic identity pairs a **statuesque high-fashion editorial serif** with an **ultra-clean architectural geometric sans** and **high-density monospace telemetry**.

### 3.1 Font Family Stacks
- **Editorial Display & Headings (`font-serif`)**:  
  `"Playfair Display", "Cormorant Garamond", "Didot", "Bodoni MT", serif`  
  *Characteristics*: High stroke contrast, graceful italicized ligatures, haute couture magazine stature.
- **Modern Interface & Body (`font-sans`)**:  
  `"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`  
  *Characteristics*: Large x-height, open apertures, razor-sharp geometric terminals for optimal legibility at small sizes.
- **Spatial HUD & Fit Telemetry (`font-mono`)**:  
  `"JetBrains Mono", "SF Mono", "Menlo", monospace`  
  *Characteristics*: Tabular numbers (`font-variant-numeric: tabular-nums`), zero ambiguity, precision measurement readouts.

### 3.2 Typographic Scale & Hierarchy

| Scale Token | Font Size | Line Height | Letter Spacing | Font Family | Example Application |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-hero` | `clamp(44px, 5.8vw, 84px)` | `1.02` | `-0.035em` | Serif (Italic + Regular) | Landing Hero Headline ("Drape the Future") |
| `heading-1` | `clamp(32px, 4.2vw, 56px)` | `1.08` | `-0.03em` | Serif / Sans Medium | Section Titles, Major Flow Headings |
| `heading-2` | `clamp(24px, 3.0vw, 38px)` | `1.15` | `-0.025em` | Serif Italic | Studio Module Titles, Feature Hero Titles |
| `heading-3` | `22px (1.375rem)` | `1.25` | `-0.015em` | Sans Semibold | Card Headers, Dashboard Metric Groupings |
| `subtitle-lg`| `18px (1.125rem)` | `1.55` | `-0.01em` | Sans Light / Regular | Hero Subtitles, Value Propositions |
| `body-md` | `15px (0.9375rem)` | `1.65` | `0em` | Sans Regular | Explanatory copy, Lookbook descriptions |
| `caption-sm` | `13px (0.8125rem)` | `1.45` | `+0.01em` | Sans Medium | Form Labels, Secondary metadata, Tooltips |
| `telemetry-xs`| `11px (0.6875rem)` | `1.2` | `+0.18em` | Mono / Sans Uppercase | Camera coordinates, Fit Match %, AI step indicators |

---

## 4. Core Experience Modules & Screen Flows

### 4.1 Hero Experience & Value Proposition Architecture

The Easibie Hero introduces the user directly into a live, breathing spatial environment rather than static text.

```
+--------------------------------------------------------------------------------------------------+
| NAVIGATION BAR: [Easibie Logo (Champagne Monogram)]    [Lookbook] [Virtual Studio] [AR 3D] [ROI Engine] [Login] [Launch Studio CTA] |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|   [✦ HAUTE AI VIRTUAL TRY-ON & SPATIAL AR] (Pill Badge in Champagne Sheen)                         |
|                                                                                                  |
|   Drape the Future.                                                                              |
|   Zero Returns. Pure Confidence.                                                                |
|                                                                                                  |
|   Easibie empowers luxury fashion houses and e-commerce leaders to deliver                       |
|   photorealistic, physics-accurate virtual try-ons and 3D spatial previews.                     |
|                                                                                                  |
|   [ Try Interactive Studio -> ]     [ Calculate Merchant ROI ]     [ Book Private Atelier Demo ]    |
|                                                                                                  |
|   +------------------------------------------------------------------------------------------+   |
|   | INTERACTIVE HERO STAGE (Floating 3D Silk Drape & Interactive Dual Model Viewport)        |   |
|   |                                                                                          |   |
|   |  [Original Model Photo]  <=== [ Gold Split Slider: 50% ] ===>  [AI Draped Silk Trench]    |   |
|   |                                                                                          |   |
|   |  Floating HUD Tags:                                                                      |   |
|   |  - "Fabric: Mulberry Silk 32mm" (Glass Pill)                                             |   |
|   |  - "Confidence: 99.4% Fit Accuracy" (Emerald Telemetry)                                  |   |
|   |  - "Drape Physics: Gravitational Simulation Active"                                     |   |
|   +------------------------------------------------------------------------------------------+   |
|                                                                                                  |
|   CLIENT LOGO MARQUEE (Monochrome Frosted Glass):                                                |
|   [BALENCIAGA]    [KHAITE]    [JACQUEMUS]    [SSENSE]    [FARFETCH]    [MAISON MARGIELA]         |
|                                                                                                  |
+--------------------------------------------------------------------------------------------------+
```

#### Hero Key Micro-Interactions:
- **Floating 3D Silk Trench**: As the cursor traverses the hero canvas, a subtle 3D parallax displacement vector tilts the garment card with depth and dynamic lighting sheen.
- **Live Split Slider on Hero**: Visitors can immediately drag the split divider left/right directly in the hero banner without clicking into a demo page.
- **Live Metrics Counter**: "Returns Slashed: -38.4% | Conversion Lift: +29.2% | Fitting Sessions: 1,840,290+".

---

### 4.2 Interactive Virtual Try-On Studio ("The Haute AI Fitting Room")

The Virtual Try-On Studio is the beating heart of the Easibie platform. It provides an intuitive, high-end interactive workstation with both **Instant Photo Upload** and **Live Spatial Webcam Tracking**.

```
+--------------------------------------------------------------------------------------------------+
| VIRTUAL TRY-ON STUDIO WORKSPACE                                            [Mode: Photo | Webcam]|
+----------------------------------------------------+---------------------------------------------+
| LEFT: THE VIEWPORT & DRAPE RENDER CANVAS           | RIGHT: THE ATELIER CONTROLS & GARMENT PICKER|
|                                                    |                                             |
| +------------------------------------------------+ | 1. GARMENT COLLECTION PICKER                |
| | [LIVE HUD] FPS: 60 | Latency: 14ms | 4K Render  | | [Haute Couture] [Streetwear] [Evening]      |
| |                                                | |                                             |
| |                                                | | [Garment 1: Silk Trench Coat - $1,450] ★   |
| |                                                | | [Garment 2: Cashmere Sculpted Blazer]      |
| |        [USER SUBJECT PHOTO / WEBCAM]           | | [Garment 3: Obsidian Satin Bias Slip]      |
| |                                                | |                                             |
| |        +------------------------------+        | | 2. REAL-TIME FIT TUNING & SIZING ADVISOR   |
| |        | Real-time Pose Mesh Rigging  |        | | Fit Preference:                            |
| |        | [O] Shoulder Span: 42.4 cm   |        | | ( ) Sculpted / Tight                       |
| |        | [O] Chest Contour: 94.1 cm   |        | | (*) True-to-Size [Recommended: M (98%)]    |
| |        | [O] Hip Width: 96.0 cm       |        | | ( ) Relaxed Editorial Oversized            |
| |        +------------------------------+        | |                                             |
| |                                                | | Sizing Confidence: [██████████████ 98%]     |
| |  [Before/After Split Slider Control]           | | Recommended Size: EU 48 / US Medium        |
| |                                                | |                                             |
| |  [Toggle Heatmap] [Macro Loupe] [360 Rotate]   | | 3. FABRIC & TEXTILE PARAMETERS             |
| +------------------------------------------------+ | Fabric: Heavy Double-Faced Satin             |
|                                                    | Drape Index: 0.84 (High Fluidity)            |
| Controls Bar:                                      | Stretch Factor: 4% Natural Mechanical Elastic|
| [Upload New Image]  [Take Webcam Shot]  [Download] |                                             |
| [Share Lookbook]    [Add to Shopping Bag $1,450]   | [ View Fabric Macro Inspection ]            |
+----------------------------------------------------+---------------------------------------------+
```

#### Detailed Studio Sub-Features:
1. **Pose Landmarker Wireframe Indicator**:
   When active, MediaPipe 33-point pose keypoints are rendered as glowing, ultra-delicate lines (`stroke: rgba(230, 202, 158, 0.45)`, node dots: `#E6CA9E`). Users can toggle wireframe visibility with a keyboard shortcut (`W`) or button.
2. **Interactive Before/After Split Slider**:
   - Touch-draggable and mouse-draggable vertical hairline in pure champagne gold (`#E6CA9E`) with a central circular pill labeled with dual chevron glyphs (`◀ ▶`).
   - Left side shows the raw user photo with a subtle frosted glass watermark "Original Form".
   - Right side shows the AI-rendered garment drape with a luminous badge "Easibie AI Drape".
3. **Dynamic Tension Heatmap**:
   Toggling heatmap view renders a false-color stress map overlay over the garment:
   - *Emerald Green (`#10B981`)*: Ideal ergonomic drape and pressure (< 2 kPa).
   - *Amber Yellow (`#F59E0B`)*: Snug fit across shoulder blades and upper chest (2–4 kPa).
   - *Crimson Red (`#F43F5E`)*: Constricted fit, suggests sizing up (> 5 kPa).
4. **Macro Textile Inspection Loupe**:
   A 3x floating circular magnifier lens follows the cursor over the garment, rendering high-resolution weave textures, thread seams, micro-ribbing, and specular light bounce.

---

### 4.3 Spatial AR 3D Viewer Experience Architecture

For spatial immersion on desktop, mobile, and headsets (Apple Vision Pro, Meta Quest):

```
+--------------------------------------------------------------------------------------------------+
| SPATIAL AR 3D VIEWPORT (360° Omnidirectional Model)                   [Full Screen] [Exit]       |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|                                  .---.                                                           |
|                                 /     \                                                          |
|                                | 3D    |  <--- 360° Smooth Inertial Rotation                     |
|                                 \     /                                                          |
|                                  '---'                                                           |
|                                                                                                  |
|  [ENVIRONMENT LIGHTING TOGGLES]:                                                                 |
|  (•) Paris Atelier Studio   ( ) High-Noon Runway   ( ) SoHo Golden Hour   ( ) Cyberpunk Galley   |
|                                                                                                  |
|  [VIEWPORT CONTROLS]:                                                                            |
|  [360 Orbit]   [Exploded Seam View]   [Fabric Wireframe]   [Reset Camera]   [Scale: 1:1 Actual]  |
|                                                                                                  |
|  +--------------------------------------------------------------------------------------------+  |
|  | INSTANT MOBILE AR HANDOFF                                                                  |  |
|  | +-----------------------+   Point your iPhone or Android camera to immediately place this  |  |
|  | | [High-Res Dynamic QR] |   garment in your physical space with Apple Quick Look (.usdz)   |  |
|  | |                       |   or WebXR / Google Scene Viewer (.glb).                         |  |
|  | +-----------------------+   [ Send Link to Phone via SMS / AirDrop ]                       |  |
|  +--------------------------------------------------------------------------------------------+  |
|                                                                                                  |
+--------------------------------------------------------------------------------------------------+
```

#### Lighting Presets & Shading Specs:
- **Paris Atelier Studio**: Neutral 5500K soft diffuse box light from top-left, subtle cold ambient fill from right, sharp floor shadow.
- **High-Noon Runway**: Intense 6500K direct spotlight casting dramatic vertical silhouette shadows, high specular sheen on silk/leather.
- **SoHo Golden Hour**: Warm 3200K amber rim lighting, long cinematic shadows, soft romantic glow.
- **Cyberpunk Gallery**: Dual-tone ambient lighting (violet `#8B5CF6` key light + electric cyan `#06B6D4` rim light) highlighting structural seams.

---

### 4.4 Merchant SaaS Dashboard & ROI Engine Architecture

The Easibie Merchant Portal is built for e-commerce executives, fashion brand merchandisers, and digital retail teams who need actionable telemetry on sizing accuracy and returns prevention.

```
+--------------------------------------------------------------------------------------------------+
| MERCHANT PORTAL: [Easibie Atelier Hub]          [Store: KHAITE New York]   [Global | Shopify Plus]|
+--------------------------------------------------------------------------------------------------+
| SIDEBAR:                     | TOP BAR: Sizing Telemetry & Slashed Returns                       |
| - Executive Summary          | Range: [Last 30 Days ▼]   [Export CSV]   [Embed Code]             |
| - Virtual Try-On Catalog     +-------------------------------------------------------------------+
| - ROI & Savings Engine       | EXECUTIVE KPI CARDS (Glass Bento Grid)                            |
| - Widget Studio Customizer   | [Return Rate Reduction]  [Conversion Uplift]  [Avg Try-On Dwell]  |
| - Shopper Size Intelligence  | -38.4%                   +31.8%               4 min 12 sec        |
| - Integration (Shopify/Head) | Saved: $148,200/mo       Lift: +$420,000/mo   +140% vs Industry   |
| - Account & API Keys         +-------------------------------------------------------------------+
|                              | RETURN RATE & CONVERSION TRAJECTORY (Recharts Area Spline)         |
|                              | [==== Slashed Return Rate Curve (-38.4%) =======================] |
|                              | [==== Verified Shopper Conversion Lift (+31.8%) ================] |
|                              +-------------------------------------------------------------------+
|                              | TOP FITTED GARMENTS & SIZING CONFIDENCE ACCURACY                   |
|                              | 1. Sculpted Wool Peacoat     | 98.2% True Fit | Return Rate: 4.1% |
|                              | 2. Silk Bias Slip Dress      | 96.5% True Fit | Return Rate: 5.3% |
|                              | 3. Oversized Trench          | 99.1% True Fit | Return Rate: 2.8% |
|                              +-------------------------------------------------------------------+
|                              | SHOOTER ENGAGEMENT HEATMAP & REGIONAL SIZE DISTRIBUTIONS          |
+------------------------------+-------------------------------------------------------------------+
```

#### The Interactive ROI & Slashed Returns Calculator:
An interactive dynamic calculator where prospective fashion merchants slide their monthly orders and AOV:
- **Order Volume Slider**: `500` to `100,000` orders/month.
- **Average Order Value (AOV)**: `$40` to `$1,500`.
- **Current Return Rate**: `15%` to `45%` (default: 28% fashion industry average).
- **Calculated Metrics Output**:
  - *Estimated Monthly Dollars Saved*: `Orders * ReturnRate * ReturnCostFactor * 0.384`.
  - *Conversion Revenue Added*: `Orders * 0.318 * AOV`.
  - *Net Annual Financial Benefit*: Highlighted in illuminated Champagne Aurum badge.

#### The Storefront Widget Customizer Studio (WYSIWYG):
Merchants customize how the Easibie Try-On button and drawer appear on their own storefront:
- **Button Presets**: Classic Haute Pill, Architectural Square, Minimal Floating Circle, Editorial Underline.
- **Live Color Picker**: Hex inputs, Eyedropper, or Preset Palette (Matches client's theme).
- **Corner Radius**: `0px` (sharp luxury) to `9999px` (modern pill).
- **Glassmorphism Blur**: `8px` to `32px`.
- **Embed Code Generator**: Instant 1-click copy for **Shopify App Bridge / Theme App Extension (Liquid)**, **WooCommerce**, and **React/Next.js/Hydrogen Headless** components.

---

### 4.5 Social Proof & Lookbook Showcase Architecture

Fashion retail thrives on editorial credibility and tangible visual proof:
- **Split-Screen Transformation Lookbook**: High-fashion photography pairs showing diverse real shoppers before try-on and the photorealistic AI draping result.
- **Retailer Testimonial Bento**: Quotes from Chief Digital Officers at leading fashion brands with verified ROI badges ("-41% Returns at Maison K", "+34% Add-to-Cart at Ssense Studio").
- **Press & Innovation Accolades**: Editorial mentions ("The Most Elegant Virtual Fitting Room Ever Conceived" — *TechStyle Review*).

---

## 5. Component Specifications & Micro-Interactions

Every component in Easibie is crafted with strict adherence to atomic design, luxury aesthetic standards, and WCAG accessibility.

### 5.1 Button Variants & States

```tsx
// 1. Primary Luxury CTA (Champagne Aurum Glow)
export const btnLuxuryPrimary = `
  relative inline-flex items-center justify-center gap-2.5
  px-7 py-3.5 rounded-full text-[13.5px] font-semibold tracking-wide
  bg-[#E6CA9E] text-[#0A0A0F]
  hover:bg-[#F5E8D0] hover:scale-[1.02]
  active:scale-[0.98]
  transition-all duration-300 ease-out
  shadow-[0_0_25px_rgba(230,202,158,0.25)]
  hover:shadow-[0_0_35px_rgba(230,202,158,0.45)]
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6CA9E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080C]
`;

// 2. Secondary Frosted Glass CTA
export const btnLuxuryGhost = `
  relative inline-flex items-center justify-center gap-2.5
  px-7 py-3.5 rounded-full text-[13.5px] font-semibold tracking-wide
  bg-white/[0.04] text-white backdrop-blur-xl
  border border-white/10
  hover:bg-white/[0.09] hover:border-white/20 hover:scale-[1.02]
  active:scale-[0.98]
  transition-all duration-300 ease-out
  shadow-[0_4px_20px_rgba(0,0,0,0.25)]
`;

// 3. Telemetry / Neural Pulse Button (For AI triggers and Live Camera)
export const btnNeuralPulse = `
  relative inline-flex items-center justify-center gap-2
  px-5 py-2.5 rounded-full text-[12px] font-mono uppercase tracking-[0.15em]
  bg-[#8B5CF6]/15 text-[#C4B5FD]
  border border-[#8B5CF6]/30
  hover:bg-[#8B5CF6]/25 hover:border-[#8B5CF6]/60
  transition-all duration-300
`;
```

### 5.2 Micro-Interactions & Animation Specs

All animations utilize physics-based spring curves configured via Framer Motion:

```ts
export const luxurySpring = {
  type: "spring",
  stiffness: 280,
  damping: 24,
  mass: 0.9,
};

export const editorialFadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
  }
};

export const splitSliderSpring = {
  type: "spring",
  stiffness: 400,
  damping: 35
};
```

#### Key Micro-Interaction Behaviors:
- **Magnetic Button Hover**: Buttons subtly pull toward the cursor when hovering within a 24px proximity threshold.
- **Glass Specular Sheen Sweep**: When hovering over a garment card, a diagonal shimmer highlight sweeps across the glass border (`rgba(255, 255, 255, 0.15)` at a 45-degree angle).
- **AI Processing Progression**: During try-on generation, the progress bar doesn't jump mechanically; it transitions through editorial milestones:
  1. `0% - 25%`: "Calibrating 3D Pose Geometry..."
  2. `25% - 55%`: "Mapping Textile Drape & Tensile Stress..."
  3. `55% - 85%`: "Synthesizing Subsurface Fabric Scattering..."
  4. `85% - 100%`: "Finalizing Photorealistic Fitting..."

---

## 6. Responsive Layout Breakpoints & Ergonomics

| Breakpoint | Viewport Width | Layout Adaptations |
| :--- | :--- | :--- |
| **Mobile (`sm`)** | `360px - 640px` | Single-column stacked layout; Try-on controls shift to a sleek swipeable bottom drawer (`vaul` drawer component); Camera viewport takes full screen width; Touch target sizes maintain minimum 48px x 48px. |
| **Tablet (`md`)** | `768px - 1024px`| 2-column split layout; Viewport on top or left 60%, controls docked in collapsible right panel; Split slider supports both multi-touch and pointer events. |
| **Desktop (`lg/xl`)** | `1280px - 1536px`| High-definition dual atelier workbench; Left 65% dedicated to 4K viewport and split comparison canvas; Right 35% dedicated to sizing intelligence, fabric attributes, and checkout action. |
| **Ultra-Wide (`2xl`)**| `1920px+` | Constrained max-width container (`max-w-7xl` or `max-w-[1600px]`) with ambient peripheral glow vectors and luxury editorial margins. |

---

## 7. Accessibility & Performance Benchmarks

### 7.1 WCAG 2.2 AAA / AA Compliance
- **Contrast Ratios**: 
  - Champagne Gold (`#E6CA9E`) on Obsidian (`#08080C`): **12.4:1** (Far exceeds WCAG AAA requirement of 7:1).
  - Silver Mist (`#A1A1AA`) on Obsidian (`#08080C`): **8.6:1** (Exceeds WCAG AAA requirement of 7:1).
- **Focus Rings**: High-visibility double ring with 2px offset (`ring-2 ring-[#E6CA9E] ring-offset-2 ring-offset-[#08080C]`).
- **Keyboard Navigation**: 
  - Full tabindex accessibility on split slider (Arrow Left / Arrow Right adjusts split percentage by 2% increments; Home/End jumps to 0% and 100%).
  - Modal sheets and drawers support Esc dismissal and focus trapping via Radix UI primitives.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce` by replacing spatial spring sweeps with instantaneous subtle fades.

### 7.2 Performance Budgets
- **Frame Rate**: Minimum 60 FPS on all canvas render loops and split slider transitions.
- **Asset Optimization**: WebP and AVIF image compression; 3D `.usdz` / `.glb` models compressed with Draco geometry compression and KTX2 texture basis.
- **First Contentful Paint (FCP)**: < 1.0s on broadband; < 1.8s on 4G mobile.

---

## 8. Migration Blueprint: From "Optivize" Legacy to "Easibie Haute Atelier"

To transition the existing codebase from the outdated pastel mint green theme into the new luxury design system:

| File / Component | Current State (Legacy "Optivize") | New Architectural Target (Easibie Haute Atelier) |
| :--- | :--- | :--- |
| `src/styles.css` | Pastel mint green `--bg: #F4FAF4`, `--primary: #B6F49D`, `btn-mint-primary`, `card-optivize` | Obsidian Dark canvas `--color-obsidian: #08080C`, Champagne Aurum `--color-champagne: #E6CA9E`, `glass-floating`, `btn-luxury-primary` |
| `src/routes/index.tsx` | Generic AI SaaS copy ("Finance, Healthcare, Retail tasks", Optivize layout) | High-fashion editorial hero ("Drape the Future", interactive split slider, floating silk trench, ROI engine, lookbook) |
| `src/components/InlineTryOnDemo.tsx` | Sky blue gradients (`#0369A1`), generic T-shirt & Armchair sofa demo | Haute Couture fitting studio, luxury garments (Trench, Silk Slip, Blazer), tension heatmap, pose mesh HUD |
| `src/components/Navbar.tsx` | Mint Optivize logo, green pill buttons, "Get Start" typo | Champagne monogram, floating frosted glass pill header (`bg-black/60 backdrop-blur-xl border-white/10`), "Explore Studio" CTA |
| `src/components/DashboardShell.tsx` | Dark sidebar with mismatched Shopify grey light tables | Cohesive Obsidian Luxury Dark SaaS theme, frosted glass cards, champagne accents, Recharts styled with glowing curves |
| `src/routes/try-ar.tsx` | Casual pastel try-on page | Immersive Haute AR Fitting Room with 360° lighting controls and QR handoff |
| `src/routes/__root.tsx` | Plus Jakarta Sans font link, mismatched "TryOn AI" / "Easibie" titles | Google Fonts pairing (`Playfair Display` + `Plus Jakarta Sans` + `JetBrains Mono`), unified Easibie luxury metadata |

---

*This document serves as the authoritative UI/UX design blueprint for the Easibie platform redesign.*

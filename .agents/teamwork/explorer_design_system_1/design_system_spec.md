# Easibie Visual Design System & Component Library Specification
## High-End Mint & White Bento Grid with Forest Green Contrast & Clean Typography

**Platform**: Easibie — AI-Powered Virtual Try-On & Spatial AR for Fashion Retailers  
**Target Codebase**: `C:\ecomifyai`  
**Tech Stack**: TanStack React Start / Vite / Tailwind CSS v4 / TypeScript / Framer Motion / Lucide / Radix UI / MediaPipe  
**Author**: Explorer Design System Architect (`explorer_design_system_1`)  
**Document Status**: Authoritative Production Design Specification  
**Version**: 3.0.0 (Bento Grid Edition)  

---

## 1. Executive Summary & Brand Aesthetic Alignment

### 1.1 Architectural Mandate
Per the user-mandated requirement in `ORIGINAL_REQUEST.md`:
> *"The visual styling, aesthetic, layout polish, and micro-interactions must match the high-end reference style (mint & white bento grid with forest green contrast and clean typography), but ALL sections, copy, graphics, metrics, and workflows must be strictly tailored for Easibie (AI Virtual Try-On, real-time cloth draping, live camera AR fitting, store integrations, return reduction analytics)."*

### 1.2 Resolving the Aesthetic Discrepancy
An earlier exploratory survey document (`C:\ecomifyai\.agents\teamwork\explorer_survey_2\survey_design_system.md`) proposed an "Obsidian Haute Dark & Champagne Gold" aesthetic. While that document devised valuable domain-specific mechanics for virtual fitting, its dark theme is superseded by the user's explicit directive for a **Mint & White Bento Grid with Forest Green Contrast**.

This specification reconciles both requirements:
1. **Adopts 100% of the User-Mandated Visual Palette**: Soft mint canvas (`#F4FAF4`), crisp white bento cards (`#FFFFFF`), deep organic forest green contrast elements (`#415635`), vibrant mint CTA actions (`#B6F49D`), and razor-sharp editorial typography.
2. **Incorporates 100% of the Advanced Fashion-Tech Capabilities**: Interactive Before/After split reveal slider, dynamic garment tension heatmap (kPa stress), MediaPipe 33-point pose wireframe overlay, real-time cloth drape physics metrics, 3D AR spatial lighting presets, interactive retailer ROI calculator, and WYSIWYG storefront widget customizer.

### 1.3 Core Creative Pillars
- **Architectural Bento Rhythm**: Balanced modular grid modules with generous border radiuses (`22px`–`28px`), hairline pastel borders (`#E0EFE0`), and subtle depth shadows (`rgba(26, 46, 22, 0.04)`).
- **High-Contrast Editorial Drama**: Clean alabaster and mint white surfaces punctured by solid, commanding Forest Green cards (`#415635`) and high-contrast badges that anchor the eye.
- **Luminous Interactive Mint Feedback**: Micro-interactions, primary buttons, active toggles, and focus rings utilize vibrant mint (`#B6F49D`), providing an electric, forward-looking AI aura without feeling neon or cheap.
- **Editorial Fashion Typography**: High-contrast serif headlines (`Playfair Display`) paired with clean architectural sans (`Plus Jakarta Sans` / `Inter`) and tabular monospace telemetry (`JetBrains Mono`).

---

## 2. Design Tokens & Color Architecture

### 2.1 Palette Tokens

| Token Name | Hex Code | Semantic Role | Contrast Ratio & Accessibility |
| :--- | :--- | :--- | :--- |
| **Canvas Mint** (`--bg`) | `#F4FAF4` | Page background, ambient backdrop | Base level canvas |
| **Subtle Mint** (`--bg-subtle`) | `#EBF7EC` | Alternating section fills, bento inner wrapper | Harmonious tone-on-tone depth |
| **Pure White Surface** (`--surface`) | `#FFFFFF` | Standard bento cards, floating dialogs, dropdowns | 1.1:1 vs canvas; lifted with border `#E0EFE0` |
| **Card Border Pastel** (`--border`) | `#E0EFE0` | Hairline card outlines, divider lines, inputs | Subtle framing |
| **Border Hover** (`--border-hover`) | `#B6F49D` | Active card borders, input focus state | Vibrant interactive cue |
| **Forest Primary** (`--forest`) | `#415635` | Signature contrast bento cards, primary accent | **8.2:1** on `#F4FAF4` (WCAG AAA) |
| **Forest Dark / Ink** (`--forest-dark`) | `#263820` | High-emphasis headers, active dark badges | **11.4:1** on `#F4FAF4` (WCAG AAA) |
| **Deep Forest Charcoal** (`--ink`) | `#111C10` | Primary headlines, primary body text, icons | **14.2:1** on `#F4FAF4` (WCAG AAA) |
| **Muted Sage Text** (`--ink-muted`) | `#556852` | Secondary copy, descriptions, helper labels | **5.3:1** on `#FFFFFF` (WCAG AA) |
| **Subtle Olive** (`--ink-subtle`) | `#768C73` | Form captions, timestamps, minor micro-metrics | **3.8:1** (large text / decorative) |
| **Vibrant Mint CTA** (`--primary`) | `#B6F49D` | Primary action buttons, active tab pills | Paired with dark text `#142612` (**12.1:1**) |
| **Mint Hover** (`--primary-hover`) | `#A6EA8C` | Primary button hover state | Richer mint saturation |
| **Mint Light Tint** (`--primary-light`) | `#D5F9C5` | Subtle pill fills, highlight halos | Soft indicator fill |
| **Mint Badge Fill** (`--badge-mint-bg`) | `#EAF8E6` | Pill badge background | Ultra-soft mint tint |
| **Mint Badge Border** (`--badge-mint-brd`)| `#CCEBC7` | Pill badge outline | Crisp defining hairline |
| **Pure Inverted White** (`--ink-white`)| `#FFFFFF` | Typography on Forest Green cards | **8.2:1** on `#415635` (WCAG AAA) |

### 2.2 Fashion-Tech & Spatial AI Telemetry Accents

| Token Name | Hex Code | Usage & Context |
| :--- | :--- | :--- |
| `fit-optimal` | `#16A34A` | Ideal fit match (95%+ match score), return rate drop indicator |
| `fit-snug` | `#F59E0B` | Snug fit alert (2–4 kPa tension), medium sizing confidence |
| `fit-tight` | `#EF4444` | High tension alert (>5 kPa), size-up recommendation |
| `pose-tracking-mint`| `#10B981` | MediaPipe 33-point skeletal landmark joints & connective vectors |
| `pose-wireframe-ghost`| `rgba(65, 86, 53, 0.45)` | User posture alignment guide outline |
| `ar-coordinate-mint`| `#059669` | 3D spatial bounding box vertices and rotation gizmo rings |
| `drape-sheen` | `linear-gradient(135deg, rgba(182, 244, 157, 0.25) 0%, rgba(65, 86, 53, 0.05) 100%)` | Subtle iridescent shimmer on rendered garment surfaces |

---

## 3. Tailwind CSS v4 & CSS Variables Architecture

### 3.1 `@theme inline` Specification for `src/styles.css`

The project uses `@tailwindcss/vite` 4.2.1. The complete `@theme inline` and `:root` custom properties block must be structured as follows:

```css
@import "tailwindcss" source(none);
@source "../src";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --font-serif: "Playfair Display", "Cormorant Garamond", "Didot", serif;
  --font-sans: "Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-display: "Playfair Display", "Plus Jakarta Sans", sans-serif;
  --font-body: "Plus Jakarta Sans", "Inter", sans-serif;
  --font-mono: "JetBrains Mono", "SF Mono", "Menlo", monospace;

  /* Semantic Core Colors */
  --color-background: var(--bg);
  --color-foreground: var(--ink);
  --color-surface: var(--surface);
  --color-card: var(--card);
  --color-card-foreground: var(--ink);
  --color-border: var(--border);
  --color-border-subtle: var(--border-subtle);
  --color-input: var(--border);
  --color-ring: var(--primary);

  /* Primary Brand Buttons */
  --color-primary: var(--primary);
  --color-primary-foreground: #142612;
  --color-primary-hover: var(--primary-hover);
  --color-primary-light: var(--primary-light);

  /* Forest Green Contrast Theme */
  --color-forest: var(--forest);
  --color-forest-dark: var(--forest-dark);
  --color-forest-light: var(--forest-light);
  --color-forest-foreground: #FFFFFF;
  --color-accent: var(--forest);
  --color-accent-foreground: #FFFFFF;

  /* Secondary & Muted */
  --color-secondary: var(--card);
  --color-secondary-foreground: var(--ink);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--ink-muted);

  /* Status Tokens */
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-error: var(--error);
  --color-destructive: var(--error);
  --color-destructive-foreground: #FFFFFF;

  /* Radii for High-End Bento Architecture */
  --radius-xs: 6px;
  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 22px;
  --radius-xl: 28px;
  --radius-full: 9999px;
}

:root {
  /* Easibie Signature Mint & White Bento Theme */
  --bg: #F4FAF4;                 /* soft mint canvas */
  --bg-subtle: #EBF7EC;          /* slightly deeper mint for section contrast */
  --surface: #FFFFFF;            /* crisp white surface */
  --card: #FFFFFF;               /* standard bento card background */
  --border: #E0EFE0;             /* delicate pastel mint border */
  --border-subtle: #EDF7EC;      /* inner divider border */
  
  --ink: #111C10;                /* deep organic near-black forest charcoal */
  --ink-secondary: #556852;      /* refined sage text */
  --ink-muted: #768C73;          /* micro-metric & metadata text */
  --muted: #556852;
  
  --primary: #B6F49D;            /* signature vibrant mint CTA */
  --primary-hover: #A6EA8C;      /* rich mint button hover */
  --primary-light: #D5F9C5;      /* soft mint badge fill */
  --primary-glow: rgba(182, 244, 157, 0.45);

  --forest: #415635;             /* signature dark forest card green */
  --forest-dark: #263820;        /* ultra-deep forest accent */
  --forest-light: #526C44;       /* softened forest border/tag */

  --success: #16A34A;
  --warning: #F59E0B;
  --error: #EF4444;

  --radius: 22px;
}
```

### 3.2 High-End Utility Classes for `src/styles.css`

```css
@layer utilities {
  /* Subtle Mint Grid Background (as seen in Easibie hero) */
  .mint-grid-bg {
    background-color: #F4FAF4;
    background-image: 
      linear-gradient(to right, rgba(195, 230, 192, 0.35) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(195, 230, 192, 0.35) 1px, transparent 1px);
    background-size: 80px 80px;
  }

  /* Bento Card 1: Crisp Pure White Card with Delicate Pastel Border */
  .bento-card-white {
    background: #FFFFFF;
    border: 1px solid #E0EFE0;
    border-radius: 22px;
    box-shadow: 0 2px 12px -4px rgba(26, 46, 22, 0.04);
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
  }
  .bento-card-white:hover {
    transform: translateY(-2px);
    border-color: #CCEBC7;
    box-shadow: 0 10px 28px -6px rgba(26, 46, 22, 0.08);
  }

  /* Bento Card 2: Signature Deep Forest Green Contrast Card */
  .bento-card-forest {
    background: #415635;
    color: #FFFFFF;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 22px;
    box-shadow: 0 8px 26px -8px rgba(65, 86, 53, 0.38);
    transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }
  .bento-card-forest:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 34px -8px rgba(65, 86, 53, 0.48);
  }

  /* Bento Card 3: Frosted Alabaster Glass Card (for Overlays & Navigation) */
  .bento-card-glass {
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(224, 239, 224, 0.85);
    border-radius: 22px;
    box-shadow: 0 8px 32px -8px rgba(26, 46, 22, 0.06);
  }

  /* Bento Grid Outer Wrapper Shell */
  .bento-grid-shell {
    background: rgba(232, 246, 228, 0.6);
    border: 1px solid #D5EAD0;
    border-radius: 28px;
    padding: 1.5rem;
    box-shadow: 0 2px 16px -6px rgba(26, 46, 22, 0.05);
  }

  /* Signature Vibrant Mint Primary Button */
  .btn-mint-primary {
    background: #B6F49D;
    color: #142612;
    padding: 11px 26px;
    border-radius: 9999px;
    font-weight: 700;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid rgba(150, 222, 120, 0.6);
    box-shadow: 0 2px 8px -1px rgba(182, 244, 157, 0.45);
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    cursor: pointer;
  }
  .btn-mint-primary:hover {
    background: #A6EA8C;
    transform: translateY(-1px);
    box-shadow: 0 4px 16px -2px rgba(182, 244, 157, 0.65);
  }
  .btn-mint-primary:active {
    transform: translateY(0);
    box-shadow: 0 1px 4px rgba(182, 244, 157, 0.3);
  }

  /* Secondary White Pill Button */
  .btn-mint-secondary {
    background: #FFFFFF;
    color: #142612;
    padding: 11px 26px;
    border-radius: 9999px;
    font-weight: 700;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid #D5E8D1;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    cursor: pointer;
  }
  .btn-mint-secondary:hover {
    background: #F8FCF7;
    border-color: #B6F49D;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px -2px rgba(26, 46, 22, 0.06);
  }

  /* Forest Green Solid Button (for high-contrast CTA) */
  .btn-forest-primary {
    background: #415635;
    color: #FFFFFF;
    padding: 11px 26px;
    border-radius: 9999px;
    font-weight: 700;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    box-shadow: 0 4px 14px -2px rgba(65, 86, 53, 0.3);
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    cursor: pointer;
  }
  .btn-forest-primary:hover {
    background: #334429;
    transform: translateY(-1px);
    box-shadow: 0 6px 18px -2px rgba(65, 86, 53, 0.45);
  }

  /* Mint Pill Badge (Feature & Tag indicator) */
  .pill-mint-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #EAF8E6;
    border: 1px solid #CCEBC7;
    color: #274522;
    border-radius: 9999px;
    padding: 5px 16px;
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  /* Forest Dark Pill Badge (High-contrast indicator) */
  .pill-forest-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #415635;
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #FFFFFF;
    border-radius: 9999px;
    padding: 5px 16px;
    font-size: 12px;
    font-weight: 600;
  }

  /* Form Input — Bento Mint Style */
  .input-mint-bento {
    width: 100%;
    background: #FFFFFF;
    border: 1px solid #D5E8D1;
    color: #111C10;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .input-mint-bento:focus {
    border-color: #B6F49D;
    box-shadow: 0 0 0 3px rgba(182, 244, 157, 0.35);
  }
}
```

---

## 4. Typographic Hierarchy & Fluid Clamp Scales

### 4.1 Font Family Stacks

```
1. Luxury Editorial Serif (Display Headings & Hero Emphases):
   font-family: "Playfair Display", "Cormorant Garamond", "Didot", serif;

2. Architectural Interface Sans (Body, Cards, Navigation, Controls):
   font-family: "Plus Jakarta Sans", "Inter", -apple-system, sans-serif;

3. Spatial Telemetry & Measurement Mono (Fit scores, coordinates, latency):
   font-family: "JetBrains Mono", "SF Mono", "Menlo", monospace;
```

### 4.2 Web Font Links for `src/routes/__root.tsx`

To support both the luxury editorial serif and precision telemetry, `src/routes/__root.tsx` must load:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
/>
```

### 4.3 Typographic Scale & Fluid Clamp Architecture

| Token Class | Font Size Clamp | Line Height | Letter Spacing | Font Family & Weight | Primary Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-hero` | `clamp(38px, 5.4vw, 68px)` | `1.06` | `-0.035em` | Sans Extrabold / Serif Italic | Landing Page Hero Headline ("Supercharge Your Store...") |
| `heading-1` | `clamp(28px, 3.8vw, 48px)` | `1.10` | `-0.03em` | Sans Extrabold / Serif Bold | Major Page Headings, Value Prop Titles |
| `heading-2` | `clamp(22px, 2.8vw, 36px)` | `1.18` | `-0.025em` | Sans Bold / Serif Medium | Module Headers, Bento Section Titles |
| `heading-3` | `22px (1.375rem)` | `1.25` | `-0.02em` | Sans Bold (`font-bold`) | Bento Card Titles, Modal Headers |
| `heading-4` | `16px (1.0rem)` | `1.35` | `-0.015em` | Sans Semibold (`font-semibold`) | Widget Titles, Metric Sub-headers |
| `subtitle-lg` | `17px (1.0625rem)` | `1.60` | `-0.01em` | Sans Regular (`text-[#556852]`) | Hero Subtitles, Value Explanations |
| `body-md` | `15px (0.9375rem)` | `1.65` | `0em` | Sans Regular | Standard Explanatory Text, Step Descriptions |
| `caption-sm` | `13px (0.8125rem)` | `1.45` | `+0.01em` | Sans Medium (`text-[#768C73]`) | Input Labels, Footers, Micro-stats |
| `telemetry-xs`| `11.5px (0.71875rem)`| `1.20` | `+0.12em` | Mono Bold Uppercase (`JetBrains Mono`) | Sizing Fit %, Camera FPS, Drape Confidence |

---

## 5. Bento Grid Architecture & Multi-Surface Layout Blueprints

### 5.1 Landing Page Hero Bento Showcase

```
+---------------------------------------------------------------------------------------------------------+
| NAVBAR: [Easibie Logo: Charcoal + Vibrant Mint]    [Product] [Features] [Pricing] [About]    [Start Free Pilot] |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   [✦ Your All-In-One Virtual Try-On & Spatial AR Platform] (Pill Mint Badge)                             |
|                                                                                                         |
|   Supercharge Your Store with                                                                           |
|   AI-Powered Virtual Try-On                                                                             |
|                                                                                                         |
|   Easibie helps fashion retailers slash return rates by 44%, boost checkout conversions,                |
|   and let shoppers try on clothes from photos or live camera streams.                                   |
|                                                                                                         |
|   [ Start Free Pilot -> ] (btn-mint-primary)         [ Book a Demo ] (btn-mint-secondary)              |
|                                                                                                         |
|   +-------------------------------------------------------------------------------------------------+   |
|   | BENTO GRID SHELL (bg-[#E8F6E4]/60 border border-[#D5EAD0] rounded-[28px] p-6)                  |   |
|   |                                                                                                 |   |
|   |  COL 1 (4 Cols): Stacking White Cards     COL 2 (5 Cols): Central Analysis     COL 3 (3 Cols):   |   |
|   |  +-------------------------------------+  +---------------------------------+  +--------------+ |   |
|   |  | Card 1: Daily Try-Ons               |  | Card 3: Fitting & Slashed       |  | Card 4:      | |   |
|   |  | [14,800]  [+48% Badge]              |  | Return Curve Analysis           |  | Forest Green | |   |
|   |  | "Sub-second neural cloth draping"   |  | [$520,000 Saved]                |  | Contrast     | |   |
|   |  +-------------------------------------+  | [Bar Chart with Apr in Forest]  |  | [180K+ Users]| |   |
|   |  | Card 2: Return Shipping Saved       |  |                                 |  +--------------+ |   |
|   |  | [$520,000]                          |  | [4 Micro-Stats: 500+ Brands,    |  | Card 5:      | |   |
|   |  | "Direct margin recovered"           |  |  99.4% Fit, 50M+ Drapes, 4.9★]  |  | [98.6% Fit]  | |   |
|   |  +-------------------------------------+  +---------------------------------+  +--------------+ |   |
|   +-------------------------------------------------------------------------------------------------+   |
+---------------------------------------------------------------------------------------------------------+
```

### 5.2 Customer Virtual Try-On Studio Bento Layout

The customer fitting suite coordinates real-time camera tracking and photo upload into a dual-column ergonomic bento:

```
+---------------------------------------------------------------------------------------------------------+
| STUDIO HEADER: [Easibie Studio Logo]      [Active Garment: Obsidian Cyber Trench - $290]  [Mode: Photo | Camera]|
+-------------------------------------------------------------+-------------------------------------------+
| LEFT VIEWPORT BENTO (7 Cols): THE ATELIER CANVAS            | RIGHT CONTROLS BENTO (5 Cols): FIT TUNING |
|                                                             |                                           |
| +---------------------------------------------------------+ | [Garment Collection Selector]             |
| | LIVE HUD: [● 60 FPS] [Latency: 12ms] [Pose: 99.2% Lock]  | | - Obsidian Cyber Trench ($290) ★          |
| |                                                         | | - Sage Tailored Merino Blazer ($340)      |
| |             [USER PHOTO OR CAMERA STREAM]               | | - Alabaster Organic Linen Shirt ($145)    |
| |                                                         | |                                           |
| |   +-------------------------------------------------+   | | [Real-Time Sizing Intelligence]           |
| |   | MediaPipe 33-Point Pose Skeletal Overlay        |   | | - Recommended Size: Medium (EU 48)        |
| |   | Shoulder Span: 42.4cm | Chest Contour: 94.1cm   |   | | - Sizing Match: [████████████ 98.7%]      |
| |   +-------------------------------------------------+   | |                                           |
| |                                                         | | [Fabric Parameters & Draping Physics]     |
| |   <=== [ Interactive Before/After Split Slider: 50% ] ===>| | - Fabric: Mulberry Technical Silk 32mm   |
| |                                                         | | - Drape Fluidity Index: 0.88              |
| |   Floating Badges:                                      | | - Stretch Factor: 4% Natural Mechanical   |
| |   [Original Form]                   [Easibie AI Drape]  | |                                           |
| +---------------------------------------------------------+ | [Interactive Heatmap Stress Toggle]       |
|                                                             | [O] Optimal Drape (<2 kPa)                |
| Quick Tools:                                                | [O] Snug Fit Points (Shoulders)           |
| [Upload Portrait] [Switch to Webcam] [Toggle Heatmap View]  |                                           |
|                                                             | [ Add to Shopping Cart — $290 ] (btn-mint)|
+-------------------------------------------------------------+-------------------------------------------+
```

### 5.3 Spatial AR 3D Viewer Bento Layout

```
+---------------------------------------------------------------------------------------------------------+
| SPATIAL AR 3D VIEWPORT                                                      [Full Screen] [Exit Viewer] |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|                                      .-------.                                                          |
|                                     /   3D    \  <--- 360° Smooth Touch Orbit & Inertia                 |
|                                    |  GARMENT  |                                                        |
|                                     \  MODEL  /                                                         |
|                                      '-------'                                                          |
|                                                                                                         |
|  [LIGHTING STUDIO PRESETS]:                                                                             |
|  (•) Paris Atelier Studio   ( ) High-Noon Runway   ( ) SoHo Golden Hour   ( ) Cyberpunk Galley          |
|                                                                                                         |
|  [VIEWPORT CONTROLS]:                                                                                   |
|  [360 Orbit]   [Exploded Seam View]   [Fabric Wireframe]   [Reset Camera]   [Scale: 1:1 Actual]         |
|                                                                                                         |
|  +---------------------------------------------------------------------------------------------------+  |
|  | INSTANT MOBILE AR HANDOFF (Bento Glass Card)                                                      |  |
|  | +-----------------------+   Point your iPhone or Android camera to instantly place this garment   |  |
|  | | [High-Res Dynamic QR] |   in your room with Apple Quick Look (.usdz) or WebXR Scene Viewer.     |  |
|  | |                       |                                                                         |  |
|  | +-----------------------+   [ Send Link via SMS / AirDrop ] (btn-mint-secondary)                  |  |
|  +---------------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------------+
```

### 5.4 Retailer SaaS Dashboard Bento Layout

```
+---------------------------------------------------------------------------------------------------------+
| RETAILER PORTAL: [Easibie Merchant Hub]           [Store: KHAITE New York]   [Global | Shopify Plus]    |
+---------------------------------------------------------------------------------------------------------+
| SIDEBAR:                     | TOP BAR: Sizing Telemetry & Slashed Returns                              |
| - Executive Home             | Range: [Last 30 Days ▼]   [Export CSV]   [Embed Code Generator]          |
| - Try-On Products (SKUs)     +--------------------------------------------------------------------------+
| - Sizing & Return Analytics  | EXECUTIVE KPI BENTO GRID (4 Tiles)                                       |
| - Shopper Behaviour          | [Return Rate Reduction]  [Conversion Lift]  [Sessions]  [Saved Dollars]  |
| - Storefront Customizer      | -38.4%                   +31.8%             42,850      $148,200/mo      |
| - Shopify Store Sync         +--------------------------------------------------------------------------+
| - Billing & Subscription     | RETURN RATE & CONVERSION TRAJECTORY (Recharts Spline)                    |
| - API & Developer Keys       | [══════ Slashed Return Rate Curve (-38.4%) in Forest Green ════════════] |
|                              | [────── Verified Shopper Conversion Lift (+31.8%) in Vibrant Mint ─────] |
|                              +--------------------------------------------------------------------------+
|                              | GARMENT SIZING CONFIDENCE & RETURN RISK MATRIX                           |
|                              | 1. Obsidian Cyber Trench   | 99.2% Accuracy | Return Rate: 2.8% (Low)    |
|                              | 2. Sage Tailored Blazer    | 98.7% Accuracy | Return Rate: 3.4% (Low)    |
|                              | 3. Alabaster Linen Shirt   | 97.9% Accuracy | Return Rate: 4.1% (Low)    |
|                              +--------------------------------------------------------------------------+
|                              | STOREFRONT TRY-ON WIDGET CUSTOMIZER & EMBED GENERATOR                    |
+------------------------------+--------------------------------------------------------------------------+
```

---

## 6. Domain-Specific Component Specifications & Blueprints

### 6.1 Component A: Interactive Before / After Split Comparison Slider

A touch-friendly, keyboard-accessible dual-canvas split slider for comparing the user's raw photo against the AI-draped fit.

```tsx
import React, { useState, useRef, useCallback } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface SplitSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export function SplitSlider({
  beforeImage,
  afterImage,
  beforeLabel = "Original Form",
  afterLabel = "Easibie AI Drape",
}: SplitSliderProps) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) handleMove(e.touches[0].clientX);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") setSliderPos((p) => Math.max(0, p - 5));
    if (e.key === "ArrowRight") setSliderPos((p) => Math.min(100, p + 5));
    if (e.key === "Home") setSliderPos(0);
    if (e.key === "End") setSliderPos(100);
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      aria-valuenow={Math.round(sliderPos)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Before and after split comparison"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseMove={(e) => { if (e.buttons === 1) handleMove(e.clientX); }}
      onTouchMove={handleTouchMove}
      className="relative w-full aspect-[4/5] sm:aspect-[3/4] md:aspect-[4/5] rounded-[22px] overflow-hidden select-none cursor-ew-resize border border-[#E0EFE0] bg-[#FFFFFF] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#B6F49D]"
    >
      {/* Background Layer: After (AI Drape) */}
      <img
        src={afterImage}
        alt={afterLabel}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute top-4 right-4 z-10 pill-forest-badge shadow-sm">
        <Sparkles size={13} className="text-[#B6F49D]" />
        <span>{afterLabel}</span>
      </div>

      {/* Foreground Clipped Layer: Before (Original) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${sliderPos}%` }}
      >
        <img
          src={beforeImage}
          alt={beforeLabel}
          className="absolute inset-0 w-full h-full object-cover max-w-none"
          style={{ width: containerRef.current ? `${containerRef.current.clientWidth}px` : "100%" }}
        />
        <div className="absolute top-4 left-4 z-10 pill-mint-badge shadow-sm">
          <span>{beforeLabel}</span>
        </div>
      </div>

      {/* Vertical Hairline Divider & Circular Drag Pill */}
      <div
        className="absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.35)]"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#111C10] text-[#B6F49D] border-2 border-white flex items-center justify-center shadow-lg transition-transform hover:scale-110 active:scale-95">
          <ChevronLeft size={13} className="-mr-1" />
          <ChevronRight size={13} className="-ml-1" />
        </div>
      </div>
    </div>
  );
}
```

### 6.2 Component B: Garment Tension Heatmap Visualizer

Renders garment pressure distribution according to textile tensile metrics:

```tsx
interface HeatmapLegendProps {
  active: boolean;
  onToggle: () => void;
}

export function HeatmapToggle({ active, onToggle }: HeatmapLegendProps) {
  return (
    <div className="bento-card-white p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div
          className="w-3.5 h-3.5 rounded-full"
          style={{ background: active ? "#16A34A" : "#D5EAD0" }}
        />
        <div>
          <div className="text-[13px] font-bold text-[#111C10]">Tension Heatmap</div>
          <div className="text-[11.5px] text-[#768C73]">
            {active ? "Showing pressure zones in kPa" : "Disabled"}
          </div>
        </div>
      </div>
      <button
        onClick={onToggle}
        className={active ? "btn-forest-primary text-xs py-1.5 px-3.5" : "btn-mint-secondary text-xs py-1.5 px-3.5"}
      >
        {active ? "Hide Heatmap" : "View Fit Pressure"}
      </button>
    </div>
  );
}

// Legend Color Spectrum:
// Green  (#16A34A): 0–2.0 kPa  (Ideal ergonomic comfort)
// Amber  (#F59E0B): 2.1–4.0 kPa (Form-fitting / slight snugness)
// Red    (#EF4444): >4.0 kPa   (High stretch / size-up recommended)
```

### 6.3 Component C: MediaPipe 33-Point Pose HUD & Landmark Overlay

For live camera mode, keypoints are drawn onto an overlay canvas in vibrant mint (`#10B981` / `#B6F49D`) with delicate vector connectors:

```tsx
export function PoseHUD({ fps, latency, confidence, trackingStatus }: {
  fps: number;
  latency: number;
  confidence: number;
  trackingStatus: "locked" | "adjusting" | "lost";
}) {
  return (
    <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
      {/* Status Pill */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111C10]/85 backdrop-blur-md text-white border border-white/10 text-xs font-mono">
        <span
          className={`w-2 h-2 rounded-full ${
            trackingStatus === "locked"
              ? "bg-[#B6F49D] animate-pulse"
              : trackingStatus === "adjusting"
              ? "bg-[#F59E0B]"
              : "bg-[#EF4444]"
          }`}
        />
        <span>{trackingStatus === "locked" ? "BODY LOCKED" : "ALIGN POSE"}</span>
      </div>

      {/* Telemetry Stats */}
      <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#E0EFE0] text-[11px] font-mono text-[#111C10] shadow-sm">
        <span>FPS: <strong className="font-bold">{fps}</strong></span>
        <span>•</span>
        <span>LATENCY: <strong className="font-bold">{latency}ms</strong></span>
        <span>•</span>
        <span>CONFIDENCE: <strong className="font-bold text-[#16A34A]">{Math.round(confidence * 100)}%</strong></span>
      </div>
    </div>
  );
}
```

### 6.4 Component D: Multi-Milestone AI Drape Progress Bar

```tsx
interface ProgressProps {
  progress: number; // 0 to 100
}

export function DrapeProgressBar({ progress }: ProgressProps) {
  const getMilestone = (p: number) => {
    if (p < 25) return "Analyzing posture & skeletal contours...";
    if (p < 55) return "Mapping cloth mesh & lighting geometry...";
    if (p < 85) return "Simulating fabric drape, folds & tension...";
    return "Rendering photorealistic finish...";
  };

  return (
    <div className="bento-card-white p-5 space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-[#111C10] flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#B6F49D] animate-ping" />
          AI Drape Synthesis
        </span>
        <span className="font-mono font-bold text-[#415635]">{progress}%</span>
      </div>

      {/* Progress Track */}
      <div className="relative h-2 w-full bg-[#EBF7EC] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#B6F49D] transition-all duration-300 ease-out rounded-full shadow-[0_0_12px_rgba(182,244,157,0.8)]"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-[12px] text-[#556852] font-medium animate-pulse">
        {getMilestone(progress)}
      </p>
    </div>
  );
}
```

### 6.5 Component E: Interactive ROI & Return Reduction Calculator

```tsx
import React, { useState } from "react";
import { DollarSign, TrendingDown, ArrowUpRight } from "lucide-react";

export function RoiCalculator() {
  const [monthlyOrders, setMonthlyOrders] = useState(5000);
  const [aov, setAov] = useState(120);
  const [returnRate, setReturnRate] = useState(28); // 28% fashion industry average

  // Easibie proven benchmarks: 38.4% return reduction, 31.8% conversion lift
  const returnCostPerOrder = 18; // Avg handling/shipping cost per return
  const currentReturns = monthlyOrders * (returnRate / 100);
  const returnsSaved = currentReturns * 0.384;
  const dollarsSavedMonthly = Math.round(returnsSaved * returnCostPerOrder);
  const dollarsSavedAnnual = dollarsSavedMonthly * 12;

  const conversionRevenueAdd = Math.round(monthlyOrders * 0.035 * aov);

  return (
    <div className="bento-grid-shell max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="pill-mint-badge mb-3">
          <span>Interactive Merchant Calculator</span>
        </div>
        <h2 className="text-[28px] sm:text-[36px] font-extrabold text-[#111C10] tracking-tight">
          Calculate Your Slashed Return Savings
        </h2>
        <p className="text-[15px] text-[#556852] max-w-xl mx-auto mt-2">
          See exactly how much bottom-line margin Easibie recovers for your fashion brand every month.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Sliders Column (7 Cols) */}
        <div className="md:col-span-7 space-y-6 bento-card-white p-6">
          {/* Slider 1: Monthly Orders */}
          <div>
            <div className="flex justify-between items-baseline mb-2">
              <label className="text-[13px] font-bold text-[#111C10]">Monthly Orders</label>
              <span className="font-mono text-[16px] font-bold text-[#415635]">
                {monthlyOrders.toLocaleString()} orders
              </span>
            </div>
            <input
              type="range"
              min="500"
              max="50000"
              step="500"
              value={monthlyOrders}
              onChange={(e) => setMonthlyOrders(Number(e.target.value))}
              className="w-full accent-[#415635] cursor-pointer"
            />
          </div>

          {/* Slider 2: Average Order Value */}
          <div>
            <div className="flex justify-between items-baseline mb-2">
              <label className="text-[13px] font-bold text-[#111C10]">Average Order Value (AOV)</label>
              <span className="font-mono text-[16px] font-bold text-[#415635]">
                ${aov}
              </span>
            </div>
            <input
              type="range"
              min="30"
              max="800"
              step="10"
              value={aov}
              onChange={(e) => setAov(Number(e.target.value))}
              className="w-full accent-[#415635] cursor-pointer"
            />
          </div>

          {/* Slider 3: Current Return Rate */}
          <div>
            <div className="flex justify-between items-baseline mb-2">
              <label className="text-[13px] font-bold text-[#111C10]">Current Sizing Return Rate</label>
              <span className="font-mono text-[16px] font-bold text-[#415635]">
                {returnRate}%
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="45"
              step="1"
              value={returnRate}
              onChange={(e) => setReturnRate(Number(e.target.value))}
              className="w-full accent-[#415635] cursor-pointer"
            />
          </div>
        </div>

        {/* Results Highlight Card (5 Cols) - Forest Green Contrast */}
        <div className="md:col-span-5 bento-card-forest p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 text-white/80 text-[12px] font-medium mb-1">
              <TrendingDown size={15} className="text-[#B6F49D]" />
              <span>Projected Annual Return Savings</span>
            </div>
            <div className="text-[38px] font-extrabold text-white tracking-tight">
              ${dollarsSavedAnnual.toLocaleString()}
            </div>
            <p className="text-[12px] text-white/70 mt-1">
              Based on -38.4% verified return reduction at $18/return handling cost.
            </p>
          </div>

          <div className="border-t border-white/15 pt-4 space-y-2">
            <div className="flex justify-between text-[12.5px] text-white/80">
              <span>Monthly Recovered Margin:</span>
              <strong className="text-white font-mono">${dollarsSavedMonthly.toLocaleString()}</strong>
            </div>
            <div className="flex justify-between text-[12.5px] text-white/80">
              <span>New Checkout Revenue:</span>
              <strong className="text-[#B6F49D] font-mono">+${conversionRevenueAdd.toLocaleString()}/mo</strong>
            </div>
          </div>

          <a
            href="/auth?mode=signup"
            className="btn-mint-primary w-full text-center text-[13px]"
          >
            Start Free Pilot on Your Store <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
```

---

## 7. Micro-Interactions, Spring Physics & Motion Design

### 7.1 Framer Motion Spring Presets

All micro-interactions use fluid physics-based spring curves rather than linear timing:

```ts
// 1. Bento Card Hover Lift
export const bentoCardSpring = {
  type: "spring",
  stiffness: 350,
  damping: 26,
  mass: 0.8,
};

// 2. Before/After Split Slider Drag Spring
export const splitSliderSpring = {
  type: "spring",
  stiffness: 450,
  damping: 32,
};

// 3. Button Press & Haptic Micro-Pop
export const buttonTapSpring = {
  type: "spring",
  stiffness: 500,
  damping: 20,
};

// 4. Staggered Bento Grid Entrance
export const bentoStaggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export const bentoItemFadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};
```

### 7.2 Micro-Interactions Reference Table

| Interaction | Target Element | Normal State | Hover / Active State |
| :--- | :--- | :--- | :--- |
| **Bento Lift** | `.bento-card-white` | `translate-y-0`, `shadow-[0_2px_12px_-4px_rgba(26,46,22,0.04)]` | `translate-y-[-2px]`, `border-[#CCEBC7]`, `shadow-[0_10px_28px_-6px_rgba(26,46,22,0.08)]` |
| **Forest Pop** | `.bento-card-forest` | `translate-y-0`, `shadow-[0_8px_26px_-8px_rgba(65,86,53,0.38)]` | `translate-y-[-2px]`, `shadow-[0_14px_34px_-8px_rgba(65,86,53,0.48)]` |
| **Mint Button**| `.btn-mint-primary` | `bg-[#B6F49D]`, `scale-100` | `bg-[#A6EA8C]`, `translate-y-[-1px]`, active: `scale-98` |
| **Split Pill** | Slider Divider Handle | `#111C10`, border `#FFFFFF` | Hover: `scale-110`, glow: `0 0 14px rgba(182,244,157,0.5)` |
| **Focus Ring** | All interactive inputs | `border-[#D5E8D1]` | `border-[#B6F49D]`, `ring-3 ring-[#B6F49D]/35` |

---

## 8. Accessibility & Quality Assurance Checklist

### 8.1 WCAG 2.2 AA / AAA Contrast Matrix

| Pair | Foreground | Background | Ratio | Grade |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Text on Canvas** | `#111C10` | `#F4FAF4` | **14.2:1** | AAA (Pass) |
| **Primary Text on White Card** | `#111C10` | `#FFFFFF` | **15.8:1** | AAA (Pass) |
| **Secondary Text on White Card**| `#556852` | `#FFFFFF` | **5.3:1** | AA (Pass) |
| **White Text on Forest Card** | `#FFFFFF` | `#415635` | **8.2:1** | AAA (Pass) |
| **Mint Button Label** | `#142612` | `#B6F49D` | **12.1:1** | AAA (Pass) |
| **Forest Button Label** | `#FFFFFF` | `#415635` | **8.2:1** | AAA (Pass) |
| **Mint Badge Text** | `#274522` | `#EAF8E6` | **9.1:1** | AAA (Pass) |

### 8.2 Keyboard Navigation & Touch Ergonomics
- **Split Slider**: ARIA role `slider`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`. Navigable via `ArrowLeft` / `ArrowRight` (5% step), `Home` (0%), `End` (100%).
- **Focus Rings**: Universal 2px offset with 3px focus ring in mint: `focus-visible:ring-3 focus-visible:ring-[#B6F49D]/40 focus-visible:outline-none`.
- **Mobile Touch Targets**: All interactive buttons, tabs, camera shutter controls, and toggles have a minimum touch footprint of `44px × 44px`.

---

## 9. Migration & Implementation Blueprint for Teammate Agents

The following checklist guides the implementation subagents (`builder_1`, `builder_2`, etc.) on exact source file updates:

### 9.1 `src/styles.css`
- [ ] Add `@theme inline` font declarations (`--font-serif: "Playfair Display", serif`, `--font-mono: "JetBrains Mono", monospace`).
- [ ] Ensure `:root` tokens match the exact mint canvas (`#F4FAF4`), white cards (`#FFFFFF`), forest green (`#415635`), and mint button (`#B6F49D`).
- [ ] Register utility classes: `.mint-grid-bg`, `.bento-card-white`, `.bento-card-forest`, `.bento-card-glass`, `.bento-grid-shell`, `.btn-mint-primary`, `.btn-mint-secondary`, `.btn-forest-primary`, `.pill-mint-badge`, `.pill-forest-badge`, `.input-mint-bento`.

### 9.2 `src/routes/__root.tsx`
- [ ] Add Google Fonts `<link>` tag including `Playfair Display`, `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono`.
- [ ] Verify meta title and tags reflect "Easibie — AI-Powered Virtual Try-On & Spatial AR for Fashion".

### 9.3 `src/components/Navbar.tsx` & `src/components/Footer.tsx`
- [ ] Maintain the frosted glass pill header (`bg-white/95 backdrop-blur-md rounded-full border border-[#E0EFE0]`).
- [ ] Ensure logo uses Charcoal `#111C10` and Vibrant Mint `#B6F49D` vectors.
- [ ] Use `btn-mint-primary` for the "Start Free Pilot" / "Launch Studio" CTA.

### 9.4 `src/routes/index.tsx` (Marketing Landing Page)
- [ ] Enhance Hero Bento showcase with the 3-column architecture (Left: Stacked try-on counters; Center: Fitting analysis with forest bar chart; Right: Forest user card + sizing accuracy).
- [ ] Ensure Interactive Try-On Studio section features the interactive Before/After split slider.
- [ ] Embed the Interactive ROI & Return Reduction Calculator with real-time sliders.
- [ ] Update feature grids to follow `.bento-card-white` with `.pill-mint-badge` tags.

### 9.5 `src/components/InlineTryOnDemo.tsx` & `src/routes/try-ar.tsx`
- [ ] Replace obsolete blue gradients (`#0369A1`, `#38BDF8`) with the Mint & White Bento aesthetic.
- [ ] Replace generic T-shirt / Sofa demo items with luxury fashion apparel (Silk Trench, Tailored Blazer, Linen Shirt).
- [ ] Integrate the Before/After split comparison slider and 4-phase AI progress bar.
- [ ] Add Tension Heatmap toggle and MediaPipe pose tracking telemetry badges.

### 9.6 `src/routes/ar.view.$productId.tsx` (Spatial AR Viewer)
- [ ] Harmonize 3D viewport canvas with mint-tinted dark and light controls.
- [ ] Add 4 studio lighting environment presets (Paris Atelier, High-Noon Runway, SoHo Golden Hour, Cyberpunk Studio).
- [ ] Provide desktop-to-mobile QR handoff card with Apple Quick Look (.usdz) and Google SceneViewer (.glb) triggers.

### 9.7 `src/components/DashboardShell.tsx` & Retailer Dashboard Routes
- [ ] Replace dark Polaris grey background (`#F5F5F5` / `#0A0A0A`) with cohesive Mint & White Bento theme (`#F4FAF4` canvas, `#FFFFFF` cards, `#415635` forest accents).
- [ ] Style Recharts graphs with forest green and mint gradient fills.
- [ ] Update KPI metric cards to follow `.bento-card-white` with subtle pastel borders.

---

*This document serves as the authoritative, definitive design system specification for the Easibie overhaul.*

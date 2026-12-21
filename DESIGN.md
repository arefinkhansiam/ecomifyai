# Easibie — Design System Specification (`DESIGN.md`)

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

## 1. Visual Identity & Purpose
- **Category:** B2B E-Commerce SaaS (AI Virtual Try-On & Product Visualisation)
- **Aesthetic:** Clean editorial SaaS — crisp white surfaces, alternating soft neutral grey bands (`#F6F7F9`), high-contrast near-black typography (`#111111`), restrained cobalt blue accents (`#155EEF` / `#0647D9`), atmospheric sky/cloud backdrops for the hero product frame, pricing band, and final CTA band, and a solid `#050505` black footer.
- **Identity Motif:** Real product interfaces framed inside crisp `1px solid #E8EBF0` white application windows, paired with cobalt-blue atmospheric sky backdrops at key conversion moments (Hero, Pricing, Final CTA).

## 2. Colour Palette (WCAG AA Verified)
| Token | Hex | Usage | Contrast Check |
|---|---|---|---|
| `--bg-white` | `#FFFFFF` | Primary page & card surface | Base |
| `--bg-subtle` | `#F6F7F9` | Alternating section background (Showcase, Benefits) | Base |
| `--cobalt-500` | `#155EEF` | Primary brand accent, active tabs, checkmarks, primary nav CTA | `5.41:1` with `#FFFFFF` |
| `--cobalt-700` | `#0647D9` | Deep cobalt hover / atmospheric sky gradient anchor | `7.21:1` with `#FFFFFF` |
| `--cobalt-50` | `#EEF4FF` | Eyebrow pill surface & subtle icon tint | `5.0:1` with `#155EEF` |
| `--ink-primary` | `#111111` | Headlines, primary dark CTA buttons, key labels | `18.88:1` on `#FFFFFF` |
| `--ink-secondary` | `#595959` | Body copy & descriptions on `#FFFFFF` and `#F6F7F9` | `7.00:1` on `#FFFFFF`, `6.53:1` on `#F6F7F9` |
| `--ink-muted` | `#737373` | Secondary metadata on `#FFFFFF` | `4.74:1` on `#FFFFFF` |
| `--border-neutral` | `#E8EBF0` | Hairline card borders, section dividers, app frames | Structural |
| `--footer-bg` | `#050505` | Solid black footer background | `>18:1` with `#FFFFFF` |

**Prohibited:** Purple neon, arbitrary multi-color gradients, rainbow palettes, glassmorphism stacking, decorative glows.

## 3. Typography
- **Font Family:** `"Inter", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`
- **H1 (Hero):** `clamp(36px, 4.2vw, 54px)`, weight `700`, line-height `1.08`, tracking `-0.03em`, color `#111111`
- **H2 (Section Headings):** `clamp(28px, 3.2vw, 42px)`, weight `700`, line-height `1.14`, tracking `-0.025em`
- **H3 (Card / Row Headings):** `18px–20px`, weight `600`, line-height `1.3`, tracking `-0.015em`
- **Body Copy:** `15px–16px`, weight `400`, line-height `1.6`, color `#595959`
- **UI Labels / Eyebrows:** `12px–13px`, weight `500–600`

## 4. Layout, Grid & Spacing Scale
- **Max Container Width:** `1200px` (`max-w-[1200px] mx-auto px-5 sm:px-8`)
- **Section Vertical Padding:**
  - Desktop: `88px–104px` (`py-20 lg:py-24`)
  - Mobile: `56px–64px` (`py-14`)
- **Grid Structure:**
  - Hero: `grid-cols-1 lg:grid-cols-[1.05fr_1.15fr] gap-10 lg:gap-12 items-center`
  - Six Feature Cards: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
  - Benefit Rows: `grid-cols-1 lg:grid-cols-[0.42fr_0.58fr] gap-6 lg:gap-12 items-center`
  - Pricing: `grid-cols-1 lg:grid-cols-3 gap-6 items-stretch`
  - Editorial Insights: `grid-cols-1 md:grid-cols-3 gap-6`
  - Footer: `grid-cols-1 lg:grid-cols-[1.2fr_2fr] gap-12`

## 5. Borders, Radius & Elevation
- **Application / Showcase Frame:** `rounded-2xl` (`16px`), `border: 1px solid #E8EBF0`, `box-shadow: 0 20px 50px -20px rgba(17, 17, 17, 0.12)`
- **Feature & Benefit Cards:** `rounded-xl` (`12px`), `border: 1px solid #E8EBF0`, `box-shadow: 0 2px 10px -4px rgba(17, 17, 17, 0.05)`
- **Buttons:**
  - Primary Dark CTA: `bg-[#111111] text-white hover:bg-[#262626]`, `rounded-lg` (`8px`), `px-5 py-3 text-[14px] font-medium`, min touch height `44px`
  - Primary Blue CTA (Navbar): `bg-[#155EEF] text-white hover:bg-[#0647D9]`, `rounded-lg` (`8px`), `px-4 py-2.5 text-[14px] font-medium`
  - Secondary Outline CTA: `bg-white text-[#111111] border border-[#E8EBF0] hover:border-[#111111]`, `rounded-lg` (`8px`)
- **Tab Pills (Showcase):** `rounded-lg`, active `#155EEF` text `#FFFFFF`, inactive `#FFFFFF` border `#E8EBF0` text `#111111`

## 6. Responsive Breakpoints
- Mobile: `< 768px` (single-column stack, compact sticky header + drawer menu, zero horizontal overflow)
- Tablet: `768px – 1023px` (2-column grids for feature cards)
- Desktop / Laptop: `1024px – 1440px+` (full 2-column hero, 3-column feature/pricing/editorial grids)

## 7. Motion Principles
- Use Framer Motion with `viewport={{ once: true, amount: 0.15 }}` and subtle `y: 14 -> 0` opacity fade (`duration: 0.45`, ease `[0.22, 1, 0.36, 1]`).
- Respect `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.
- No continuous floating/spinning decorations or scroll-jacking.

## 8. Product & Dashboard Presentation Rules
- Showcase real Easibie workflows (product photo upload, shopper photo compositing, storefront widget/QR, engagement metrics).
- Clearly label illustrative sample metrics in marketing previews as sample/preview data.
- Never claim unsupported real-time 3D/WebXR tracking or fabricated testimonials/statistics.

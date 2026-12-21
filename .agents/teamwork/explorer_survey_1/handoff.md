# Handoff Report: Codebase & Tech Stack Survey (Easibie)

**Author**: Explorer Survey Agent (`explorer_survey_1`)  
**State Folder**: `C:\ecomifyai\.agents\teamwork\explorer_survey_1`  
**Report Target**: `C:\ecomifyai\.agents\teamwork\explorer_survey_1\handoff.md`  
**Detailed Survey**: `C:\ecomifyai\.agents\teamwork\explorer_survey_1\survey_codebase.md`  
**Date**: November 2026  

---

## 1. Observation

### 1.1 Technical Stack & Dependencies (`package.json`)
- **Framework & Routing**: React `^19.2.0`, React DOM `^19.2.0`, `@tanstack/react-start` `^1.167.50`, `@tanstack/react-router` `^1.168.25`, `@tanstack/react-query` `^5.83.0`, `@tanstack/router-plugin` `^1.167.28`.
- **Tooling & Server**: `vite` `^7.3.1`, `@vitejs/plugin-react` `^5.0.4`, `nitro` `3.0.260603-beta`, `@lovable.dev/vite-tanstack-config` `2.27.1`.
- **Styling**: `tailwindcss` `^4.2.1`, `@tailwindcss/vite` `^4.2.1`, `tw-animate-css` `^1.3.4`, `tailwind-merge` `^3.5.0`, `class-variance-authority` `^0.7.1`, `clsx` `^2.1.1`.
- **UI Components & Icons**: `lucide-react` `^0.575.0`, `framer-motion` `^12.40.0`, Radix UI suite (40+ headless components), `sonner` `^2.0.7`, `recharts` `^2.15.4`, `cmdk` `^1.1.1`, `embla-carousel-react` `^8.6.0`, `vaul` `^1.1.2`, `react-colorful` `^5.7.0`.
- **AI & Integrations**: `ai` `^6.0.199`, `@ai-sdk/react` `^3.0.201`, `@supabase/supabase-js` `^2.107.0`, `@lovable.dev/cloud-auth-js` `^1.1.2`, `qrcode` `^1.5.4`, `zod` `^3.24.2`.
- **Available Scripts**:
  - `"dev": "vite dev"`
  - `"build": "vite build"`
  - `"build:dev": "vite build --mode development"`
  - `"preview": "vite preview"`
  - `"lint": "eslint ."`
  - `"format": "prettier --write ."`
  - *No test command or test framework present in `package.json`.*

### 1.2 Routing Structure & Route Inventory (`src/routes/`)
- Root Route: `src/routes/__root.tsx` (includes `appCss`, QueryClientProvider, Toaster, ErrorComponent, and NotFound).
- Public Marketing Routes:
  - `src/routes/index.tsx` (`/`)
  - `src/routes/about.tsx` (`/about`)
  - `src/routes/how-it-works.tsx` (`/how-it-works`)
  - `src/routes/pricing.tsx` (`/pricing`)
  - `src/routes/try-ar.tsx` (`/try-ar`)
  - `src/routes/checkout.tsx` (`/checkout`)
  - `src/routes/auth.tsx` (`/auth`)
- Public Customer Experience / AR Routes:
  - `src/routes/ar.view.$productId.tsx` (`/ar/view/$productId`)
  - `src/routes/ar.$store.$product.tsx` (`/ar/$store/$product`)
  - `src/routes/ar.$token.tsx` (`/ar/$token`)
- Merchant Authenticated Dashboard (`src/routes/_authenticated/`):
  - `route.tsx` (Auth guard checking `getStableAuthSession()`)
  - `dashboard.index.tsx` (`/dashboard`)
  - `dashboard.products.index.tsx` & `dashboard.products.tsx` (`/dashboard/products`)
  - `dashboard.products.$id.customize.tsx` (`/dashboard/products/$id/customize`)
  - `dashboard.upload.tsx` (`/dashboard/upload`)
  - `dashboard.analytics.tsx` (`/dashboard/analytics`)
  - `dashboard.behaviour.tsx` (`/dashboard/behaviour`)
  - `dashboard.shopify.tsx` (`/dashboard/shopify`)
  - `dashboard.embed.tsx` (`/dashboard/embed`)
  - `dashboard.billing.tsx` (`/dashboard/billing`)
  - `dashboard.settings.tsx` (`/dashboard/settings`)
- Public API Routes (`src/routes/api/`):
  - `/api/chat` (`api/chat.ts`)
  - `/api/public/tryon-demo` (`api/public/tryon-demo.ts`)
  - `/api/public/track-ar-session` (`api/public/track-ar-session.ts`)
  - `/api/public/tryon-event` (`api/public/tryon-event.ts`)
  - `/api/public/tryon-feedback` (`api/public/tryon-feedback.ts`)
  - `/api/public/tryon-related` (`api/public/tryon-related.ts`)
  - `/api/public/ar-compose` (`api/public/ar-compose.ts`)
  - `/api/public/shopify.*` (install, callback, webhook)

### 1.3 Verbatim Tool Command Results
- **TypeScript Typecheck Command**:
  `cmd /c "cd /d C:\ecomifyai && node node_modules\typescript\bin\tsc --noEmit"`
  *Output*:
  ```
  src/components/DashboardShell.tsx(127,20): error TS2741: Property 'search' is missing in type '{ children: string; to: "/dashboard/embed"; onClick: () => void; className: string; style: { color: "#E0F2FE"; }; }' but required in type 'MakeRequiredSearchParams<RouterCore<Route<Register, any, "/", "/", string, "__root__", undefined, {}, { queryClient: QueryClient; }, AnyContext, AnyContext, ... 6 more ..., undefined>, "never", false, RouterHistory, Record<...>>, string, "/dashboard/embed">'.
  ```
- **ESLint Command**:
  `cmd /c "cd /d C:\ecomifyai && npm run lint"`
  *Output*: 15,457 problems, almost entirely `prettier/prettier Delete ␍` due to Windows CRLF line endings.
- **Anchor Search Command**:
  `Select-String -Path C:\ecomifyai\src\routes\index.tsx -Pattern 'id="interactive-demo"|id="demo"'`
  *Output*: Empty. Neither `#interactive-demo` nor `#demo` exists in `index.tsx`.
- **CSS Class Search Command**:
  `Select-String -Path C:\ecomifyai\src\styles.css -Pattern "card-soft|card-tile|blob|text-gradient-ocean"`
  *Output*: Empty. None of these legacy classes exist in `src/styles.css`.

---

## 2. Logic Chain

1. **Brand Identity Contamination**:
   - *Observation*: `src/routes/index.tsx` features headlines "Supercharge Your Business with AI-Powered Automation", "Sales Analysis: $480,000", "Daily AI Tasks Automated: 12,500", "Tahsan Khan", and "Authenticate, customize & launch an advanced website on Framer".
   - *Logic*: These elements were cloned from an "Optivize AI" generic B2B template and bear zero relevance to Easibie's business model (virtual apparel try-on, 3D clothing simulation, and spatial AR for e-commerce return reduction).
   - *Conclusion*: The landing page must be completely replaced with an authentic, premier fashion-tech UI showcasing Easibie's virtual try-on engine and spatial AR viewer.

2. **Dead Primary Navigation and Interaction**:
   - *Observation*: In `Navbar.tsx:73`, the primary CTA is `<a href="#interactive-demo">Get Start</a>`. In `index.tsx:89`, the secondary CTA is `<a href="#demo">Book a Demo</a>`. The regex search confirmed neither anchor exists in `index.tsx`.
   - *Logic*: Clicking "Get Start" or "Book a Demo" yields no page scroll and no modal, causing instant friction and failure in user experience.
   - *Conclusion*: Navigation links must point to real, functional sections or routes (e.g. an embedded live try-on playground and direct signup).

3. **Styling Disconnect Across Subpages**:
   - *Observation*: `styles.css` defines `--bg: #F4FAF4`, `--primary: #B6F49D`, `.card-optivize`, `.card-forest`. Subpages (`about.tsx`, `how-it-works.tsx`, `pricing.tsx`) use classes `card-soft`, `card-tile`, `pill`, `blob`, `text-gradient-ocean`. Search verified these classes are absent from `styles.css`.
   - *Logic*: When visitors navigate to `/about`, `/how-it-works`, or `/pricing`, elements fail to render intended card backgrounds, borders, or pills, resulting in a degraded visual experience.
   - *Conclusion*: Global styling tokens and card classes must be unified in `styles.css` so all pages share consistent, polished styling.

4. **Pricing Discrepancies**:
   - *Observation*:
     - `index.tsx` displays: Starter $0, Pro $49, Enterprise $99.
     - `pricing.tsx` displays: Free $0, Pro $18.99, Elite $28.99, Pro+ $39.99.
     - `PricingCards.tsx` & `checkout.tsx` display: Free $0, Starter $10, Growth $39, Pro $49.
     - `dashboard.billing.tsx` uses `PricingCards.tsx` (Free $0, Starter $10, Growth $39, Pro $49).
   - *Logic*: A customer moving from landing page to pricing to checkout sees conflicting plan names, feature sets, and prices.
   - *Conclusion*: All surfaces must standardize on the canonical `PricingCards.tsx` definition (Free $0, Starter $10, Growth $39, Pro $49).

5. **Single TypeScript Error**:
   - *Observation*: `node node_modules/typescript/bin/tsc --noEmit` fails only at `DashboardShell.tsx:127` with TS2741 because `<Link to="/dashboard/embed">` lacks search params.
   - *Logic*: Resolving `dashboard.embed.tsx` search validation or providing `search={{ product: undefined }}` will return the entire project to zero type errors.

---

## 3. Caveats

1. **External AI API Connectivity**: The virtual try-on endpoints (`/api/public/tryon-demo` and `generate3dPreview`) rely on `process.env.LOVABLE_API_KEY` to communicate with `https://ai.gateway.lovable.dev/v1/chat/completions` (Gemini 2.5 Flash). If the key is absent or credits are exhausted, the endpoints gracefully fall back to returning the user's original capture image with an error notice.
2. **Camera Hardware Testing**: MediaPipe pose & face tracking in `LiveAROverlay.tsx` was verified statically through code inspection; testing physical webcam video streams requires a live browser environment with user permissions.
3. **Database State**: Supabase tables (`ar_products`, `ar_sessions`, `tryon_events`, `user_plans`, `profiles`) exist and are accessed via client RPCs and server functions; live database content is dependent on local Supabase instance or remote project connectivity.

---

## 4. Conclusion

The repository at `C:\ecomifyai` has an exceptionally capable and modern technical infrastructure:
- **TanStack Start**, **Vite 7**, and **React 19** provide lightning-fast full-stack performance.
- A complete Shadcn UI suite (40+ Radix UI primitives) and Framer Motion are already integrated.
- The merchant dashboard (`/dashboard/*`) is virtually feature-complete with upload workflows, WYSIWYG button customization, analytics charts, and embed generators.
- The public AR viewer (`/ar/view/$productId`) and AI demo (`InlineTryOnDemo.tsx`) are already implemented.

**The core mission required to fulfill the user's request** is:
1. **Replace the generic Optivize marketing template** on `src/routes/index.tsx` with a world-class, premium fashion-tech UI tailored for **Easibie**.
2. **Feature the live interactive try-on experience prominently** on the landing page so visitors can immediately see the product in action.
3. **Fix the broken navigation anchors and styling gaps** across `/about`, `/how-it-works`, `/pricing`, and `/checkout`.
4. **Synchronize pricing plans** across all surfaces to match `PricingCards.tsx`.
5. **Fix the single TypeScript error** in `DashboardShell.tsx(127)`.

---

## 5. Verification Method

To independently verify all findings in this survey report, execute the following commands in PowerShell from `C:\ecomifyai`:

1. **TypeScript Typecheck**:
   ```powershell
   cmd /c "cd /d C:\ecomifyai && node node_modules\typescript\bin\tsc --noEmit"
   ```
   *Expected result*: Confirms the single TS2741 error in `src/components/DashboardShell.tsx(127,20)`.

2. **Verify Missing CSS Classes**:
   ```powershell
   Select-String -Path C:\ecomifyai\src\styles.css -Pattern "card-soft|card-tile|blob|text-gradient-ocean"
   ```
   *Expected result*: 0 matches, confirming missing classes used by `about.tsx` and `how-it-works.tsx`.

3. **Verify Dead Anchor Links**:
   ```powershell
   Select-String -Path C:\ecomifyai\src\routes\index.tsx -Pattern 'id="interactive-demo"|id="demo"'
   ```
   *Expected result*: 0 matches, confirming dead anchor links in `Navbar.tsx` and `index.tsx`.

4. **Verify Pricing Inconsistencies**:
   Inspect line 560-628 of `src/routes/index.tsx`, line 17-38 of `src/routes/pricing.tsx`, and line 21-100 of `src/components/PricingCards.tsx`.

5. **Build Verification**:
   ```powershell
   cmd /c "cd /d C:\ecomifyai && npm run build"
   ```
   *Expected result*: Successful production bundling of client and server entries.

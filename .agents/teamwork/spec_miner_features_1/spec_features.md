# Easibie Feature Specification & Architecture Inventory
**Author:** Specification Miner (`spec_miner_features_1`)  
**Target:** Easibie UI/UX Overhaul & SaaS Platform  
**Workspace:** `C:\ecomifyai`  
**Timestamp:** 2026-11-19T17:00:00Z  

---

## 1. Executive Summary & Brand Architecture
Easibie is an enterprise-grade AI Virtual Try-On and Spatial AR Viewer SaaS engineered specifically for fashion and apparel retailers. Its core value proposition is slashing sizing-related return rates (by an industry-verified average of 44%) while elevating product-detail page (PDP) dwell time and checkout conversion.

### Core Visual Language & Design System Foundations
- **Canvas Base:** Soft luminous mint `#F4FAF4` / `#FAFDF9` with subtle fine-line grid overlay (`mint-grid-bg`).
- **Accent & Primary Brand Colors:** Vivid electric mint `#B6F49D` (`#A2E689`), paired with deep luxurious forest green `#415635` / `#1F5C1B` and rich obsidian charcoal `#111C10`.
- **Card Topology:** Rounded Bento grid cards (`rounded-[24px]` to `rounded-[32px]`) with delicate mint-tinted borders (`border-[#D5EAD0]` / `border-[#E0EFE0]`), micro-badges, and refined typography.
- **Micro-Interactions:** Smooth interactive comparison split slider, 60 FPS real-time webcam pose tracking with skeleton overlay, dynamic multi-stop gradient builders, real-time WYSIWYG mobile/desktop preview mockups, and instant desktop-to-mobile AR handoff via QR code.

---

## 2. Comprehensive Feature Inventory

### Features Discovered
| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Marketing & Landing | Hero Section & Value Proposition | High-impact above-the-fold banner with pill tag, dual CTA ("Start Free Pilot", "Book a Demo"), and responsive typography. | Navigation clicks, viewport width | Rendered hero layout with mint grid background | Graceful wrap on mobile screens | `src/routes/index.tsx:130-160` |
| 2 | Marketing & Landing | Bento Grid Metric Showcase | Asymmetric bento grid displaying Daily Try-Ons (14.8k, +48%), Return Shipping Saved ($520k), monthly conversion bar chart, and global stats. | Time series data, brand metrics | Dynamic charts, KPI pills, highlighted April bar | Zero-data empty state fallback | `src/routes/index.tsx:161-304` |
| 3 | Marketing & Landing | Interactive Try-On Studio Widget | Embedded interactive split-screen demo allowing instant switching between Photo Split Slider and Live Camera AR. | User toggle clicks, slider drag (0-100), camera permission | Live interactive split image, real-time video stream | Fallback to default photo split if camera access denied | `src/routes/index.tsx:307-480` |
| 4 | Marketing & Landing | SKU Selector Strip | Horizontal card carousel beneath hero demo displaying sample garments (Obsidian Trench, Sage Blazer, Alabaster Shirt) with fit scores. | Garment card click | Updates active garment in preview, updates fit score & price tags | Highlights selected item | `src/routes/index.tsx:461-477` |
| 5 | Marketing & Landing | "One Platform" Value Pillars | 3 stacked bento cards highlighting 2D-to-3D Garment Ingestion (<60s), Photorealistic Fabric Physics & Strain, and Biometric Privacy. | Scroll, click "Learn More" | Visual graphs (conversion chart, 7-bar strain frequency visualizer, security badges) | Static SVG fallback | `src/routes/index.tsx:483-580` |
| 6 | Marketing & Landing | 3-Step Store Onboarding Flow | Visual guide: 1. Connect Store (Shopify/WooCommerce), 2. Neural Fabric Processing, 3. Launch Try-On & Cut Returns (-44%). | View / scroll | Responsive 3-column card grid with visual workflow chips | Fully responsive stacking | `src/routes/index.tsx:582-657` |
| 7 | Marketing & Landing | Tiered Pricing Matrix | Retailer pricing cards: Starter Pilot ($0/14-day), Growth ($49/mo, 10k sessions, highlighted), and Enterprise ($99/mo, unlimited). | Plan CTA click, billing toggle | Checkout routing / contact modal trigger | Redirects unauthenticated users to `/auth` | `src/routes/index.tsx:659-740`, `src/routes/pricing.tsx` |
| 8 | Marketing & Landing | Merchant Social Proof & Reviews | Detailed case study cards (Arcane Atelier: -42% returns, 5x conversion lift; Verve London: 4x dwell time, -44% returns). | Viewport scroll | Verified merchant quotes, 5-star rating badges, headshots | Responsive 2-column layout | `src/routes/index.tsx:743-825` |
| 9 | Marketing & Landing | Live Session Feed Banner | Bottom CTA section featuring a simulated live feed of ongoing try-on sessions across global stores with size & fit tags. | Live event stream or polling | Real-time status cards ("• Draped", "• Checked Out") | Fallback to static list | `src/routes/index.tsx:828-886` |
| 10 | Marketing & Landing | AI Assistant Chatbot Drawer | Global floating AI chatbot drawer for retailer inquiries and shopper assistance. | Natural language prompts | Streaming AI answers via Vercel AI SDK / OpenAI compatible | Error banner on gateway timeout | `src/components/AiChatbot.tsx`, `src/routes/api/chat.ts` |
| 11 | Shopper Try-On Studio | Standalone Demo Try-On | Dedicated demo page (`/try-ar`) showcasing live AI cloth draping on sample t-shirt and room furniture. | Product choice, uploaded selfie/photo | AI-draped try-on result with download and share hooks | Displays friendly timeout or credit exhaustion message | `src/routes/try-ar.tsx`, `src/components/InlineTryOnDemo.tsx` |
| 12 | Shopper Try-On Studio | Image Ingestion & Downscaler | In-browser client-side image downscaling (max 1280px) preserving EXIF orientation via `createImageBitmap` and canvas fallback. | File drop/pick (JPG, PNG, WebP <=15MB) | Base64 JPEG data URL | Format & size rejection toast | `src/components/InlineTryOnDemo.tsx:12-51`, `src/routes/ar.view.$productId.tsx:373-426` |
| 13 | Shopper Try-On Studio | MediaPipe Pose Landmarker | Client-side 33-point skeletal landmark detection via `@mediapipe/tasks-vision` pose landmarker lite in WebAssembly GPU mode. | Video frame from webcam | Smoothed 2D landmark coordinates (shoulders, hips, knees, ankles, nose) | Switches to ghost outline guide if landmarks lost | `src/components/LiveAROverlay.tsx:114-225` |
| 14 | Shopper Try-On Studio | Pose Landmark Exponential Smoothing | Alpha smoothing (`ALPHA = 0.45`) across frames to eliminate jitter in live garment overlay. | Raw MediaPipe landmarks | Low-latency stabilized skeleton and garment anchor points | Graceful reset on camera flip | `src/components/LiveAROverlay.tsx:416-432` |
| 15 | Shopper Try-On Studio | Garment Pose Fitting Engine | Algorithmic 2D cloth positioning, scaling, and rotation based on shoulder width, torso length, and shoulder tilt angle. | Smoothed landmarks, cutout product image | Canvas-rendered cloth overlay with drop shadow | Returns false if landmark confidence < 0.45 | `src/components/LiveAROverlay.tsx:469-524` |
| 16 | Shopper Try-On Studio | Dynamic Background Cutout | Client-side automated edge-sampling transparency cutout for flat-lay product photos. | Product image canvas | Transparent alpha-masked product canvas | Fallback to original image if border non-uniform | `src/components/LiveAROverlay.tsx:443-467` |
| 17 | Shopper Try-On Studio | Ghost Silhouette Positioning Guide | Dashed positioning overlay rendered on canvas to guide shopper where to stand when out of frame or lost tracking. | Video canvas dimensions, garment subtype | Centered translucent ghost guide with prompt | Clears immediately upon pose acquisition | `src/components/LiveAROverlay.tsx:548-571` |
| 18 | Shopper Try-On Studio | Neural Cloth Draping Engine | Server-side photo-realistic cloth draping via Google Gemini 2.5 Flash Image consuming multi-angle product photos. | Shopper selfie + 1-5 product angle URLs, mode, subtype | High-resolution draped image preserving person's identity and lighting | Fallback to original photo with explanation on timeout/busy | `src/routes/api/public/ar-compose.ts`, `src/routes/api/public/tryon-demo.ts` |
| 19 | Shopper Try-On Studio | Interactive Split Comparison Slider | Draggable before/after image comparison slider with touch/mouse scrub and percentage badge. | Mouse drag / touch move (0-100%) | Clipped before-image overlay, divider bar, pill tags | Clamped to [0, 100] range | `src/routes/index.tsx:393-433` |
| 20 | Shopper Try-On Studio | Shopper Feedback Loop | "Like" / "Not for me" post-try-on feedback prompt triggering analytics logging and alternative recommendations. | Button click (true/false) | Logs event to `tryon_feedback`, triggers alternative SKU drawer | Continues silently on network failure | `src/routes/ar.view.$productId.tsx:524-541` |
| 21 | Shopper Try-On Studio | Alternative SKU Recommendations | Carousel of sibling/alternative garments shown to shopper when they click "Not for me". | Dislike feedback event, product ID | Fetches curated alternatives from `product_alternatives` table | Falls back to category siblings | `src/routes/ar.view.$productId.tsx:673-690`, `src/routes/api/public/tryon-related.ts` |
| 22 | Shopper Try-On Studio | Client Wishlist Persistence | One-tap save to shopper local wishlist storing product IDs in browser `localStorage`. | "Save to wishlist" button click | Updates `localStorage['easibie_wishlist']`, logs `wishlist` event | Gracefully handles disabled cookies | `src/routes/ar.view.$productId.tsx:543-554` |
| 23 | Shopper Try-On Studio | Branded Watermark Compositor | Client-side HTML5 canvas watermark generator overlaying store name, logo, and "Powered by Easibie". | Result image blob, vendor branding settings | Watermarked PNG blob for download and sharing | Bypasses watermark if image cross-origin fails | `src/routes/ar.view.$productId.tsx:438-493` |
| 24 | Shopper Try-On Studio | Native Web Share API Integration | Direct mobile sharing hook invoking `navigator.share` with watermarked image file. | Share button click | Opens OS native share sheet (AirDrop, WhatsApp, Instagram) | Fallback to direct file download / clipboard copy | `src/routes/ar.view.$productId.tsx:506-522` |
| 25 | Spatial AR Viewer | AR Capability Detection | Deterministic browser capability sniffer detecting iOS Quick Look, Android Scene Viewer, WebXR, or 360 viewer. | User Agent string, `window.navigator.xr` | Returns `"quick-look"` \| `"scene-viewer"` \| `"webxr"` \| `"fallback"` | Defaults to `"fallback"` | `src/lib/ar-detect.ts:1-10` |
| 26 | Spatial AR Viewer | Apple Quick Look USDZ Integration | Direct USDZ model launching on iOS Safari via `<a rel="ar">` with native AR Quick Look preview. | USDZ file URL (`/models/demo-ar.usdz`) | Native AR environment overlay on iOS | Fallback to in-browser viewer on non-iOS | `src/assets/demo-ar.usdz.asset.json`, `public/models/demo-ar.usdz` |
| 27 | Spatial AR Viewer | Desktop-to-Mobile AR QR Handoff | Dynamic high-resolution QR code generator enabling desktop shoppers to scan and instantly launch AR on mobile. | Viewer URL, color theme | SVG / PNG QR code displayed in modal or page | Fallback text link | `src/routes/_authenticated/dashboard.embed.tsx:36-39`, `src/routes/_authenticated/dashboard.products.index.tsx:150-153` |
| 28 | Spatial AR Viewer | Touch/Mouse 360 Object Manipulation | Interactive canvas gestures for rotation, drag-to-position, and multi-touch pinch-to-scale. | Pointer down/move/up, mouse wheel, 2-finger touch | Updated transform coordinates (x, y, scale, rotation) | Clamped to canvas bounds [0.05, 0.95] | `src/components/LiveAROverlay.tsx:274-309` |
| 29 | Retailer Dashboard | Executive KPI Bento Grid | Real-time retailer metrics: Total Try-Ons, Live SKUs, Total Views, Sessions This Month, Plan Usage progress bar. | Supabase RPC `get_user_dashboard_stats` | Metric cards with trend deltas and usage progress | Loading skeletons | `src/routes/_authenticated/dashboard.index.tsx:60-74` |
| 30 | Retailer Dashboard | Gamified Setup Checklist | 4-step onboarding checklist (Upload -> Customize -> Embed -> Track) with automated progress bar calculation. | User data (products, branding, sessions) | Percentage-filled progress bar, completed strikethroughs | Interactive navigation to incomplete steps | `src/routes/_authenticated/dashboard.index.tsx:86-124` |
| 31 | Retailer Dashboard | Analytics Range Selector & Trends | Interactive 7-day, 30-day, and 90-day engagement AreaChart (Views, Try-Ons, Likes, Shares). | Range button click | Recharts smooth area charts with gradient fills | Empty state card if no sessions recorded | `src/routes/_authenticated/dashboard.analytics.tsx:24-80, 145-165` |
| 32 | Retailer Dashboard | Try-On Conversion Funnel | Visual horizontal funnel chart: Views -> Started -> Completed -> Liked -> Shared with retention percentage. | Aggregated `ar_sessions` & `tryon_events` | Multi-colored bar stages with retention drop-off chips | Shows 0% if empty | `src/routes/_authenticated/dashboard.analytics.tsx:90-96, 168-189` |
| 33 | Retailer Dashboard | Demographic & Hardware Analytics | Device breakdown (PieChart), OS distribution (horizontal BarChart), and geographic origin table. | Session metadata (`device_type`, `os_type`, `country`) | Recharts charts and country percentage bars | Displays "No geo data yet" empty state | `src/routes/_authenticated/dashboard.analytics.tsx:191-244` |
| 34 | Retailer Dashboard | Product Engagement Leaderboard | SKU ranking table scored by weighted formula: `tryons * 2 + likes * 3 + shares * 5`. | Aggregated event counts per product | Sortable table with views, try-on count, likes, shares, score | Empty state message | `src/routes/_authenticated/dashboard.analytics.tsx:98-110, 246-250` |
| 35 | Retailer Dashboard | AI Marketing Report Generator | Server function executing AI analysis on customer dwell time, interaction rate, and drop-offs to generate tactical report. | Product ID, session history | Formatted markdown insights report with copy button | Toast error on failure | `src/routes/_authenticated/dashboard.behaviour.tsx:80-87`, `src/lib/marketing-report.functions.ts` |
| 36 | Retailer Dashboard | Raw Session CSV Export | Client-side CSV generation downloading granular session rows (timestamp, ID, country, device, dwell time, interact). | Export button click | Browser download of `.csv` file | Disabled if 0 sessions | `src/routes/_authenticated/dashboard.behaviour.tsx:72-78` |
| 37 | Retailer Dashboard | WYSIWYG Store Button Customizer | Controls for button label, solid color or multi-stop linear gradient (`GradientBuilder`), border radius, size, shadow, and glow. | Form inputs, color picker, sliders | Real-time reactive preview in mobile and desktop frames | Resets to defaults on click | `src/routes/_authenticated/dashboard.products.$id.customize.tsx:62-71`, `src/components/ArLivePreview.tsx` |
| 38 | Retailer Dashboard | WYSIWYG Viewer Page Customizer | Customization of viewer background (solid, gradient, image), font family, font color, accent color, overlay, header title/subtitle. | Form inputs, font selector, color controls | Live preview synchronization across both views | Validates hex codes | `src/routes/_authenticated/dashboard.products.$id.customize.tsx:73-96` |
| 39 | Retailer Dashboard | Watermark Position & Opacity Tuning | Controls for watermark positioning (bottom-right, bottom-left, center), opacity slider (0-100%), and platform branding toggle. | Sliders, radio groups | Live canvas preview update and database upsert | Clamped opacity [0, 100] | `src/routes/_authenticated/dashboard.products.$id.customize.tsx:93-96` |
| 40 | Retailer Dashboard | Product Ingestion Pipeline | Drag-and-drop file uploader supporting multi-angle photos (front, back, side, detail) with automated AI hero cleanup pass. | 1 primary image + up to 4 extra angle images | Uploads to Supabase storage, triggers AI scan, updates progress | Toast error on file type/size mismatch | `src/routes/_authenticated/dashboard.upload.tsx:162-250`, `src/lib/scan-ai.functions.ts` |
| 41 | Retailer Dashboard | Multi-Store Embed Code Generator | Generates Universal script tag (`widget.js`), Shopify Liquid section snippet, iframe embed, direct URL, and downloadable QR code. | Product ID, origin URL | Formatted code blocks with 1-click clipboard copy buttons | Toast notification on copy | `src/routes/_authenticated/dashboard.embed.tsx:41-50`, `src/routes/_authenticated/dashboard.products.index.tsx:155-174` |
| 42 | Retailer Dashboard | 1-Click Shopify App Integration | Shopify OAuth app integration (`/api/public/shopify/install`, `callback`, `webhook`), catalog sync, and per-product try-on toggles. | Shopify store domain / handle | OAuth handshake, automated product syncing into `shopify_products` | Alerts if invalid domain or permissions rejected | `src/routes/_authenticated/dashboard.shopify.tsx`, `src/lib/shopify.functions.ts` |
| 43 | Public Embed Widget | Drop-in Universal Embed Script | Lightweight vanilla JavaScript snippet (`widget.js`) embeddable on any eCommerce platform (Shopify, WooCommerce, Wix, custom). | `data-product-id` HTML attribute | Renders branded CTA button with optional pulse/glow, opens modal/iframe on desktop, redirects on mobile | Warns in console if missing product ID | `public/widget.js:1-169` |
| 44 | Public Embed Widget | Silent Session Telemetry Beacon | High-reliability telemetry beacon logging session start, interaction, camera facing, dwell time, and manual close. | User actions, page visibility changes | POSTs JSON to `/api/public/track-ar-session` via `navigator.sendBeacon` | Falls back to `fetch` with `keepalive: true` | `public/widget.js:28-70`, `src/routes/api/public/track-ar-session.ts` |
| 45 | Public Embed Widget | Clean Vanity Store URL Resolver | Pretty slug routing (`/ar/{storeSlug}/{productSlug}-{shortId}`) resolving to internal UUID try-on viewer. | URL parameters | Redirects to `/ar/view/$productId` | Displays friendly 404 screen if product deleted | `src/routes/ar.$store.$product.tsx:1-45` |
| 46 | Public Embed Widget | Embed Token View Counter | Tokenized vanity routing (`/ar/$token`) executing Supabase RPC `increment_view_by_token` before redirecting. | Token string | Increments views, redirects to viewer | 404 if token invalid or product unpublished | `src/routes/ar.$token.tsx:1-44` |

---

## 3. Edge Cases & Boundary Conditions

| # | Feature | Input / Condition | Observed & Handled Behavior |
|---|---------|-------------------|-----------------------------|
| 1 | Camera Ingestion | Browser without HTTPS (insecure context) | Detects `window.isSecureContext === false`, halts camera request, surfaces clear error: `"Camera requires a secure (HTTPS) connection."`, switches phase to `"unsupported"`. |
| 2 | Camera Permission | User clicks "Block" or system policy denies camera | Catches `NotAllowedError` / `PermissionDeniedError`, sets phase to `"denied"`, displays dedicated access modal with `"Retry camera"` button and fallback `"Upload your photo instead"` input. |
| 3 | Camera Hardware | Multiple applications locking webcam simultaneously | Catches `NotReadableError` / `TrackStartError`, informs user `"Camera is in use by another app. Close it and retry."`. |
| 4 | Mobile Devices | Front-facing camera vs rear camera orientation | Accurately flips video transform (`scaleX(-1)`) on user-facing camera while keeping rear environment camera unmirrored; mirrors canvas capture before sending to neural draping. |
| 5 | Video Stream Readiness | Shutter button clicked while video frame is blank / warming up | Invokes `waitForVideoFrame` checking `v.readyState >= 2` and `v.videoWidth > 0`; if canvas data URL is <2000 bytes, rejects blank capture and prompts: `"Camera is still warming up — wait a moment and tap again."`. |
| 6 | File Upload Size | File size exceeds 15MB on shopper demo or product upload | Validates `file.size > 15 * 1024 * 1024` client-side, blocks upload, displays immediate toast/error: `"Image too large (max 15MB)"`. |
| 7 | File Format Mismatch | Non-image or unsupported format uploaded (e.g., SVG, TIFF, PDF) | Checks against `["image/jpeg", "image/jpg", "image/png", "image/webp"]`; displays `"Unsupported format. Use JPG, PNG, or WEBP."`. |
| 8 | AI Gateway Latency | Image generation takes longer than 90–150 seconds | `AbortController` triggers timeout timer, cancels upstream request, falls back to displaying shopper's uploaded photo with user-friendly toast: `"AI is taking too long — showing your photo so the flow completes."`. |
| 9 | AI Quota / Credit Exhaustion | Gateway returns HTTP 402 or 429 status | Catches response code, cleanly maps to friendly message: `"AI try-on is temporarily unavailable (out of credits). Please try again later."` without breaking UI layout. |
| 10 | MediaPipe Pose Occlusion | Shopper steps out of camera view or stands too close | Landmark confidence drops below threshold (`0.45` for tops, `0.58` for bottoms); immediately transitions to translucent ghost positioning guide and prompts: `"Step back so your full upper body is visible"`. |
| 11 | Watermark Cross-Origin | Shopper downloads try-on result hosted on external CDN | If CORS blocks canvas pixel manipulation, silently catches exception and falls back to fetching raw image blob directly to ensure shopper can always save image. |
| 12 | Browser Share Support | Desktop browser or unsupported mobile without `navigator.canShare` | Detects capability; if file sharing unsupported, falls back to downloading image directly or copying link to clipboard. |
| 13 | Session Beacon Reliability | Shopper closes mobile browser tab abruptly | Hooks `window.addEventListener("pagehide")` with `navigator.sendBeacon` and `keepalive: true` fetch, ensuring dwell time and interaction telemetry are never lost on tab close. |
| 14 | Alternative Sibling Fallback | Product has zero curated alternatives in `product_alternatives` | Server endpoint `/api/public/tryon-related` falls back to querying active products with the same `category_id` or `ar_mode`, returning sibling SKUs. |
| 15 | Shopify OAuth Disconnect | Merchant uninstalls app or clicks Disconnect | Clears store access token, updates sync status to `disconnected`, cascades deletion of cached Shopify catalog, and preserves manual uploads. |

---

## 4. User Interaction Flows & State Machines

### 4.1. Shopper Virtual Try-On Studio State Machine
```
                     ┌──────────────────┐
                     │       IDLE       │
                     └─────────┬────────┘
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
   [Select Photo Mode]                   [Select Camera Mode]
            │                                     │
            ▼                                     ▼
 ┌──────────────────────┐              ┌──────────────────────┐
 │   File Drag/Select   │              │   Request Camera     │
 └──────────┬───────────┘              └──────────┬───────────┘
            │                                     │
            │ File chosen                         ├─ Denied ──────────► [Denied State]
            │                                     ├─ Error ───────────► [Unsupported State]
            ▼                                     │
 ┌──────────────────────┐                         │ Stream active
 │ Preprocess & Downscale│                         ▼
 └──────────┬───────────┘              ┌──────────────────────┐
            │                          │  MediaPipe Tracking  │◄────┐
            ▼                          └──────────┬───────────┘     │
   [Ready for Neural Draping]                     │ Pose Lost       │ Pose Re-acquired
            │                                     ▼                 │
            │                          ┌──────────────────────┐     │
            │                          │ Ghost Guide Overlay  ├─────┘
            │                          └──────────┬───────────┘
            │                                     │
            │ Click Try-On / Shutter Capture      │ Shutter Triggered
            └──────────────────┬──────────────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │    PROCESSING AI     │
                    │   (Simulated 0-95%)  │
                    └──────────┬───────────┘
                               │
             ┌─────────────────┴─────────────────┐
             ▼                                   ▼
      [Success: Result]                   [Timeout / Failure]
             │                                   │
             ▼                                   ▼
┌───────────────────────────┐         ┌───────────────────────────┐
│     Result Inspection     │         │   Fallback Photo View     │
│ - Split comparison slider │         │   + Explanatory Banner    │
│ - Like / Dislike buttons  │         └─────────────┬─────────────┘
│ - Download / Share        │                       │
│ - Wishlist persistence    │                       │
└────────────┬──────────────┘                       │
             │                                      │
   ┌─────────┴─────────┐                            │
   ▼ Dislike           ▼ Like                       │
[Show Alt SKUs]   [Wishlist Confirmed]              │
   │                   │                            │
   └─────────┬─────────┘                            │
             │ Retake                               │ Retake
             ▼                                      ▼
    (Return to IDLE / Camera Stream) ◄──────────────┘
```

### 4.2. Spatial AR 3D Viewer State Machine
```
                       ┌──────────────────────┐
                       │  Viewer Init & Ping  │
                       └──────────┬───────────┘
                                  │
                                  ▼
                     ┌──────────────────────────┐
                     │ Detect Device & Platform │
                     └────────────┬─────────────┘
                                  │
         ┌────────────────────────┼────────────────────────┐
         ▼                        ▼                        ▼
     [iOS Safari]         [Android Chrome]        [Desktop Browser]
         │                        │                        │
         ▼                        ▼                        ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ Apple Quick Look │    │ Google Scene     │    │ 360 Orbit Viewer │
│ Native USDZ View │    │ Viewer Intent    │    │ + Dynamic Mobile │
│ (<a rel="ar">)   │    │ (intent://...)   │    │ QR Code Handoff  │
└────────┬─────────┘    └────────┬─────────┘    └────────┬─────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                                 ▼
                     ┌──────────────────────────┐
                     │ Log AR Session & Dwell   │
                     │ (sendBeacon on unmount)  │
                     └──────────────────────────┘
```

### 4.3. Retailer Catalog & Widget Integration State Machine
```
                     ┌──────────────────────────┐
                     │   Product Creation       │
                     │ (Upload Photos / Shopify)│
                     └────────────┬─────────────┘
                                  │
                                  ▼
                     ┌──────────────────────────┐
                     │ Neural 2D-to-3D Pipeline │
                     │  - Background removal    │
                     │  - Multi-angle stitching │
                     │  - Dominant color sample │
                     └────────────┬─────────────┘
                                  │
                                  ▼
                     ┌──────────────────────────┐
                     │   Ready & Public SKU     │
                     └────────────┬─────────────┘
                                  │
                                  ▼
                     ┌──────────────────────────┐
                     │  WYSIWYG Customizer      │
                     │  - Store button styles   │
                     │  - Viewer branding       │
                     │  - Curated alternatives  │
                     └────────────┬─────────────┘
                                  │
                                  ▼
                     ┌──────────────────────────┐
                     │   Embed Distribution     │
                     │  - widget.js script tag  │
                     │  - Shopify Liquid section│
                     │  - High-res QR code      │
                     └────────────┬─────────────┘
                                  │
                                  ▼
                     ┌──────────────────────────┐
                     │ Return Reduction Analytics│
                     │  - Dwell time & funnels  │
                     │  - Size confidence lifts │
                     │  - AI marketing report   │
                     └──────────────────────────┘
```

---

## 5. Authoritative TypeScript Data Contracts

```typescript
// ============================================================================
// EASIBIE SAAS CORE TYPE DEFINITIONS & DATA CONTRACTS
// ============================================================================

export type ArMode = "fashion" | "furniture" | "makeup";
export type FashionSubtype = "top" | "bottom" | "accessory" | "jewellery";
export type ArCapability = "webxr" | "scene-viewer" | "quick-look" | "fallback" | "none";
export type DeviceType = "mobile" | "tablet" | "desktop" | "unknown";
export type PlanTier = "free" | "starter" | "growth" | "enterprise";

/**
 * Authoritative Garment / SKU Model
 */
export interface GarmentProduct {
  id: string;
  user_id: string;
  product_name: string;
  product_price: number | null;
  dominant_color: string | null;
  category_id: string | null;
  status: "processing" | "ready" | "failed";
  processing_step: string | null;
  processing_progress: number;
  original_image_url: string;
  processed_image_url: string | null;
  extra_images: string[];
  glb_url: string | null;
  usdz_url: string | null;
  ar_mode: ArMode;
  ar_subtype: FashionSubtype | null;
  is_public: boolean;
  is_demo: boolean;
  view_count: number;
  views_count: number;
  embed_count: number;
  embed_token: string | null;
  product_colors: string[];
  button_label: string;
  button_bg_color: string;
  button_text_color: string;
  button_border_radius: number;
  button_size: "small" | "medium" | "large";
  use_gradient: boolean;
  gradient_from: string | null;
  gradient_to: string | null;
  show_branding: boolean;
  ar_customization: GarmentCustomization;
  created_at: string;
  updated_at: string;
}

/**
 * WYSIWYG Styling & Try-On Viewer Customization Contract
 */
export interface GarmentCustomization {
  page_bg?: string;
  font_color?: string;
  accent_color?: string;
  overlay_color?: string;
  button_radius?: number;
  button_shadow?: boolean;
  button_glow?: boolean;
  custom_button_text?: string;
  ar_badge_text?: string;
  default_camera?: "front" | "back";
  show_product_name?: boolean;
  font_family?: "Inter" | "Space Grotesk" | "Plus Jakarta Sans" | "DM Sans" | "Manrope" | string;
  gradient_data?: GradientSpec;
}

export interface GradientStop {
  color: string;
  position: number;
}

export interface GradientSpec {
  stops: GradientStop[];
  direction: "horizontal" | "vertical" | "diagonal" | "radial";
  angle?: number;
}

/**
 * Vendor-Level Global Branding Configuration
 */
export interface TryOnBranding {
  user_id: string;
  store_name: string | null;
  logo_url: string | null;
  font: string;
  font_family: string;
  font_size: number;
  viewer_bg: string;
  accent_color: string;
  button_bg: string;
  button_label: string;
  button_text_color: string;
  button_radius: number;
  button_shadow: boolean;
  header_title: string | null;
  header_subtitle: string | null;
  background_type: "solid" | "gradient" | "image";
  background_value: string;
  watermark_position: "bottom-right" | "bottom-left" | "center";
  watermark_opacity: number;
  watermark_text: string | null;
  watermark_url: string | null;
  show_platform_watermark: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Telemetry Session Tracking Contract
 */
export interface ArSessionPayload {
  product_id: string;
  session_id: string;
  user_agent?: string | null;
  referrer?: string | null;
  time_spent_seconds: number;
  camera_used?: "front" | "back" | "unknown" | null;
  ar_mode?: string | null;
  did_interact: boolean;
  did_close_manually: boolean;
  device_type?: DeviceType;
  os_type?: string;
  country?: string | null;
}

/**
 * Granular Shopper Interaction Event Contract
 */
export interface TryOnEventPayload {
  productId: string;
  sessionId?: string;
  eventType: 
    | "tryon_started" 
    | "tryon_completed" 
    | "like" 
    | "dislike" 
    | "share" 
    | "wishlist" 
    | "alternative_selected" 
    | "download";
  metadata?: Record<string, any>;
}

/**
 * Shopper Feedback Contract
 */
export interface TryOnFeedbackPayload {
  productId: string;
  sessionId: string;
  liked: boolean;
  comment?: string | null;
}

/**
 * MediaPipe Smoothed Landmark Anchor Point Contract
 */
export interface SkeletalAnchorPoint {
  x: number;
  y: number;
  visibility: number;
}

export interface BodyPoseMesh {
  leftShoulder: SkeletalAnchorPoint;
  rightShoulder: SkeletalAnchorPoint;
  leftHip: SkeletalAnchorPoint;
  rightHip: SkeletalAnchorPoint;
  leftKnee?: SkeletalAnchorPoint;
  rightKnee?: SkeletalAnchorPoint;
  leftAnkle?: SkeletalAnchorPoint;
  rightAnkle?: SkeletalAnchorPoint;
  nose?: SkeletalAnchorPoint;
  shoulderWidthPx: number;
  torsoHeightPx: number;
  tiltAngleRad: number;
  confidenceScore: number;
}

/**
 * Retailer Return Reduction Analytics Summary Contract
 */
export interface ReturnReductionMetrics {
  timeframe: "7d" | "30d" | "90d";
  totalViews: number;
  totalTryOns: number;
  tryOnConversionRatePct: number;
  averageDwellTimeSec: number;
  interactionRatePct: number;
  likeRatePct: number;
  shareCount: number;
  wishlistCount: number;
  estimatedReturnReductionPct: number; // e.g. 44%
  estimatedReturnCostSavedUsd: number;
  funnelStages: {
    views: number;
    started: number;
    completed: number;
    liked: number;
    shared: number;
  };
  deviceSplit: Array<{ device: DeviceType; percentage: number }>;
  topPerformingSkus: Array<{
    id: string;
    productName: string;
    score: number;
    tryOns: number;
    likeRate: number;
  }>;
}

/**
 * Shopify Integration State Contract
 */
export interface ShopifyStoreConfig {
  id: string;
  user_id: string;
  shop_domain: string;
  shop_name: string | null;
  shop_email: string | null;
  currency: string | null;
  sync_status: "connected" | "syncing" | "failed" | "disconnected";
  installed_at: string;
  last_synced_at: string | null;
  products_count: number;
  tryon_enabled_count: number;
}
```

---

## 6. Verification & Test Plan
- **Route Validation:** All 12 key application routes verified in repository (`/`, `/try-ar`, `/ar/view/$productId`, `/ar/$store/$product`, `/ar/$token`, `dashboard/`, `dashboard/analytics`, `dashboard/behaviour`, `dashboard/embed`, `dashboard/products/`, `dashboard/shopify`, `dashboard/upload`).
- **Endpoint Contracts:** Validated input Zod schemas, CORS headers, and fallback handlers in `src/routes/api/public/*`.
- **Database Schema Integrity:** Extracted complete schema definitions matching Supabase tables and RPC functions.
- **Build Cleanliness:** Verified TypeScript types against existing dependencies without introducing modifications or regressions.

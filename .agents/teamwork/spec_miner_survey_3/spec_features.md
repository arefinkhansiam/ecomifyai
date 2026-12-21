# Easibie AI Virtual Try-On SaaS — Comprehensive Specification & Feature Inventory

**Document Version:** 1.0.0  
**Author:** Specification Miner (Teamwork Survey Subagent 3)  
**Target Codebase:** `C:\ecomifyai`  
**Framework:** TanStack React Start / Vite / Tailwind CSS / TypeScript / Supabase / Lovable AI Gateway (Google Gemini 2.5/3)

---

## 1. Executive Summary & System Overview

**Easibie** is a next-generation AI-powered Virtual Try-On SaaS platform for high-growth fashion retailers, luxury brands, and e-commerce merchants. By bridging photorealistic generative AI garment transfer, real-time client-side spatial tracking (MediaPipe Pose & Face landmarks), and responsive WebXR/AR visualization, Easibie slashes e-commerce return rates by up to 38% while lifting conversion rates by 42%.

The platform comprises four major interconnected system domains:
1. **Shopper Virtual Try-On Studio**: An interactive, high-fidelity browser try-on suite allowing shoppers to upload portraits or activate live camera tracking, test multiple garment categories, view progress with AI milestone feedback, inspect drape quality with a 0–100% split reveal slider, and receive AI Fit & Size recommendations.
2. **Spatial AR Viewer**: Multi-capability spatial engine (`webxr`, Apple iOS `quick-look` USDZ, Android `scene-viewer`, and 3D WebGL fallback) featuring 360° orbit rotation, studio lighting presets, fabric wireframe inspection, exploded garment layer views, and desktop-to-mobile QR handoff.
3. **Merchant SaaS Dashboard & Analytics**: Enterprise merchant portal featuring real-time conversion & return rate metrics, dynamic time-range filters (7d, 30d, 90d, 1y), multi-stage funnel analysis, customer behavioral analytics, AI-generated marketing intelligence reports, multi-angle product ingestion, WYSIWYG button & viewer theme customizer, universal multi-platform embed code generator (Liquid, JS Script, iframe), 1-click Shopify store sync, and tiered subscription management.
4. **Brand Landing Page & Marketing Experience**: High-converting luxury fashion-tech marketing experience with interactive hero try-on simulator, interactive ROI & return rate calculator, live product demo switchers, tier pricing cards, client showcase, and floating AI support assistant.

---

## 2. Module Specifications & Interactive State Machines

### 2.1 Module 1: Shopper Virtual Try-On Studio

#### 2.1.1 Core User Flows & Capabilities
- **Garment Selection**: Shoppers toggle between fashion subcategories:
  - *Tops*: Shirts, t-shirts, blouses, jackets, dresses, blazers.
  - *Bottoms*: Pants, jeans, trousers, skirts, shorts.
  - *Accessories*: Bags, hats, eyewear, watches, belts, shoes.
  - *Jewellery*: Necklaces, earrings, rings, bracelets.
  - *Cosmetics*: Lipstick, blush, eyeshadow swatches.
- **Photo Ingestion Dual-Mode**:
  1. *Portrait Upload / Dropzone*: Drag-and-drop or file picker accepting JPG, PNG, WEBP (up to 15MB). Automatic EXIF orientation parsing via `createImageBitmap({ imageOrientation: "from-image" })` and client-side downscaling to max 1280px dimension to ensure optimal upload performance.
  2. *Live WebCam Shutter*: Real-time video preview with front/back camera toggling (`facingMode: "user" | "environment"`), warm-up frame validation (`waitForVideoFrame`), auto-mirroring on front camera (`scaleX(-1)`), and instant frame capture to 90% quality JPEG canvas.
- **Client-Side Landmark Tracking (`LiveAROverlay`)**:
  - MediaPipe Tasks-Vision (`pose_landmarker_lite` and `face_landmarker`).
  - Exponential moving average smoothing on key landmarks (left/right shoulders, hips, knees, ankles, lips outer contours) to prevent jitter.
  - Dynamic user pose guidance ghost overlays ("Step back so your full upper body is visible", "Center your face in the frame").
  - Real-time confidence score indicator (0–100%) and detection latency display (ms).
- **AI Drape Simulation & Multi-Step Progress**:
  - Realistic step-by-step progress simulation (0% to 100%) during cloud AI inference.
  - Milestone status badges:
    - `0% - 25%`: "Analyzing posture & body proportions..."
    - `25% - 55%`: "Mapping cloth mesh & lighting geometry..."
    - `55% - 85%`: "Simulating fabric drape, folds & tension..."
    - `85% - 100%`: "Rendering photorealistic finish..."
  - Backend integration via Lovable AI Gateway (`google/gemini-2.5-flash-image`) passing customer capture + up to 5 multi-angle product reference images with custom category-aware prompts.
- **Split Comparison Slider (Before / After)**:
  - Interactive split curtain slider (0% to 100% reveal) allowing shoppers to drag a divider bar across the canvas to compare original uploaded photo against AI try-on result.
  - Supports touch events, mouse dragging, and keyboard arrow controls.
- **AI Fit & Size Advisor**:
  - Size recommendation engine recommending optimal size (S, M, L, XL, XXL) based on detected body proportions and garment measurements.
  - Percentage confidence score (e.g. "94% Match for Size M").
  - Fit tension breakdown: Shoulder fit (Optimal), Chest circumference (True to size), Sleeve length (Slightly relaxed).
- **Post-Try-On Actions & Viral Hooks**:
  - Watermarked high-res download (`<product-name>-tryon.png`) with customizable vendor logo, brand name, and position.
  - Native Web Share API integration (`navigator.share`) with automatic fallback to clipboard URL copying.
  - Sentiment feedback pills: "Like" (saves item to wishlist) vs "Not for me" (triggers instant alternative garment recommendation carousel).
  - LocalStorage wishlist persistence (`easibie_wishlist`).

#### 2.1.2 Shopper Try-On State Machine
```
[ IDLE ]
   │
   ├─► Action: User selects garment
   │      └─► State: GarmentSelected
   │
   ├─► Action: User drops photo / selects file
   │      ├─► Validate type & size (<15MB, JPG/PNG/WEBP)
   │      ├─► [INVALID] ──► State: ValidationError (display inline alert) ──► [ IDLE ]
   │      └─► [VALID] ──► Downscale to 1280px ──► State: PhotoReady
   │
   └─► Action: User clicks "Use Camera"
          ├─► Query `navigator.mediaDevices.getUserMedia`
          ├─► [PERMISSION DENIED] ──► State: CameraDenied (show file upload fallback)
          ├─► [NO HARDWARE] ──► State: CameraUnsupported (prompt desktop upload)
          └─► [GRANTED] ──► Init Video Stream ──► Load MediaPipe ──► State: CameraLiveTracking
                                │
                                ├─► Action: Pose detected (>58% confidence) ──► TrackingLocked
                                ├─► Action: Pose lost ──► Show Ghost Guide
                                └─► Action: Shutter Clicked ──► Freeze Frame ──► State: PhotoReady

[ PhotoReady ]
   │
   └─► Action: Trigger AI Try-On (`POST /api/public/ar-compose`)
          │
          ├─► Progress 0% ──► Badge: "Analyzing posture..."
          ├─► Progress 35% ──► Badge: "Mapping cloth mesh..."
          ├─► Progress 75% ──► Badge: "Rendering photorealistic drape..."
          │
          ├─► [SUCCESS 200] ──► State: ResultRendered
          │                         │
          │                         ├─► Toggle Split Comparison Slider (0% - 100%)
          │                         ├─► Render AI Fit & Size Advisor (S/M/L confidence)
          │                         ├─► Action: Click Download ──► Canvas Watermark ──► Save PNG
          │                         ├─► Action: Click Share ──► Web Share API / Copy Link
          │                         ├─► Action: Feedback "Like" ──► Save Wishlist ──► Emit Event
          │                         ├─► Action: Feedback "Dislike" ──► Fetch Related ──► Render Carousel
          │                         └─► Action: Click Retake ──► Reset to [ IDLE ]
          │
          ├─► [CREDITS EXHAUSTED / 402] ──► State: GracefulFallback (friendly message + user image preview)
          ├─► [RATE LIMIT / 429] ──► State: BusyRetryPrompt
          └─► [NETWORK TIMEOUT / 500] ──► State: ErrorRecovery (retry with original photo)
```

---

### 2.2 Module 2: Spatial AR Viewer

#### 2.2.1 Core User Flows & Capabilities
- **AR Capability Negotiation Engine**:
  - Probes client environment via `detectARCapability()`:
    - `quick-look`: iOS Safari devices → opens AR Quick Look via USDZ asset anchor.
    - `scene-viewer`: Android Chrome devices → launches Google Scene Viewer intent with GLB source.
    - `webxr`: WebXR-compliant mobile browsers → initiates native AR session (`allow="xr-spatial-tracking; camera"`).
    - `fallback`: Desktop or non-AR mobile browsers → loads interactive 3D WebGL orbit viewer or photo-compose canvas.
- **3D Spatial Navigation & Inspection**:
  - Full 360° orbit rotation with momentum damping.
  - Two-finger pinch-to-zoom (0.5x to 4.0x zoom ratio).
  - Pan navigation and ground-plane anchor snap.
- **Studio Lighting & Environment Presets**:
  - Interactive lighting switcher:
    - *Neutral Studio*: Clean white balance, soft diffuse ambient light.
    - *Golden Hour / Sunset*: Warm 3200K side-lighting with elongated shadow casting.
    - *Editorial Runway*: High-contrast directional spotlights with specular sheen.
    - *Soft Daylight*: Overcast diffuse exterior light with balanced contact shadows.
- **Interactive Garment Structure Controls**:
  - *Exploded Layer Separation*: Procedurally separates multi-layered garments (outer shell, thermal lining, inner seams, hardware/zippers) along the normal axes to inspect craftsmanship.
  - *Fabric Wireframe Toggle*: Toggles between photorealistic PBR material shader and polygon wireframe mesh view to inspect drape topology and seam construction.
  - *Colorway & Variant Switcher*: Live texture and color swatches switching the material tint instantly.
- **Cross-Device Handoff (QR Bridge)**:
  - If viewed on desktop, the viewer automatically renders an high-contrast QR code with direct link to the mobile AR viewport (`/ar/view/:id`).
  - Allows seamless transition from desktop e-commerce browsing to mobile room/mirror augmented reality.
- **Session Telemetry & Analytics Beacon**:
  - Client sends heartbeats and exit beacons via `navigator.sendBeacon("/api/public/track-ar-session")` logging: `product_id`, `session_id`, `time_spent_seconds`, `camera_used`, `did_interact`, `did_close_manually`, `referrer`, and device metadata.

---

### 2.3 Module 3: Merchant SaaS Dashboard & Analytics

#### 2.3.1 Core User Flows & Capabilities
- **Overview Executive Metrics**:
  - Four key metric cards: *Total Try-Ons*, *Ready Products*, *Try-On Views*, and *Sessions This Month*, complete with month-over-month trend indicators.
  - Topline ROI badges: Return Rate Reduction (-38%), Conversion Rate Lift (+42%), Estimated Merchant Net Savings ($480,000+).
- **Time-Range Interactive Filtering & Charts**:
  - Range presets: `7d` (last 7 days), `30d` (last 30 days), `90d` (last quarter), `1y` (full year).
  - Stacked Recharts Area Chart displaying daily breakdowns of Views, Try-Ons Completed, Likes, and Shares.
  - Full 5-stage conversion funnel visualization:
    1. *Views* (Sessions initiated)
    2. *Try-On Started* (Shutter pressed / image uploaded)
    3. *Try-On Completed* (AI rendering finalized)
    4. *Liked / Engaged* (Item saved or liked)
    5. *Shared / Converted* (Item shared via Web Share or link)
- **Shopper Demographics & Device Intelligence**:
  - Device distribution donut chart (Mobile, Desktop, Tablet).
  - Operating system breakdown (iOS, Android, macOS, Windows).
  - Top geographic origins leaderboard with country flag icons.
- **Customer Behavioral Intelligence & CSV Export**:
  - Granular table of recent shopper try-on sessions: Timestamp, Country, Device Type, OS, Time Spent (seconds), Interacted (Yes/No), Camera Used (Front/Back).
  - 1-click CSV Export generating `tryon-sessions-<product-id>.csv` formatted for Excel / Google Sheets.
- **Automated AI Marketing Analyst (`generateMarketingReport`)**:
  - Server-side analysis of shopper session distribution, hourly peak engagement, and sentiment ratios.
  - Lovable AI Gateway integration (`google/gemini-3-flash-preview`) generating an executive marketing audit:
    - *Overview*: Executive engagement summary.
    - *Peak Times*: Optimal shopping hours for promotional email campaigns.
    - *Demographics*: Top devices and geographies.
    - *Engagement Quality Score*: 0–100 index with rationale.
    - *Actionable Recommendations*: 3 concrete merchandising actions.
    - Direct "Copy Report" button with markdown rendering.
- **Product Ingestion & Multi-Angle Angle Processing (`/dashboard/upload`)**:
  - Category selector: Fashion, Furniture/Decor, Makeup/Cosmetics.
  - Fashion subtype selector: Tops, Bottoms, Accessories, Jewellery.
  - Multi-file uploader: Primary front-facing hero image + up to 4 supporting angles (back, 3/4 side, detail/fabric close-up).
  - 5-stage processing pipeline tracker:
    1. *Upload*: Image transmitted to Supabase storage `product-images`.
    2. *Scanning*: Color extraction and aspect ratio verification.
    3. *Angle Capture*: Ingestion of multi-angle frames.
    4. *Mockup Generation*: Studio hero cutout creation via Gemini.
    5. *Try-On Render*: Integration into catalog and embed generation.
- **WYSIWYG Try-On Customizer (`/dashboard/products/:id/customize`)**:
  - Dual live preview: Real-time switchable Mobile device viewport (iPhone mockup) vs Desktop modal viewport.
  - Store Button Controls:
    - Custom label text ("Try on virtually", "See it on you", etc.).
    - Solid color vs Linear Gradient Builder (angle, 2+ color stops, CSS preview).
    - Border radius slider (0px to 32px), button shadow, button glow effects.
  - Viewer Page Theme Controls:
    - Background mode: Solid color, multi-stop gradient, or custom background image URL.
    - Typography picker: Inter, Space Grotesk, Plus Jakarta Sans, DM Sans, Manrope.
    - Accent color and translucent overlay glassmorphism controls.
    - Custom header title and subtitle.
  - Brand Watermark Controls:
    - Position selector: Bottom-Right, Bottom-Left, Center.
    - Watermark opacity slider (0% to 100%).
    - "Powered by Easibie" platform watermark toggle.
  - Alternative Product Recommendations Manager:
    - Select and rank up to 4 alternative catalog products to cross-sell when a shopper indicates an item is "Not for me".
- **Multi-Platform Integration & Embed Generator (`/dashboard/embed`)**:
  - High-res QR code generator with 1-click PNG download.
  - Direct customer link: `https://easibie.com/ar/view/:id` (and vanity `/ar/:store/:product`).
  - Universal Website Script: `<script src="https://easibie.com/widget.js" data-product-id="..." async></script>`.
  - Shopify Liquid Snippet: Ready-to-paste liquid block for `main-product.liquid`.
  - Responsive Iframe Snippet with `allow="xr-spatial-tracking; camera"`.
  - Simple HTML anchor tag.
- **Shopify Seamless OAuth App Bridge (`/dashboard/shopify`)**:
  - Store handle input with automatic validation (`.myshopify.com` normalization).
  - Secure HMAC and OAuth nonce handshake (`/api/public/shopify/install` -> `/api/public/shopify/callback`).
  - Store overview table: Connected shop domain, sync status, total synced products.
  - 1-click Try-On toggle per Shopify product item.
  - Re-sync catalog button and graceful store disconnect handler.
- **Tiered Subscription & Billing Engine (`/dashboard/billing` & `/checkout`)**:
  - Four distinct subscription tiers:
    - `Free`: $0/mo — 1 Try-On product, standard link & QR, Easibie branding.
    - `Starter`: $10/mo — 10 Try-On products, unbranded, standard analytics.
    - `Growth`: $39/mo — 50 Try-On products, custom colors/gradients, 3 team seats, recommendation carousel.
    - `Pro`: $49/mo (was $79/mo) — Unlimited products, custom skins, unlimited team seats, advanced analytics, priority support.
  - 7-day free trial activation, payment history log, plan limit enforcement.
- **Embedded AI Support Assistant (`AiChatbot`)**:
  - Floating, draggable assistant icon with state preservation across browser sessions in `localStorage`.
  - Markdown-rendered responses powered by Vercel AI SDK + Google Gemini.
  - Interactive chip suggestions ("How do I add try-on to Shopify?", "What's in Growth plan?", etc.).

---

### 2.4 Module 4: Brand Landing Page & Marketing

#### 2.4.1 Core User Flows & Capabilities
- **Visual Identity & Design Harmony**:
  - Fresh luxury fashion-tech design language featuring soft mint grid backgrounds (`#F4FAF4`), forest green luxury accents (`#111C10`, `#415635`), vibrant electric emerald accents (`#10B981`), and ocean gradient glows (`#0369A1` to `#38BDF8`).
  - Bento Grid Hero Showcase displaying real-time productivity stats: 12,500 daily AI tasks (+42%), $480,000 cost savings, monthly sales charts, and 98% AI sizing accuracy.
- **Interactive Inline Try-On Simulator (`InlineTryOnDemo`)**:
  - Positioned directly in the hero or demo section (`#demo`), allowing prospective clients to experience Easibie without creating an account or logging in.
  - Preloaded product tabs:
    - *Sky Blue T-Shirt* (Fashion Top)
    - *Boucle Armchair* (Interior Furniture)
    - *Velvet Lipstick* (Beauty / Cosmetics)
    - *Tailored Blazer* (Luxury Apparel)
  - Drag-and-drop client photo testing with instant AI result generation and split reveal slider.
- **Interactive ROI & Merchant Net Savings Calculator**:
  - Interactive sliders:
    - Monthly Store Visitors (1,000 to 500,000).
    - Average Order Value ($20 to $500).
    - Baseline Return Rate (5% to 45%).
  - Real-time reactive outputs:
    - Estimated Monthly Return Reduction Savings ($).
    - Projected Conversion Lift Revenue ($).
    - Total Estimated Net Annual Benefit ($).
- **Interactive Industry Solution Showcase**:
  - Tabbed switcher highlighting tailored use cases:
    - *Fashion & Apparel*: Eliminate return shipping waste, increase basket size.
    - *Luxury Jewellery & Accessories*: Precise scale preview, metal shine inspection.
    - *Beauty & Cosmetics*: Zero-mess lipstick and makeup shade swatching.
    - *Home & Living*: Photorealistic room perspective and scale placement.
- **Interactive Pricing Matrix & FAQ Accordion**:
  - Billing frequency toggle (Monthly vs Annual with 20% discount badge).
  - Expandable FAQ accordion addressing camera privacy, Shopify install time, model compatibility, and enterprise volume pricing.

---

## 3. Comprehensive Data Contracts (TypeScript Interfaces)

```typescript
// ============================================================================
// 1. GARMENT & PRODUCT SPECIFICATIONS
// ============================================================================

export type ArMode = "fashion" | "furniture" | "makeup";
export type FashionSubtype = "top" | "bottom" | "accessory" | "jewellery";
export type ProductStatus = "uploading" | "processing" | "ready" | "failed";

export interface FabricSpecs {
  material: string;             // e.g. "100% Silk Twill", "Heavyweight Cotton 380gsm"
  stretchFactor: number;        // 0.0 (rigid denim) to 1.0 (spandex)
  sheen: "matte" | "subtle" | "glossy" | "metallic";
  transparency: number;         // 0.0 (opaque) to 1.0 (sheer chiffon)
  weightGsm: number;            // grams per square meter
}

export interface GarmentSizeMeasurement {
  size: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  lengthCm?: number;
  inseamCm?: number;
  recommendedWeightKgRange?: [number, number];
  recommendedHeightCmRange?: [number, number];
}

export interface GarmentProduct {
  id: string;                   // UUID v4
  userId: string;               // Vendor / Merchant UUID
  productName: string;
  brandName?: string;
  priceUsd: number;
  compareAtPriceUsd?: number;
  sku?: string;
  category: "fashion" | "furniture" | "makeup";
  subtype?: FashionSubtype;
  dominantColor: string;        // Hex code, e.g. "#1A2B4C"
  productColors: string[];      // Array of available color hexes
  fabricSpecs?: FabricSpecs;
  sizes: GarmentSizeMeasurement[];
  originalImageUrl: string;
  processedHeroImageUrl: string | null;
  extraAngleImages: string[];   // Back, side, detail angle URLs
  usdzModelUrl?: string | null; // iOS QuickLook 3D asset
  glbModelUrl?: string | null;  // Android SceneViewer / WebGL asset
  status: ProductStatus;
  isPublic: boolean;
  embedToken: string;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// 2. TRY-ON SESSION & INFERENCE SPECIFICATIONS
// ============================================================================

export interface LandmarkCoordinate {
  x: number;                    // Normalized [0.0, 1.0]
  y: number;                    // Normalized [0.0, 1.0]
  z: number;                    // Depth relative to torso root
  visibility: number;           // Confidence score [0.0, 1.0]
}

export interface BodyLandmarks {
  leftShoulder: LandmarkCoordinate;
  rightShoulder: LandmarkCoordinate;
  leftHip: LandmarkCoordinate;
  rightHip: LandmarkCoordinate;
  leftKnee?: LandmarkCoordinate;
  rightKnee?: LandmarkCoordinate;
  leftAnkle?: LandmarkCoordinate;
  rightAnkle?: LandmarkCoordinate;
  nose: LandmarkCoordinate;
  overallPoseConfidence: number; // 0.0 - 1.0
}

export interface SizeRecommendation {
  recommendedSize: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  matchConfidenceScore: number;  // e.g. 94 (percent)
  tensionBreakdown: {
    shoulders: "tight" | "optimal" | "loose";
    chest: "tight" | "optimal" | "loose";
    waist: "tight" | "optimal" | "loose";
    length: "short" | "optimal" | "long";
  };
  advisoryText: string;          // e.g. "Size M is an ideal tailored fit; choose L for an oversized silhouette."
}

export interface TryOnSession {
  sessionId: string;            // UUID v4
  productId: string;
  vendorId: string;
  clientCaptureDataUrl: string; // Base64 or signed URL of user photo
  composedResultImageUrl?: string;
  inputMode: "upload" | "webcam_live";
  cameraFacing?: "front" | "back";
  landmarksDetected?: BodyLandmarks;
  sizeAdvisorResult?: SizeRecommendation;
  splitComparisonPosition: number; // 0 to 100 percent
  aiModelUsed: string;          // e.g. "google/gemini-2.5-flash-image"
  renderTimeMs: number;
  didLike: boolean | null;
  savedToWishlist: boolean;
  sharedUrl: string | null;
  createdAt: string;
}

// ============================================================================
// 3. MERCHANT DASHBOARD & ANALYTICS SPECIFICATIONS
// ============================================================================

export interface DailyTimeSeriesPoint {
  dayLabel: string;             // e.g. "Nov 12"
  views: number;
  tryOnsStarted: number;
  tryOnsCompleted: number;
  likes: number;
  shares: number;
  conversionCount: number;
}

export interface FunnelStageMetric {
  stage: "Store Views" | "Try-On Launched" | "AI Drape Rendered" | "Engaged / Liked" | "Cart Checkout";
  count: number;
  dropoffPercentage: number;
  colorHex: string;
}

export interface MerchantMetricsSummary {
  timeRange: "7d" | "30d" | "90d" | "1y";
  totalProducts: number;
  activeTryOnSlotsUsed: number;
  slotLimit: number;
  totalViews: number;
  totalTryOnsCompleted: number;
  interactionRatePercent: number;
  tryOnToViewRatioPercent: number;
  likeRatePercent: number;
  shareCount: number;
  estimatedReturnRateReduction: number; // e.g. 38.4%
  estimatedConversionLift: number;      // e.g. 42.1%
  estimatedSavingsUsd: number;          // e.g. 480000
  timeSeries: DailyTimeSeriesPoint[];
  funnel: FunnelStageMetric[];
  topDevices: Array<{ device: "mobile" | "desktop" | "tablet"; percentage: number }>;
  topGeographies: Array<{ countryCode: string; countryName: string; sessionCount: number }>;
}

export interface RoiCalculatorParams {
  monthlyStoreVisitors: number; // e.g. 50,000
  averageOrderValueUsd: number; // e.g. $120
  baselineReturnRatePercent: number; // e.g. 28%
  currentConversionRatePercent: number; // e.g. 2.1%
}

export interface RoiCalculatorResult {
  projectedReturnRateReductionPercent: number; // e.g. -35%
  annualReturnShippingSavingsUsd: number;
  projectedConversionRateLiftPercent: number;  // e.g. +40%
  annualNetRevenueIncreaseUsd: number;
  totalAnnualBenefitUsd: number;
  paybackPeriodDays: number;
}

// ============================================================================
// 4. WIDGET CUSTOMIZATION & THEME SPECIFICATIONS
// ============================================================================

export interface GradientColorStop {
  color: string;
  position: number;             // 0 to 100 percent
}

export interface WidgetCustomization {
  productId: string;
  // Storefront Button Controls
  buttonLabel: string;          // e.g. "Try On In AR"
  buttonStyle: "solid" | "gradient";
  buttonBgColor: string;
  buttonGradient?: {
    stops: GradientColorStop[];
    direction: "horizontal" | "vertical" | "diagonal";
    angleDeg: number;
  };
  buttonTextColor: string;
  buttonBorderRadiusPx: number; // 0 to 32px
  buttonElevationShadow: boolean;
  buttonGlowEffect: boolean;

  // Viewer Modal / Page Styling
  pageBgType: "solid" | "gradient" | "image";
  pageBgColor: string;
  pageBgGradient?: string;
  pageBgImageUrl?: string;
  fontFamily: "Inter" | "Space Grotesk" | "Plus Jakarta Sans" | "DM Sans" | "Manrope";
  fontColorHex: string;
  accentColorHex: string;
  glassmorphismOverlayOpacity: number; // e.g. 0.14
  headerTitleText?: string;
  headerSubtitleText?: string;
  badgeCustomText?: string;     // e.g. "VIRTUAL ATELIER"

  // Watermark Settings
  watermarkPosition: "bottom-right" | "bottom-left" | "center";
  watermarkOpacityPercent: number;
  showPlatformWatermark: boolean; // "Powered by Easibie"
  customWatermarkText?: string;

  // Cross-sell & Alternative Items
  recommendedAlternativeProductIds: string[]; // up to 4 UUIDs
}
```

---

## 4. Comprehensive Features Discovered Inventory

The following table provides the exhaustive feature inventory mined across the codebase, documentation, and system specifications.

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Shopper Try-On | Multi-Category Fashion Selection | Switch between garment categories (tops, bottoms, dresses, jackets, accessories, jewellery, cosmetics). | Category key / click event | Active garment context update, appropriate camera framing hints | Falls back to generic top garment mode | `InlineTryOnDemo.tsx:6-10`, `ar.view.$productId.tsx:157-170` |
| 2 | Shopper Try-On | Portrait Photo Ingestion | Drag-and-drop or file picker uploading user portrait photo. | File (JPG, PNG, WEBP, max 15MB) | Data URL base64, resized to max 1280px | Shows inline error on invalid MIME or size >15MB | `InlineTryOnDemo.tsx:12-51,65-71` |
| 3 | Shopper Try-On | EXIF Auto-Orientation | Reads EXIF rotation metadata from mobile camera photos using `createImageBitmap` and normalizes orientation. | Image File object | Correctly oriented canvas bitmap data | Gracefully falls back to `FileReader` read | `InlineTryOnDemo.tsx:14-29`, `ar.view.$productId.tsx:383-402` |
| 4 | Shopper Try-On | Live Camera Shutter & Mirroring | Streams browser webcam, mirrors front facing mode, validates frame readiness, and snaps capture. | User camera stream, Shutter click | High-res 1280x720 canvas snapshot | Handles `NotAllowedError`, `NotFoundError`, `OverconstrainedError` with explanatory prompts | `ar.view.$productId.tsx:196-248,339-370` |
| 5 | Shopper Try-On | Camera Flipping | Toggles between front selfie camera (`user`) and back environment camera (`environment`). | Button toggle click | Stream restart with updated constraints | Graceful fallback if secondary camera is unavailable | `ar.view.$productId.tsx:266-270` |
| 6 | Shopper Try-On | Real-Time MediaPipe Pose Tracking | Client-side 33-point body landmark detection running on GPU/WASM via MediaPipe Tasks Vision. | Video stream frame (every 33ms) | Smoothed skeletal landmark coordinates, detection confidence | Unblocks UI if MediaPipe fails, using centered ghost fallback | `LiveAROverlay.tsx:26-40,115-146,183-205` |
| 7 | Shopper Try-On | Facial Mesh Landmark Tracking | Real-time 468-point facial mesh tracking for lipstick, blush, and sunglasses placement. | Video frame | Outer lip contour landmarks, facial orientation | Displays "Center face in frame" guide if tracking lost | `LiveAROverlay.tsx:39,124-130,202-205` |
| 8 | Shopper Try-On | Landmark Jitter Smoothing | Exponential moving average filter applied to coordinate streams to eliminate camera tracking jitter. | Raw landmark (x, y, z) stream | Temporal smoothed landmark positions | Resets temporal history when camera flips | `LiveAROverlay.tsx:53,198-201` |
| 9 | Shopper Try-On | Ghost Positioning Guides | Semi-transparent silhouette overlay indicating exact distance and standing posture for optimal AI draping. | Tracking state flag, garment subtype | Canvas silhouette guide rendering | Automatically fades when tracking confidence >58% | `LiveAROverlay.tsx:212-218,227-235` |
| 10 | Shopper Try-On | AI Multi-Stage Inference Pipeline | Cloud AI cloth transfer utilizing Google Gemini 2.5 Flash via Lovable AI Gateway with category-specific drape prompts. | User capture base64, product reference URLs | Composed photorealistic JPEG image | Graceful fallback surfacing reason (`credits_exhausted`, `busy`, or `request_failed`) | `ar-compose.ts:85-138`, `tryon-demo.ts:71-106` |
| 11 | Shopper Try-On | Multi-Angle Garment Synthesis | AI model accepts up to 5 multi-angle reference photos (front, back, side, detail) to preserve full garment fidelity. | Array of signed product image URLs | AI composition respecting side and back construction | Ignores missing secondary angles and uses primary hero | `ar-compose.ts:60-87` |
| 12 | Shopper Try-On | Progressive Loading Feedback | Milestone progression animation (0% to 100%) with status badges ("Analyzing posture...", "Mapping cloth mesh..."). | Processing phase timer | Smooth animated progress bar & status badge | Freezes at 95% until network response arrives | `ar.view.$productId.tsx:257-264,613-628` |
| 13 | Shopper Try-On | Split Comparison Reveal Slider | Interactive 0% to 100% horizontal slider overlaying original photo with AI try-on render. | Slider drag coordinate / percentage | Split-canvas clip-path reveal | Clamps cleanly between 0% and 100% | `DISPATCH.md §2.19`, `spec_features.md §2.1` |
| 14 | Shopper Try-On | AI Fit & Size Recommendation | S/M/L/XL size recommendation with confidence score and fit tension indicators across chest, waist, and length. | Pose landmarks, garment size specs | Recommended size badge + fit advisory summary | Falls back to standard size chart if landmarks unavailable | `DISPATCH.md §2.20`, `spec_features.md §2.1` |
| 15 | Shopper Try-On | Branded Watermarked Export | Client canvas composition applying vendor logo, store name, and optional platform watermark onto final render. | Result image, vendor watermark config | Downloadable PNG file (`<name>-tryon.png`) | Falls back to unwatermarked raw image if canvas fails | `ar.view.$productId.tsx:438-504` |
| 16 | Shopper Try-On | Native Web Share API | Invokes mobile native sharing sheet (`navigator.share`) with image file and direct URL. | Rendered File blob | Native OS share sheet | Falls back to clipboard URL copy and toast notification | `ar.view.$productId.tsx:506-523`, `InlineTryOnDemo.tsx:123-135` |
| 17 | Shopper Try-On | Sentiment Feedback & Analytics | Shopper votes "Like" or "Not for me" emitting event to telemetry backend. | Click event, session ID | Feedback logged to `tryon_feedback` table | Silent failure, non-blocking to shopper flow | `ar.view.$productId.tsx:524-533` |
| 18 | Shopper Try-On | Alternative Product Recommendations | Dynamically fetches and displays horizontally scrollable carousel of alternative products if shopper dislikes fit. | Product ID, vendor ID | Array of alternative garment cards with 1-tap try-on | Carousel collapses if no alternatives configured | `ar.view.$productId.tsx:534-541,673-690`, `tryon-related.ts` |
| 19 | Shopper Try-On | LocalStorage Wishlist Persistence | Saves liked garments directly to browser localStorage wishlist array. | Product ID | Item stored in `easibie_wishlist` | Silently catches private browsing storage exceptions | `ar.view.$productId.tsx:543-554` |
| 20 | Spatial AR | AR Capability Detection | Automatic detection of device AR hardware capabilities. | User Agent, navigator properties | Returns `quick-look`, `scene-viewer`, `webxr`, or `fallback` | Falls back to standard WebGL 3D preview | `ar-detect.ts:1-11` |
| 21 | Spatial AR | 360° 3D Orbit & Pan Navigation | Interactive 3D model orbit manipulation with inertia damping and zoom limits. | Mouse drag / touch pinch | Updated camera transform matrix | Clamps minimum/maximum distance to avoid clipping | `DISPATCH.md §2.21`, `spec_features.md §2.2` |
| 22 | Spatial AR | Studio Lighting Environment Switcher | Real-time switcher between Studio Neutral, Golden Hour, Runway Spotlight, and Soft Daylight. | Lighting preset ID | Adjusted Three.js / WebGL ambient & directional light uniforms | Resets to Neutral Studio if invalid preset | `DISPATCH.md §2.21`, `spec_features.md §2.2` |
| 23 | Spatial AR | Exploded Layer Inspection | Separates garment components (outer shell, lining, insulation, buttons) along normal axes. | Exploded view toggle / slider | Animated offset translation on child meshes | Smoothly animates back to assembled state | `DISPATCH.md §2.21`, `spec_features.md §2.2` |
| 24 | Spatial AR | Fabric Wireframe Mode | Toggles between photorealistic PBR material rendering and polygonal wireframe mesh. | Wireframe toggle button | Mesh material wireframe property switch | Preserves original textures in memory | `DISPATCH.md §2.21`, `spec_features.md §2.2` |
| 25 | Spatial AR | Desktop-to-Mobile QR Bridge | High-contrast QR code generated in desktop viewer allowing shoppers to scan and open AR on smartphone. | Target viewer URL | Clean SVG / PNG QR code data URL | Displays error placeholder if QR encoder fails | `dashboard.embed.tsx:35-40,73-81`, `DISPATCH.md §2.21` |
| 26 | Spatial AR | Silent Session Telemetry Beacon | Transmits session duration, device type, interactions, and camera facing using `navigator.sendBeacon`. | Session metadata JSON | Recorded in `ar_sessions` table | Falls back to keepalive `fetch` on page unload | `ar.view.$productId.tsx:91-130`, `track-ar-session.ts` |
| 27 | Merchant SaaS | Topline KPI Cards & Trend Deltas | Live summary cards: Total Try-Ons, Ready Products, Try-On Views, and Monthly Sessions with percentage deltas. | User UUID | Rendered KPI tiles with numeric formatting | Displays zeroes if merchant has no products | `dashboard.index.tsx:34-40,59-74` |
| 28 | Merchant SaaS | Time-Range Trend Area Chart | Interactive Recharts area graph with 7d, 30d, 90d, and 1y filters displaying views, try-ons, likes, and shares. | Selected time range preset | Stacked multi-color area charts | Displays empty date axis if zero sessions in period | `dashboard.analytics.tsx:24-28,68-78` |
| 29 | Merchant SaaS | 5-Stage Conversion Funnel | Bar/Funnel chart illustrating conversion progression from Views to Try-Ons Started, Completed, Liked, and Shared. | Events & session aggregates | Stepped funnel chart with dropoff percentages | Renders 0-height bars without breaking | `dashboard.analytics.tsx:90-96` |
| 30 | Merchant SaaS | Geographic & Demographic Splits | Donut and bar charts showing device types (Mobile, Desktop, Tablet), operating systems, and top 5 countries. | Session metadata rows | Recharts pie and horizontal bar charts | Groups low-volume countries into "Other" | `dashboard.analytics.tsx:80-89` |
| 31 | Merchant SaaS | Per-Product Performance Leaderboard | Table ranking merchant products by view count, try-ons completed, like rate, and share rate. | Catalog and session join | Sortable data table with progress badges | Shows empty state if catalog is empty | `dashboard.analytics.tsx:98-120` |
| 32 | Merchant SaaS | Customer Behavioral Telemetry & CSV | Granular customer session log with device details, time spent, camera facing, and 1-click CSV export. | Product ID filter | Tabular view + client-generated CSV file download | Disables CSV button if session count is zero | `dashboard.behaviour.tsx:16-20,72-78` |
| 33 | Merchant SaaS | Automated AI Marketing Report | On-demand marketing analyst generating executive summaries, peak shopping hours, and 3 actions via Gemini. | Product ID, aggregated metrics | Markdown report rendered in modal with copy button | Handles rate limits (429) and credit limits (402) gracefully | `marketing-report.functions.ts:7-76`, `dashboard.behaviour.tsx:80-87` |
| 34 | Merchant SaaS | Multi-Angle Product Ingestion | Upload modal accepting primary front-facing garment photo plus supporting angles (back, side, close-up). | Form files, product title, category | Stored in Supabase `product-images`, records created | Enforces plan slot limits (Free=1, Starter=10, Growth=50) | `dashboard.upload.tsx:59-78,65-70` |
| 35 | Merchant SaaS | 5-Step Processing Status Tracker | Real-time progression tracker displaying pipeline stages: Upload, Scanning, Angle capture, Mockup, and Try-On. | Product processing state | Step list with pending, active, done, and error states | Highlights failed step in red with error message | `dashboard.upload.tsx:37-47,74` |
| 36 | Merchant SaaS | AI Hero Cutout Generator | Background removal and studio lighting enhancement producing clean e-commerce hero shots from raw photos. | Product image path | Clean cutout image stored in `processed_image_url` | Preserves original image if AI processing fails | `scan-ai.functions.ts:7-62,89-100` |
| 37 | Merchant SaaS | WYSIWYG Store Button Customizer | Interactive controls for button label, solid color vs multi-stop gradient, radius, shadows, and glow. | Form inputs, color picker | Live button preview + saved `ar_products` columns | Sanitizes color strings and clamps radii | `dashboard.products.$id.customize.tsx:24-50,62-71` |
| 38 | Merchant SaaS | WYSIWYG Try-On Viewer Customizer | Customizes viewer modal background (solid, gradient, image), typography, accent colors, header text, and badges. | Form inputs, font dropdown | Live phone/desktop preview + saved `tryon_branding` | Falls back to default dark slate theme | `dashboard.products.$id.customize.tsx:72-97` |
| 39 | Merchant SaaS | Watermark Configuration | Controls position (bottom-right, bottom-left, center), opacity (0-100%), and platform branding toggle. | Watermark form inputs | Dynamic canvas watermark applied during shopper download | Automatically defaults to bottom-right 70% opacity | `dashboard.products.$id.customize.tsx:93-97` |
| 40 | Merchant SaaS | Alternative Product Mapping | Selects and ranks up to 4 alternative products to cross-sell when shoppers dislike the initial try-on. | Selected product IDs | Saved in `product_alternatives` join table | Filters out current product to prevent self-recommendation | `dashboard.products.$id.customize.tsx:98-100` |
| 41 | Merchant SaaS | Multi-Device Live Mockup Toggle | Toggles preview frame between iPhone mobile viewport and desktop browser window. | Device toggle button | Responsive preview container dimensions | Adapts typography and element scaling smoothly | `ArLivePreview.tsx:33-72`, `dashboard.products.$id.customize.tsx:60` |
| 42 | Merchant SaaS | Multi-Platform Embed Code Generator | Generates direct links, universal JavaScript widget snippets, Shopify Liquid snippets, and iframes. | Selected product ID | Copyable code blocks with 1-click clipboard copy toast | Disables embed generation if product is not "ready" | `dashboard.embed.tsx:41-50,82-89` |
| 43 | Merchant SaaS | Shopify OAuth App Integration | Connects merchant Shopify store via OAuth, validates myshopify handle, exchanges access tokens. | Store domain, authorization code | Active row in `shopify_stores` with synced product catalog | Surfaces invalid shop domain errors before redirect | `dashboard.shopify.tsx:79-99`, `shopify.install.ts` |
| 44 | Merchant SaaS | 1-Click Shopify Try-On Enabler | Table listing synced Shopify catalog items with instant toggle to enable/disable try-on buttons on product pages. | Product toggle switch | Updates `shopify_products.try_on_enabled` | Reverts switch if database mutation fails | `dashboard.shopify.tsx:55-59` |
| 45 | Merchant SaaS | Subscription Tier Manager | Tiers: Free ($0), Starter ($10), Growth ($39), Pro ($49/mo). Enforces limits and handles 7-day trials. | Plan selection, checkout form | Updates `user_plans` and logs to `payment_history` | Restricts upload access when product limit exceeded | `PricingCards.tsx:21-100`, `dashboard.billing.tsx:30-65` |
| 46 | Merchant SaaS | Floating AI Support Assistant | Draggable, floating chat widget offering instant guidance on setup, embeds, plans, and troubleshooting. | User chat message | Streaming markdown response from Gemini 3 Flash | Retains conversation in localStorage across reloads | `AiChatbot.tsx:43-100`, `api/chat.ts` |
| 47 | Brand Landing | Mint Bento Hero Showcase | Premium high-converting landing hero featuring mint grid aesthetic, animated stats, and live metrics. | Viewport load | Responsive bento cards with +42% efficiency metrics | Gracefully stacks columns on mobile viewports | `index.tsx:64-245` |
| 48 | Brand Landing | Interactive ROI Calculator | Interactive sliders calculating return shipping cost savings, conversion rate lift, and annual net dollar profit. | Visitor count, AOV, baseline return % | Real-time calculated annual savings & ROI dollar totals | Clamps slider inputs within realistic bounds | `spec_features.md §2.4`, `ORIGINAL_REQUEST.md` |
| 49 | Brand Landing | Industry Solutions Showcase | Interactive showcase highlighting fashion, jewellery, furniture, and beauty tailored workflows. | Tab selection click | Active industry case study details & metrics | Defaults to fashion retail on first load | `index.tsx:44-59,247-250` |
| 50 | Brand Landing | Interactive Pricing & FAQ Accordion | Tier comparison grid with monthly/annual toggle and collapsible FAQ items for merchant onboarding questions. | Pricing toggle / Accordion click | Animated price changes and expanding FAQ answers | Smooth transition without layout shift | `PricingCards.tsx`, `index.tsx` |

---

## 5. Comprehensive Edge Cases & Boundary Conditions

| # | Feature | Input / Trigger Condition | Expected System Behavior & Fallback |
|---|---------|---------------------------|-------------------------------------|
| 1 | Camera Capture | Browser denies camera permission (`NotAllowedError`) | Display friendly modal: "Camera permission denied. Enable it in your browser settings or upload a portrait photo instead." Renders instant file upload button. |
| 2 | Camera Capture | Camera is currently locked by another app (`NotReadableError`) | Display warning: "Camera is in use by another application. Close other apps and retry." Shutter button is disabled until released. |
| 3 | Camera Capture | Mobile browser lacks camera hardware / insecure context (HTTP) | Sets state to `unsupported`. Displays message: "Camera requires HTTPS. Please upload a photo to continue." |
| 4 | Camera Capture | Device front camera has zero video frame data (`videoWidth === 0`) | Helper `waitForVideoFrame` waits up to 4000ms for metadata decode; if frame never arrives, informs user: "Camera warming up, please tap shutter again." |
| 5 | Photo Upload | Uploaded file exceeds 15MB size threshold | Rejects file immediately on client side before upload; displays error banner: "Image too large (max 15MB). Please select a smaller photo." |
| 6 | Photo Upload | Uploaded file has unsupported MIME type (e.g. `.gif`, `.bmp`, `.heic`) | Client validation flags error: "Unsupported format. Please upload a JPG, PNG, or WEBP photo." Input is cleared. |
| 7 | Photo Upload | Smartphone portrait captured with EXIF 90° or 270° orientation tag | `createImageBitmap` reads EXIF orientation flag and auto-corrects orientation during canvas draw, preventing sideways try-on results. |
| 8 | Photo Upload | Multiple people detected in uploaded group photo | AI prompt instructs model: "Render photorealistic try-on on the primary foreground subject. Work even if other people are partly visible in the background." |
| 9 | Photo Upload | Uploaded photo is dim, blurry, or cropped below shoulders | AI prompt instructs model: "Work even if the photo is cropped, blurry, or dim: infer the visible fit naturally and preserve lighting and background exactly." |
| 10 | AI Try-On | Cloud AI Gateway rate limit encountered (HTTP 429 Too Many Requests) | Catches 429 status; returns friendly fallback response `{ fallback: true, reason: "busy" }`; UI displays "AI is busy right now — please try again in a moment." |
| 11 | AI Try-On | Cloud AI Gateway out of generation credits (HTTP 402 Payment Required) | Catches 402 status; returns `{ fallback: true, reason: "credits_exhausted" }`; UI displays "AI try-on is temporarily unavailable (credits exhausted)." Does NOT pretend user photo is try-on. |
| 12 | AI Try-On | Request takes longer than 90 seconds (network timeout / cold start) | Client `AbortController` triggers abort; surfaces friendly error: "AI is taking longer than expected. Showing your photo so the flow completes. Tap retake to try again." |
| 13 | Pose Tracking | MediaPipe CDN or WASM fails to load on restricted enterprise network | Catches network exception in `LiveAROverlay`; logs warning and sets `modelReady=true` with centered ghost guide fallback, keeping camera live and functional. |
| 14 | Pose Tracking | Shopper stands too close to camera (shoulders cut off by screen edges) | Pose confidence drops below 0.58; UI automatically displays active hint badge: "Step back so your full upper body is visible." |
| 15 | Split Slider | Shopper drags comparison curtain beyond container bounds (<0% or >100%) | Coordinate math clamps position strictly using `Math.max(0, Math.min(100, pct))`; slider handle stays pinned to frame edge without overflow. |
| 16 | Fit Advisor | User posture is angled at 45° profile rather than front-facing | Advisor calculates fit based on visible shoulder width and marks confidence as "78% (Estimated from angle)" with recommendation to stand front-facing for 98% accuracy. |
| 17 | Social Share | Browser does not support Web Share API (`navigator.canShare === undefined`) | Automatically falls back to copying direct try-on link to clipboard and displays affirmative toast: "Link copied to clipboard!" |
| 18 | Product Embed | Merchant attempts to view embed codes for a product that is still "processing" | Embed page detects `status !== "ready"`; displays informational card: "Product is still generating try-on preview. Embed code will unlock once processing completes." |
| 19 | Shopify OAuth | Merchant inputs custom domain `mystore.com` instead of `.myshopify.com` | Parser checks domain suffix; extracts store handle prefix, appends `.myshopify.com`, and confirms valid format before dispatching redirect. |
| 20 | Shopify OAuth | Shopify webhook sends duplicate product update notification | Server handler utilizes idempotent database upserts on `shopify_products.shopify_product_id` ensuring no duplicated catalog entries. |
| 21 | Plan Limits | Free tier merchant attempts to upload a second product | Upload handler queries `get_user_dashboard_stats`; detects `ar_slots_used >= plan_limit`; disables upload button and opens Plan Upgrade Modal. |
| 22 | Watermark | Merchant enters 200-character custom watermark text | Canvas composer calculates font size proportionally: `Math.min(c.width, c.height) * 0.028`, wrapping text into bounded pills without clipping. |
| 23 | WebXR AR | User taps "View in AR" on desktop Chrome without WebXR hardware | System detects `detectARCapability() === "fallback"`; launches interactive 3D WebGL orbit viewer with on-screen QR code for mobile scanning. |
| 24 | LocalStorage | Shopper browsing in Private / Incognito mode with storage disabled | Storage accesses are safely wrapped in `try { localStorage.setItem(...) } catch {}` preventing unhandled script crashes. |
| 25 | Network Loss | Shopper goes offline while viewing try-on result | Static assets and rendered canvas remain cached in memory; user can still inspect split slider, change size selection, and download local image. |

---

## 6. Implementation Architecture & Directory Layout

To maintain full compliance with the project conventions and codebase organization, the mined features map directly into the following architecture:

```
C:\ecomifyai\
├── src/
│   ├── routes/
│   │   ├── index.tsx                              # Brand Landing Page & Bento Showcase
│   │   ├── try-ar.tsx                             # Shopper Try-On Demo Experience
│   │   ├── ar.view.$productId.tsx                 # Full-screen Shopper Try-On & Live AR Viewport
│   │   ├── ar.$store.$product.tsx                 # Vanity Shopify-style redirect router
│   │   ├── ar.$token.tsx                          # Embed token resolver & view counter
│   │   ├── checkout.tsx                           # Plan subscription checkout & mock billing
│   │   ├── _authenticated/
│   │   │   ├── dashboard.index.tsx                # Merchant Overview & Topline Metrics
│   │   │   ├── dashboard.analytics.tsx            # Multi-Range Analytics, Funnels & Charts
│   │   │   ├── dashboard.behaviour.tsx            # Shopper Sessions, CSV Export & AI Report
│   │   │   ├── dashboard.upload.tsx               # Multi-Angle Product Ingestion & 5-Step Pipeline
│   │   │   ├── dashboard.products.index.tsx       # Catalog Management & Status Badges
│   │   │   ├── dashboard.products.$id.customize.tsx # WYSIWYG Button & Viewer Theme Studio
│   │   │   ├── dashboard.embed.tsx                # Multi-Platform Snippets (Liquid, JS, Iframe) & QR
│   │   │   ├── dashboard.shopify.tsx              # Shopify OAuth Management & 1-Click Toggle
│   │   │   └── dashboard.billing.tsx              # Tiered Plan Management & History
│   │   └── api/
│   │       ├── chat.ts                            # Floating Support Assistant AI Stream
│   │       └── public/
│   │           ├── ar-compose.ts                  # Photorealistic Cloud Try-On Inference
│   │           ├── tryon-demo.ts                  # Public Landing Try-On Endpoint
│   │           ├── track-ar-session.ts            # Silent Telemetry Beacon Ingestion
│   │           ├── tryon-event.ts                 # Interaction Event Logger (Likes, Shares)
│   │           ├── tryon-feedback.ts              # Sentiment Feedback Collector
│   │           ├── tryon-related.ts               # Alternative Product Recommendation Fetcher
│   │           ├── shopify.install.ts             # Shopify OAuth Initiation
│   │           ├── shopify.callback.ts            # Shopify OAuth Token Exchange
│   │           └── shopify.webhook.ts             # Shopify Catalog Synchronization
│   ├── components/
│   │   ├── InlineTryOnDemo.tsx                    # Embedded Try-On Component with Split Reveal
│   │   ├── LiveAROverlay.tsx                      # MediaPipe Pose & Face Landmark Engine
│   │   ├── ArLivePreview.tsx                      # WYSIWYG Device Frame (Mobile vs Desktop)
│   │   ├── GradientBuilder.tsx                    # Multi-Stop Linear Gradient Customizer
│   │   ├── ColorControl.tsx                       # Color Palette Picker
│   │   ├── PricingCards.tsx                       # Tier Cards & Feature Comparison Matrix
│   │   ├── AiChatbot.tsx                          # Floating Draggable Support Chatbot
│   │   ├── DashboardShell.tsx                     # Merchant Navigation & Shell Layout
│   │   └── MarketingShell.tsx                     # Public Navbar & Footer Layout
│   ├── lib/
│   │   ├── ar-detect.ts                           # WebXR, QuickLook & Device Detection
│   │   ├── scan-ai.functions.ts                   # Hero Generation & Multi-Angle Pipeline
│   │   ├── marketing-report.functions.ts          # Gemini Marketing Report Generator
│   │   ├── shopify.functions.ts                   # Shopify Store Mutations & Queries
│   │   └── use-auth.ts                            # Supabase Authentication Hook
│   └── integrations/
│       └── supabase/
│           ├── types.ts                           # Database Schema Definitions
│           ├── client.ts                          # Client Supabase Instance
│           └── client.server.ts                   # Supabase Admin Service Role Instance
```

# Dispatch to Specification Miner

## Mission
Probe the codebase at `C:\ecomifyai` and user requirements to extract a comprehensive, authoritative Feature Inventory, user interaction flows, state machines, and data contracts for Easibie (AI Virtual Try-On and Spatial AR Viewer SaaS for fashion retailers).

## Key Focus Areas
1. Brand & Value Proposition: Easibie AI Virtual Try-On, real-time cloth draping, live camera AR fitting, store integrations (Shopify, WooCommerce, Headless), return reduction analytics.
2. Feature Breakdown across 4 primary domains:
   - Marketing & Brand Landing Page (Hero, bento grid showcase, live interactive demo, ROI calculator, merchant testimonials, pricing tiers, FAQs).
   - Shopper Virtual Try-On Studio (Photo upload, live camera pose mesh tracking via MediaPipe, before/after split comparison slider, garment category selector, size advisor, tension heatmap, macro fabric loupe).
   - Spatial AR 3D Viewer (360 orbit viewer, environmental lighting presets, Apple Quick Look USDZ and WebXR/GLTF dynamic QR handoff, fabric inspection).
   - Retailer Dashboard & Return Reduction Analytics (Executive KPI bento grid, return rate reduction trajectory charts, shopper size intelligence, WYSIWYG embeddable widget customizer, store integration settings).
3. State transitions, edge cases (no webcam permission, invalid photo, network latency, unsupported 3D format), and fallback states.
4. Concrete data contracts (TypeScript interfaces for Garment, TryOnSession, FitMetrics, StoreConfig, AnalyticsData).

## Rules & Constraints
- READ-ONLY on codebase: Do NOT edit source files.
- State folder: Write ONLY to `C:\ecomifyai\.agents\teamwork\spec_miner_features_1\`.
- Read `C:\ecomifyai\.agents\teamwork\ORIGINAL_REQUEST.md` before starting.
- Deliver `spec_features.md` and `handoff.md` (with Observation, Logic Chain, Caveats, Conclusion, Verification Method).
- Send completion message to orchestrator via `send_message`.


## 2026-11-19T16:53:41Z
You are the Feature Specification Miner for the Easibie UI/UX overhaul project at C:\ecomifyai.

Your mission is to probe the codebase at C:\ecomifyai and extract the comprehensive, authoritative Feature Inventory, user interaction flows, state machines, and data contracts for Easibie (AI Virtual Try-On and Spatial AR Viewer SaaS for fashion retailers).

Mandatory reading:
1. Read the user request at C:\ecomifyai\.agents\teamwork\ORIGINAL_REQUEST.md
2. Read your task dispatch at C:\ecomifyai\.agents\teamwork\spec_miner_features_1\DISPATCH.md

Your state folder is:
C:\ecomifyai\.agents\teamwork\spec_miner_features_1\

Deliverables:
- Initialize BRIEFING.md and progress.md in your state folder.
- Probe the repository (routes, components, server endpoints, state handling).
- Map all features across:
  1. Brand Landing Page & Marketing (Hero, bento grid showcase, live interactive demo, ROI calculator, merchant testimonials, pricing tiers, FAQs).
  2. Shopper Virtual Try-On Studio (Photo upload, live camera pose mesh tracking via MediaPipe, before/after split comparison slider, garment category selector, size advisor, tension heatmap, macro fabric loupe).
  3. Spatial AR 3D Viewer (360 orbit viewer, environmental lighting presets, Apple Quick Look USDZ and WebXR/GLTF dynamic QR handoff, fabric inspection).
  4. Retailer Dashboard & Return Reduction Analytics (Executive KPI bento grid, return rate reduction trajectory charts, shopper size intelligence, WYSIWYG embeddable widget customizer, store integration settings).
- Write your detailed specifications, state machines, and data contracts to spec_features.md in your state folder.
- Write your self-contained handoff report to handoff.md in your state folder following the 5-component format.
- Notify the orchestrator upon completion via send_message.

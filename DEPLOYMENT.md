# Easibie — Deployment, Architecture & Feature Readiness Guide

## 1. Environment Variables
Copy `.env.example` to `.env` (for local) or configure in Cloudflare Workers / Nitro secrets:
- **Required for Lovable Cloud Auth, DB & Storage:** `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Required for Lovable Cloud AI Photo Try-On & Assistant:** `LOVABLE_API_KEY`.
- **Optional External GPU Worker:** `GPU_WORKER_URL`, `GPU_WORKER_TOKEN` (optional FastAPI worker for heavy 3D reconstruction such as `TRELLIS.2` / `rembg`; not required for browser-side Live AR or GLB uploads).
- **Optional Shopify Integration:** `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `PUBLIC_APP_URL`.
- **Admin Operations Panel (`/dashboard/admin`):** `ADMIN_USER_IDS` or `ADMIN_EMAILS`.

## 2. Database Migrations
Apply `supabase/migrations/20261221000000_easibie_ar_platform.sql` via `supabase db push` or the Supabase SQL Editor. It adds `ar_asset_versions`, `ar_calibrations`, and `ar_processing_jobs` with strict Row Level Security (`auth.uid() = user_id`) without modifying or deleting existing merchant data.

## 3. Feature Readiness Registry

| Module / Feature | Status | Notes |
|---|---|---|
| Landing Page & Public Routes (`/`, `/pricing`, `/privacy`, `/terms`, `/how-it-works`, `/about`) | **Implemented & Verified** | Redesigned against reference specification; zero TS/lint errors. |
| Unified AR Runtime (`CustomerTryOnRuntime.tsx`) | **Implemented** | Capability detection (`capabilities.ts`), consent gate, category routing, lifecycle cleanup. |
| Eyewear Live AR (`@tryonit/web` + MediaPipe Face + Three.js) | **Implemented** | Supports `.glb` (3D with head occluder) and transparent `.png` (`face.overlay2d`). Live webcam hardware QA pending. |
| Jewellery Live AR (`@tryonit/web` + Hand/Face Landmarker) | **Implemented** | Supports `.glb` (`ring`, `watch`, `earrings`) and 2D PNG overlays. Live webcam hardware QA pending. |
| Clothing Try-On (Mode A Live 2D Warp + Mode B AI Photo) | **Implemented** | Mode A uses TryOnIt `clothing.top` MLS warp (requires 4-point calibration); Mode B uses `/api/public/ar-compose` (requires `LOVABLE_API_KEY`). |
| Furniture 3D & AR (`@google/model-viewer`) | **Implemented** | Interactive 3D orbit/zoom + WebXR / Android Scene Viewer / iOS Quick Look (`ar-scale="fixed"`). |
| AR Calibration Studio & 3D Asset Editor | **Implemented** | Three.js OrbitControls, bounding box, polygon/mesh inspector, versioned calibration & asset rollback. |
| AR Testing Lab (`/dashboard/ar-lab`) | **Implemented** | Live capability diagnostics and debug overlay preview. |
| Storefront SDK (`public/easibie-sdk.js` & `public/widget.js`) | **Implemented** | Fetches config from `/api/public/widget-config`; no hardcoded Supabase keys. |
| Automated GPU Worker (`rembg` / `TRELLIS.2`) | **Optional External Infra** | Queue, idempotency, and dispatch boundaries implemented in `ar-pipeline.functions.ts`; optional `GPU_WORKER_URL`. |
| Payment Processing | **Out of Scope** | Pricing & workspace plan UI preserved in preview mode; no external payment gateway or Stripe integration. |

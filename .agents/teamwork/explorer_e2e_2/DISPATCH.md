# Task Dispatch: Explorer 2 (Tier 1 Feature Coverage & Tier 2 Boundary Cases Specification)

## Mission
Analyze user requirements in `ORIGINAL_REQUEST.md` and `PROJECT.md § Feature Inventory` to formulate comprehensive test case specifications for Tier 1 (Feature Coverage) and Tier 2 (Boundary & Corner Cases).

## Context & Inputs
- Original Request: Read `C:\ecomifyai\.agents\teamwork\ORIGINAL_REQUEST.md`
- Project Document: Read `C:\ecomifyai\PROJECT.md`
- Scope Document: Read `C:\ecomifyai\.agents\teamwork\sub_orch_e2e_testing\SCOPE.md`
- Working Directory: `C:\ecomifyai`
- Your State Folder: `C:\ecomifyai\.agents\teamwork\explorer_e2e_2`
- Parent Conversation ID: 99ed1dd5-7069-4330-862f-4cdfc0e31258

## Specific Exploration Tasks
1. Enumerate all core user-facing features from `ORIGINAL_REQUEST.md` and `PROJECT.md § Feature Inventory`:
   - Virtual Try-On Studio (category switcher, photo ingestion, EXIF normalization, camera capture, MediaPipe pose detection, draping progress, split curtain slider, sizing advisory, watermark export, wishlist persistence, sentiment voting).
   - Spatial AR Viewer (device capability detection, 360 orbit controls, studio lighting switcher, wireframe toggle, exploded view, QR code bridge).
   - Merchant Dashboard & Analytics (KPI summary cards, Recharts time-range filters, conversion funnel, CSV telemetry download, AI marketing analyst, multi-angle upload wizard, customizer button/viewer styling, embed code generation, Shopify OAuth bridge, subscription tier manager).
   - Landing Page & Navigation (Bento hero, ROI calculator sliders, industry tabs, pricing accordion, navbar anchors, auth/checkout).
2. For Tier 1 (Feature Coverage): Specify >=5 test cases per core feature area (happy-path opaque-box checks).
3. For Tier 2 (Boundary & Corner Cases): Specify >=5 boundary/corner cases per feature area (e.g., >15MB image rejection, invalid mime types, camera permission denial, mobile vs desktop viewport scaling, zero/max slider values in ROI calculator, empty states).
4. Provide concrete test case templates, expected inputs, and assertions for the Test Writer.

## Output
Write your findings and specification report to `C:\ecomifyai\.agents\teamwork\explorer_e2e_2\handoff.md` and send a message when done.


## 2026-11-19T16:58:57Z
You are Explorer 2 for the E2E Testing Track of Easibie.
Read your task dispatch at C:\ecomifyai\.agents\teamwork\explorer_e2e_2\DISPATCH.md.
Also read C:\ecomifyai\.agents\teamwork\ORIGINAL_REQUEST.md, C:\ecomifyai\PROJECT.md, and C:\ecomifyai\.agents\teamwork\sub_orch_e2e_testing\SCOPE.md.
Your state folder is C:\ecomifyai\.agents\teamwork\explorer_e2e_2.
Working directory is C:\ecomifyai.

Formulate comprehensive specifications for:
1. Tier 1 (Feature Coverage): >=5 test cases per core feature area (Virtual Try-On, Camera/MediaPipe, Spatial AR, Merchant Dashboard, Landing & Pricing).
2. Tier 2 (Boundary & Corner Cases): >=5 boundary/corner cases per feature area (extreme inputs, invalid types, oversized uploads, permission denials, viewport extremes, empty states).

Write your complete handoff report to C:\ecomifyai\.agents\teamwork\explorer_e2e_2\handoff.md and notify me via send_message when complete.

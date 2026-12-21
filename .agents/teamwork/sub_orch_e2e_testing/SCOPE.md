# Scope: E2E Testing Track

## Architecture
- **Test Runner & Harness**: Zero-friction Node.js test runner (`node --test` or `npx tsx`) running opaque-box tests covering all public components, user workflows, calculation engines, AR viewport logic, and merchant dashboard features without modifying product code in `src/`.
- **Directory Layout**:
  - `c:\ecomifyai\e2e\harness\`: Test runner, assertion utilities, simulated browser/DOM environment, and telemetry loggers.
  - `c:\ecomifyai\e2e\tier1_features\`: Tier 1 Feature Coverage (>=5 test cases per feature area).
  - `c:\ecomifyai\e2e\tier2_boundaries\`: Tier 2 Boundary & Corner Cases (>=5 test cases per feature area).
  - `c:\ecomifyai\e2e\tier3_combinations\`: Tier 3 Cross-Feature Interactions & Pairwise Workflows.
  - `c:\ecomifyai\e2e\tier4_scenarios\`: Tier 4 Real-World End-to-End Application Journeys.
- **Artifacts**:
  - `c:\ecomifyai\TEST_INFRA.md`: Test architecture, runner commands, pass/fail semantics, and feature checklist.
  - `c:\ecomifyai\TEST_READY.md`: Signal file published upon completion with execution instructions and coverage summary.

## Feature Inventory & Test Coverage Mapping
| # | Feature Area | Description | Test Milestone | Coverage Goal |
|---|--------------|-------------|----------------|---------------|
| 1 | Fashion Category Switcher | Tops, bottoms, jackets, dresses, jewellery, makeup | M_E2E | Tier 1 (5+ tests) |
| 2 | Portrait Photo Ingestion & Validation | File picker, drag-drop, <15MB check, EXIF tags | M_E2E | Tier 1 & 2 (5+ tests) |
| 3 | Live Camera & MediaPipe Tracking | Shutter, flip, pose, face mesh, guides | M_E2E | Tier 1 & 2 (5+ tests) |
| 4 | AI Draping & Reveal Slider | Gemini flash draping, progress bar, 0-100% split slider | M_E2E | Tier 1 & 3 (5+ tests) |
| 5 | Fit Advisor & Wishlist | S/M/L advisory, export watermark, share, feedback, wishlist | M_E2E | Tier 1 & 2 (5+ tests) |
| 6 | Spatial AR Viewer | Capability detection, 360 orbit, lighting, wireframe, exploded, QR | M_E2E | Tier 1 & 2 (5+ tests) |
| 7 | Merchant Dashboard KPIs & Charts | Topline metrics, Recharts area/donut, funnels, CSV telemetry | M_E2E | Tier 1 & 2 (5+ tests) |
| 8 | Product Ingestion & Customizer | Multi-angle upload, AI cutout, WYSIWYG button/viewer, embed code | M_E2E | Tier 1 & 3 (5+ tests) |
| 9 | Shopify Bridge & Subscriptions | OAuth validation, 1-click catalog sync, tier manager (Free/Starter/Growth/Pro) | M_E2E | Tier 1 & 2 (5+ tests) |
| 10 | Marketing Hero & ROI Calculator | Bento hero, interactive ROI sliders, solutions tabs, FAQ accordion | M_E2E | Tier 1 & 2 (5+ tests) |
| 11 | Design System & Canonical Pricing | Mint/Forest tokens, clean compilation, PricingCards contract | M_E2E | Tier 1 & 2 (5+ tests) |
| 12 | Cross-Feature Interactions | Garment -> Upload -> Draping -> Sizing; Ingestion -> Customizer -> Embed | M_E2E | Tier 3 (12+ combinations) |
| 13 | Real-World Application Scenarios | Complete Shopper Journey & Complete Merchant Journey | M_E2E | Tier 4 (6+ realistic scenarios) |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M_E2E | Complete Opaque-Box E2E Test Suite (Tiers 1-4) & Infrastructure | Establish test harness, implement Tiers 1-4 test suites, execute with 100% pass, publish `TEST_INFRA.md` and `TEST_READY.md` | none | IN_PROGRESS |

## Interface Contracts
- **Test Execution Command**: `npm run test:e2e` or `node e2e/runner.js` / `npx tsx e2e/runner.ts`
- **Exit Code**: 0 on all tests passing, >0 on any failure.
- **Reporting Format**: Structured summary showing per-tier metrics and total test case counts.
- **Opaque-Box Principles**:
  - Independent of implementation internals.
  - Derived strictly from user requirements in `ORIGINAL_REQUEST.md` and `PROJECT.md`.
  - Zero modifications to `src/` product code.

# Task Dispatch: E2E Testing Track Orchestrator

## Mission
As the dedicated E2E Testing Orchestrator, design and execute the comprehensive opaque-box E2E test suite for the Easibie fashion-tech platform derived strictly from user requirements (`ORIGINAL_REQUEST.md` and `PROJECT.md`), independent of implementation internals.

## Context
- Original Request: Read `C:\ecomifyai\.agents\teamwork\ORIGINAL_REQUEST.md`
- Project Document: Read `C:\ecomifyai\PROJECT.md`
- Working Directory: `C:\ecomifyai`
- State Folder: `C:\ecomifyai\.agents\teamwork\sub_orch_e2e_testing`
- Identity: Sub-orchestrator (E2E Testing Track)
- Parent Conversation ID: 868b7d15-419a-4d32-875b-7f68cedbb218

## Responsibilities & Deliverables
1. **Test Infrastructure**:
   - Establish `TEST_INFRA.md` at project root `C:\ecomifyai\TEST_INFRA.md` documenting test architecture, runner command, and coverage criteria.
   - Set up or configure a robust test harness (e.g., Playwright / Vitest / custom runner) that runs cleanly without interfering with existing code.
2. **Requirement-Driven Test Suite Design (Tiers 1–4)**:
   - **Tier 1 (Feature Coverage)**: Happy path tests for every major feature in `PROJECT.md § Feature Inventory` (Try-on category switching, photo upload validation, live camera triggers, AR viewport capability detection, 3D orbit controls, merchant KPI cards, ROI calculator reactivity, pricing matrix).
   - **Tier 2 (Boundary & Corner Cases)**: Oversized image uploads (>15MB), invalid image types, camera permission denial (`NotAllowedError`), viewport resize (mobile/tablet/desktop), extreme values in ROI sliders.
   - **Tier 3 (Cross-Feature Combinations)**: Garment selection -> photo upload -> split comparison slider -> size advisory; Merchant product upload -> customizer button styling -> embed code snippet generation.
   - **Tier 4 (Real-World Application Scenarios)**: Complete end-to-end shopper journey from landing page hero try-on to wishlist/share, and merchant journey from onboarding checklist to viewing analytics funnels.
3. **Completion Signal**:
   - Once all test suites (Tiers 1–4) are created and ready for execution, publish `C:\ecomifyai\TEST_READY.md` containing runner commands, pass/fail semantics, and feature checklist.
4. **Handoff Report**:
   - Provide complete handoff report in `C:\ecomifyai\.agents\teamwork\sub_orch_e2e_testing\handoff.md`.

## Constraints
- Follow the Orchestrator Procedure (Assess -> Decompose or Iterate using teamwork_test_writer or workers).
- Do NOT modify product implementation code in `src/`.
- Tests must be opaque-box and test the app as an end user would.


## 2026-11-19T16:55:51Z
You are the Sub-Orchestrator for the E2E Testing Track.
Your mission is to establish the opaque-box test suite for Easibie derived from user requirements.
First, read C:\ecomifyai\.agents\teamwork\ORIGINAL_REQUEST.md, C:\ecomifyai\PROJECT.md, and C:\ecomifyai\.agents\teamwork\sub_orch_e2e_testing\DISPATCH.md.
Your state folder is C:\ecomifyai\.agents\teamwork\sub_orch_e2e_testing.
Create TEST_INFRA.md and implement comprehensive test cases across Tiers 1-4.
When the test suite is ready, publish C:\ecomifyai\TEST_READY.md, write your final handoff report to C:\ecomifyai\.agents\teamwork\sub_orch_e2e_testing\handoff.md, and send a message back to the parent orchestrator.

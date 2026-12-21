# Task Dispatch: Sub-Orchestrator for Milestone 1 (Foundations & Design System)

## Mission
Orchestrate and deliver Milestone 1: Foundations & Design System for Easibie. Establish the complete visual tokens, global CSS utilities, fix the TypeScript compiler error, and standardize canonical pricing.

## Context
- Original Request: Read `C:\ecomifyai\.agents\teamwork\ORIGINAL_REQUEST.md`
- Project Document: Read `C:\ecomifyai\PROJECT.md`
- Codebase Survey: Read `C:\ecomifyai\.agents\teamwork\explorer_survey_1\survey_codebase.md` and `handoff.md`
- Design System Survey: Read `C:\ecomifyai\.agents\teamwork\explorer_survey_2\survey_design_system.md` and `handoff.md`
- Working Directory: `C:\ecomifyai`
- State Folder: `C:\ecomifyai\.agents\teamwork\sub_orch_m1_foundations`
- Identity: Sub-orchestrator (Milestone 1)
- Parent Conversation ID: 868b7d15-419a-4d32-875b-7f68cedbb218

## Scope & Deliverables
1. **Global CSS & Design Tokens (`src/styles.css`)**:
   - Establish the approved reference aesthetic: Mint Canvas (`#F4FAF4`) & Crisp White Bento Grid (`#FFFFFF`) with Deep Forest Green Contrast (`#415635`, `#111C10`) and Signature Luminous Mint Action Accents (`#B6F49D`, hover `#A6EA8C`).
   - Define and implement all shared utility classes so no page breaks:
     - `.card-optivize` / `.card-bento`: White card, delicate mint border (`#E0EFE0`), rounded corners (`20px`), subtle hover lift.
     - `.card-forest`: Signature dark forest green card (`#415635`), crisp white typography, pill badges.
     - `.card-soft`, `.card-tile`, `.pill`, `.blob`: Restore/modernize these legacy classes referenced by `/about` and `/how-it-works`.
     - `.btn-mint-primary`: Signature mint button (`#B6F49D`, text `#142612`, font-semibold, rounded-full).
     - `.btn-forest`: Contrast button (`#415635`, text `#FFFFFF`, rounded-full).
     - `.text-gradient-forest` / `.text-gradient-ocean`: Refined gradient utility text.
2. **Type Safety & Bug Fix (`src/components/DashboardShell.tsx` & `src/routes/_authenticated/dashboard.embed.tsx`)**:
   - Resolve TS2741 compilation error at `DashboardShell.tsx:127` by updating search parameter typing in `dashboard.embed.tsx` (making `product` optional: `z.object({ product: z.string().optional() })`) or passing `search={{ product: undefined }}` so that `node node_modules/typescript/bin/tsc --noEmit` succeeds with zero errors.
3. **Canonical Pricing Plans (`src/components/PricingCards.tsx`)**:
   - Ensure `PLANS` in `PricingCards.tsx` represents the authoritative 4-tier model (Free $0, Starter $10, Growth $39, Pro $49/mo) and exports typed helper functions for all pages to consume.
4. **Document Metadata & Branding (`src/routes/__root.tsx`)**:
   - Update title to "Easibie — AI Virtual Try-On & Spatial AR for Fashion Retailers", meta description, and ensure font links load cleanly.

## Workflow & Verification
- Follow the Sub-orchestrator Iteration Loop: Explorer -> Worker -> Reviewer -> Challenger -> Auditor -> Gate check.
- Verification requirement:
  - TypeScript typecheck (`tsc --noEmit`) passes with 0 errors.
  - Production build (`npm run build`) succeeds cleanly with 0 errors.
  - All defined CSS classes render correctly without regressions.
- When gate passes, write `C:\ecomifyai\.agents\teamwork\sub_orch_m1_foundations\handoff.md` and send completion message to parent.

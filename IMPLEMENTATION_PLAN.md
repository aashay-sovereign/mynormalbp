# Implementation Plan: MyNormalBP

## Phase 1: Foundation & Docs (Current)
1. [x] Research medical datasets.
2. [x] Analyze competitor weaknesses.
3. [x] Create `RESEARCH.md`.
4. [x] Create `DATA_SOURCES.md`.
5. [x] Create `IMPLEMENTATION_PLAN.md`.
6. [ ] Create `/docs/sources.md` (Detailed audit).
7. [ ] Create `/docs/data-audit.md` (Traceability matrix).

## Phase 2: Environment & Data Layer
1. **Astro Setup:** Initialize project with Tailwind 4 and Svelte.
2. **Design Tokens:** Implement Vercel design system in `src/styles/global.css`.
3. **Estimation Engine:**
   - Create `src/utils/bp-engine/`:
     - `neonatal.ts`: (0-28 days) GA/BW/PNA logic.
     - `infant.ts`: (1-12 months) Dionne/Granada data.
     - `pediatric.ts`: (1-18 years) AAP 2017 height-based logic.
     - `adult.ts`: (18+) Regression and NHANES percentile models.
4. **Validation Layer:** Define Zod schemas for all input combinations.

## Phase 3: UI/UX Development
1. **Base Layout:** Stark Vercel-style nav/footer.
2. **Hero Section:** Mesh gradient background with primary value proposition.
3. **Calculator Component (Svelte):**
   - Step 1: Age detection (Days/Months/Years).
   - Step 2: Dynamic inputs (Height/Weight for Adults, GA for Neonates).
   - Step 3: Result display with "Explainability Layer".
4. **Charts & Visualization:** Implement interactive D3 or SVG charts for population trends.

## Phase 4: SEO & Content Engine
1. **Static Page Generation:** Create 15+ dedicated landing pages for specific BP queries.
2. **Content Generation:** Unique, high-quality medical explainers for each page.
3. **Schema Markup:** Implement `MedicalWebPage` and `FAQPage` JSON-LD.
4. **Lighthouse Audit:** Optimize for 95+ scores across all metrics.

## Phase 5: Final Audit & Launch
1. **Data Verification:** Cross-check engine outputs against `data-audit.md`.
2. **Accessibility Audit:** Ensure WCAG 2.1 AA compliance.
3. **Performance Budget:** Ensure minimal JS payload.

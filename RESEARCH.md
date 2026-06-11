# Research: MyNormalBP

## 1. Competitor Analysis: bloodpressurechartbyage.com

### Overview
A functional, niche-focused site providing age and gender-specific blood pressure charts and calculators.

### Strengths
- **Data Freshness:** Uses NHANES 2021-2023 data.
- **Interactivity:** Simple calculator for educational estimates.
- **SEO:** Highly optimized for "BP chart by age" keywords.
- **Categorization:** Follows AHA/ACC guidelines (<120/80).

### Weaknesses & Opportunities for MyNormalBP
- **E-E-A-T Gap:** Lacks a medical review board, author bios, and clear organizational transparency.
- **Design:** Functional but generic. Lacks premium "Apple-level" aesthetic.
- **Depth:** Minimal focus on neonates and infants. Does not provide detailed population-based percentiles beyond basic averages.
- **UX:** No data export, tracking, or high-fidelity visual charts (mostly tables).
- **SEO:** Limited internal linking depth for specific niches like "blood pressure by height/weight".

## 2. Medical Data Landscape

### Neonatal (0-28 days)
- **Primary Source:** Zubrow et al. (1995) for NICU; Kent et al. (2007) for healthy term.
- **Key Determinants:** Gestational Age (GA), Birth Weight (BW), Postnatal Age (PNA).
- **Recent Research:** van Zadelhoff et al. (2024) provides modern NICU reference ranges.

### Infants (1-12 months)
- **Primary Source:** AAP 2017 Guidelines referencing 1987 Second Task Force (Doppler-based).
- **Modern Reference:** Dionne et al. (2012) "Hypertension in infancy".
- **Oscillometric Data:** Granada Study (2025) provides modern device-specific norms.

### Pediatrics (1-18 years)
- **Primary Source:** 2017 AAP Clinical Practice Guidelines.
- **Methodology:** Percentiles based on Age, Sex, and Height.
- **Datasets:** NHANES-based population norms.

### Adults (18+ years)
- **Primary Source:** NHANES (2021-2023 for current averages; 2001-2008 for deep percentile modeling).
- **Methodology:** Regression models accounting for Age, Sex, and BMI.
- **Growth Models:** SBP increases ~0.56 mmHg/year; BMI impacts ~0.47 mmHg per kg/m².

## 3. Target Audience & Personas
- **New Parents:** Seeking "normal" ranges for neonates/infants.
- **Concerned Adults:** Monitoring their own BP trends relative to population norms.
- **Researchers/Students:** Seeking traceable, cited medical data.
- **SEO Traffic:** Users searching for specific "BP by age/sex/weight" queries.

## 4. Architectural Decisions
- **Framework:** Astro (MPA for SEO, fast static generation).
- **Interactivity:** Svelte (lightweight, reactive for calculators).
- **Validation:** Zod (strict input validation for age/height/weight).
- **Styling:** Tailwind CSS v4 (modern, utility-first).
- **Design System:** Vercel-inspired (stark, premium, typography-focused).

## 5. Medical Accuracy Strategy
- **No Inventions:** Every formula must be cited.
- **Traceability:** `data-audit.md` will map every value to a specific study.
- **Exclusions:** If data is missing for a specific demographic (e.g., extreme age/height), MyNormalBP will display a "Data Unavailable" notice rather than interpolating.

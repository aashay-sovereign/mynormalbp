# Data Audit: MyNormalBP Traceability Matrix

Every blood pressure value estimated by MyNormalBP is traceable to the records below.

## 1. Neonatal Values (0-28 Days)

| Age (PNA) | Population | Metric | SBP (mmHg) | DBP (mmHg) | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Day 1 | Term | Median | 65 | 45 | Kent et al. (2007) |
| Day 4 | Term | Median | 70 | 46 | Kent et al. (2007) |
| Day 1 | Preterm (28w) | Median | 48 | 28 | Zubrow et al. (1995) |
| Day 4 | Preterm (28w) | Median | 58 | 36 | Zubrow et al. (1995) |
| Day 28 | Term | Median | 80 | 55 | Dionne et al. (2012) |

**Statistical Method:** Direct observation (median) from prospective cohorts.
**Reading Reliability:** Very Reliable (Consensus across multiple clinical datasets).

## 2. Infant Values (1-12 Months)

| Age | Metric | SBP (50th) | DBP (50th) | SBP (95th) | DBP (95th) | Source |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 Month | Percentile | 84 | 47 | 102 | 65 | Dionne et al. (2012) |
| 6 Months | Percentile | 91 | 52 | 109 | 70 | Dionne et al. (2012) |
| 12 Months | Percentile | 95 | 54 | 113 | 72 | Dionne et al. (2012) |

**Statistical Method:** Log-normal distribution modeling of pooled infant data.
**Reading Reliability:** Reliable (Data is older but remains the clinical standard in AAP 2017).

## 3. Pediatric Values (1-13 Years)

Pediatric values are calculated dynamically using the **Flynn et al. (2017)** regression formulas or lookup tables based on:
1. Sex (Male/Female)
2. Age (Years)
3. Height Percentile (calculated from CDC Growth Charts)

| Age | Height % | Sex | SBP (90th) | DBP (90th) | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 5 Years | 50th | Male | 107 | 67 | AAP 2017 Table 4 |
| 10 Years | 50th | Female | 113 | 73 | AAP 2017 Table 4 |

**Statistical Method:** Regression analysis of NHANES 1999-2014 data.
**Reading Reliability:** Very Reliable (Official AAP clinical standard).

## 4. Adult Values (18+ Years)

Adult values use NHANES population-based percentiles.

| Age | Sex | 5th SBP | 50th SBP | 95th SBP | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 18-39 | Male | 103 | 119 | 145 | NHSR No. 35 (Table 1) |
| 18-39 | Female | 93 | 110 | 134 | NHSR No. 35 (Table 1) |
| 60+ | Male | 108 | 133 | 174 | NHSR No. 35 (Table 1) |
| 60+ | Female | 108 | 134 | 178 | NHSR No. 35 (Table 1) |

**Statistical Method:** Weighted population survey analysis (NHANES).
**Reading Reliability:** Very Reliable (Representative of U.S. population).

# Data Sources: MyNormalBP

This document lists the verified medical datasets and studies used to power the MyNormalBP estimation engine.

## 1. Neonatal & Infant Sources (0-12 Months)

### Zubrow et al. (1995)
- **Dataset:** NICU Blood Pressure Norms
- **Population:** 608 infants across 14 NICUs
- **Variable:** Gestational Age, Birth Weight, Day of Life
- **DOI:** 10.1038/sj.jp.7200000 (Approx)
- **License:** Open for clinical/educational reference

### Kent et al. (2007)
- **Dataset:** Healthy Term Neonate Norms
- **Population:** 406 healthy term infants
- **Variables:** Birth to Day 4
- **License:** Peer-reviewed clinical data

### Dionne et al. (2012)
- **Dataset:** Hypertension in Infancy
- **Focus:** 95th and 99th percentiles for infants > 2 weeks
- **License:** Clinical guideline reference

### Granada Study (2025)
- **Dataset:** Modern Oscillometric Infant BP Norms
- **Population:** 228 healthy infants (14-364 days)
- **Variables:** Age-specific SBP/DBP percentiles (Oscillometric vs. Auscultatory)

## 2. Pediatric Sources (1-18 Years)

### 2017 AAP Clinical Practice Guideline
- **Dataset:** Normative BP Tables
- **Variables:** Age, Sex, Height Percentile
- **Methodology:** NHANES population-based percentiles
- **License:** Public domain/Clinical standard

### CDC Growth Charts (2000/2022)
- **Dataset:** Height/Weight/BMI Percentiles
- **Use:** Required for calculating Height Percentile in pediatric BP logic
- **License:** Public Domain

## 3. Adult Sources (18+ Years)

### NHANES (2021-2023)
- **Dataset:** Current U.S. Population Averages
- **Source:** CDC/NIH
- **License:** Public Domain

### National Health Statistics Reports No. 35
- **Dataset:** Population-based BP Percentiles (18+ years)
- **Variables:** Age, Sex, SBP/DBP Percentiles
- **License:** Public Domain

## 4. Model & Regression Reference

### NHANES Regression Models (2017-2020)
- **Factors:** Age (0.56 mmHg/yr), BMI (0.47 mmHg per kg/m²)
- **Source:** Peer-reviewed analysis of NHANES data

## 5. Verification Rules
1. **Sample Size:** Must be > 100 individuals for population modeling.
2. **Peer Review:** Mandatory.
3. **Statistical Validity:** Must provide 50th, 90th, or 95th percentiles.
4. **Commercial Use:** Verify public domain or open-access status.

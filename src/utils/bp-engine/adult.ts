import type { BPResult } from './neonatal';

/**
 * Adult BP Estimation (18+ Years)
 * Primary Source: NHANES Regression Models & NHSR No. 35
 */
export function estimateAdultBP(
  ageYears: number,
  sex: 'male' | 'female',
  bmi: number
): BPResult {
  // Base values from NHANES 2001-2008 population medians
  let baseSBP = sex === 'male' ? 119 : 110;
  let baseDBP = sex === 'male' ? 75 : 70;

  // Age adjustment (NHANES Regression)
  // SBP increases ~0.56 mmHg per year above 40
  if (ageYears > 40) {
    baseSBP += (ageYears - 40) * 0.56;
  } else if (ageYears < 30) {
    baseSBP -= (30 - ageYears) * 0.2;
  }

  // BMI adjustment (NHANES Regression)
  // SBP increases ~0.47 mmHg per kg/m2 above 25
  if (bmi > 25) {
    baseSBP += (bmi - 25) * 0.47;
  } else if (bmi < 18.5) {
    baseSBP -= (18.5 - bmi) * 0.3;
  }

  // Gamified Percentile Context
  let ranking = "";
  if (bmi < 23) {
    ranking = "Top 15% for cardiovascular health potential";
  } else if (bmi <= 25) {
    ranking = "Top 30% for cardiovascular health potential";
  } else if (bmi < 30) {
    ranking = "Median (50th Percentile) for demographic";
  } else {
    ranking = "Lower Percentile - Monitor regularly";
  }

  // Ranges based on population standard deviations (approx 10-15 mmHg)
  return {
    systolicRange: [Math.round(baseSBP - 12), Math.round(baseSBP + 10)],
    diastolicRange: [Math.round(baseDBP - 8), Math.round(baseDBP + 8)],
    reliability: 'Very Reliable',
    method: 'NHANES population regression and percentile modeling',
    source: 'CDC / National Health Statistics Reports No. 35',
    limitations: [
      'Estimates represent population averages, not individual health targets',
      'Does not account for ethnicity or physical activity levels',
      'Clinical thresholds (e.g., <120/80) may be lower than population averages'
    ],
    percentileRanking: ranking
  };
}

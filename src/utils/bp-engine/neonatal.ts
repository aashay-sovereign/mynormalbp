export interface BPResult {
  systolicRange: [number, number];
  diastolicRange: [number, number];
  reliability: 'Very Reliable' | 'Reliable' | 'Limited Data';
  source: string;
  method: string;
  limitations?: string[];
  percentileRanking?: string;
}

/**
 * Neonatal BP Estimation (0-28 Days)
 * Primary Source: Zubrow et al. (1995) for trajectories, Kent et al. (2007) for healthy term.
 */
export function estimateNeonatalBP(
  daysOld: number,
  gestationalAgeWeeks: number,
  birthWeightKg?: number
): BPResult {
  // Healthy Term (Kent et al. 2007)
  if (gestationalAgeWeeks >= 37) {
    if (daysOld <= 1) {
      return {
        systolicRange: [60, 70],
        diastolicRange: [40, 50],
        reliability: 'Very Reliable',
        method: 'Median observation (Kent et al. 2007)',
        source: 'Kent et al. (2007)',
      };
    }
    if (daysOld <= 4) {
      return {
        systolicRange: [65, 75],
        diastolicRange: [42, 50],
        reliability: 'Very Reliable',
        method: 'Median observation (Kent et al. 2007)',
        source: 'Kent et al. (2007)',
      };
    }
    // Transition to Dionne for > 4 days healthy term
    return {
      systolicRange: [75, 85],
      diastolicRange: [45, 55],
      reliability: 'Reliable',
      method: 'Transition curve (Kent/Dionne)',
      source: 'Kent et al. (2007), Dionne et al. (2012)',
    };
  }

  // Preterm / NICU (Zubrow et al. 1995)
  // Day 1 Formula: SBP = 1.589 * GA + 3.778 | DBP = 0.997 * GA + 0.77
  const baseSBP = 1.589 * gestationalAgeWeeks + 3.778;
  const baseDBP = 0.997 * gestationalAgeWeeks + 0.77;

  // Trajectory: BP rises rapidly first 5 days (~2.5 mmHg/day SBP)
  const daysMod = Math.min(daysOld, 5);
  const sbp = baseSBP + daysMod * 2.5;
  const dbp = baseDBP + daysMod * 1.8;

  return {
    systolicRange: [Math.round(sbp - 5), Math.round(sbp + 5)],
    diastolicRange: [Math.round(dbp - 5), Math.round(dbp + 5)],
    reliability: 'Reliable',
    method: 'Zubrow regression formula (1995)',
    source: 'Zubrow et al. (1995)',
    limitations: ['Formula derived from NICU population', 'Accuracy decreases after 14 days of life'],
  };
}

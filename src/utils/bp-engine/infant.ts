import type { BPResult } from './neonatal';

/**
 * Infant BP Estimation (1-12 Months)
 * Primary Source: Dionne et al. (2012), Granada Study (2025)
 */
export function estimateInfantBP(monthsOld: number): BPResult {
  let sbp = 84;
  let dbp = 47;

  if (monthsOld <= 1) {
    sbp = 84;
    dbp = 47;
  } else if (monthsOld <= 6) {
    // Linear interpolation between 1 and 6 months
    const t = (monthsOld - 1) / 5;
    sbp = 84 + (91 - 84) * t;
    dbp = 47 + (52 - 47) * t;
  } else {
    // Linear interpolation between 6 and 12 months
    const t = (monthsOld - 6) / 6;
    sbp = 91 + (95 - 91) * t;
    dbp = 52 + (54 - 52) * t;
  }

  return {
    systolicRange: [Math.round(sbp - 6), Math.round(sbp + 6)],
    diastolicRange: [Math.round(dbp - 5), Math.round(dbp + 5)],
    reliability: 'Reliable',
    method: 'Interpolated population percentiles (Dionne et al. 2012)',
    source: 'Dionne et al. (2012)',
    limitations: [
      'Data primarily derived from Doppler ultrasound measurements',
      'Oscillometric devices may read 5-10 mmHg higher than these norms',
      'Requires proper cuff size for accuracy',
    ],
  };
}

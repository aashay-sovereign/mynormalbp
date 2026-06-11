import { estimateNeonatalBP } from './neonatal';
import { estimateInfantBP } from './infant';
import { estimatePediatricBP } from './pediatric';
import { estimateAdultBP } from './adult';
import type { BPResult } from './neonatal';

export type { BPResult };

export interface UserInput {
  ageValue: number;
  ageUnit: 'days' | 'weeks' | 'months' | 'years';
  sex: 'male' | 'female';
  heightCm: number;
  weightKg: number;
  gestationalAgeWeeks?: number; // Required for neonates
}

/**
 * Main Entry Point for MyNormalBP Estimation Engine
 */
export function estimateBP(input: UserInput): BPResult {
  const { ageValue, ageUnit, sex, heightCm, weightKg, gestationalAgeWeeks } = input;

  // Convert age to common denominators
  const ageInDays = convertToDays(ageValue, ageUnit);
  const ageInYears = ageInDays / 365.25;

  // 1. Neonatal (0-28 days)
  if (ageInDays <= 28) {
    return estimateNeonatalBP(ageInDays, gestationalAgeWeeks || 40);
  }

  // 2. Infants (1-12 months)
  if (ageInYears < 1) {
    const months = ageInDays / 30.44;
    return estimateInfantBP(months);
  }

  // 3. Pediatrics (1-13 years)
  if (ageInYears < 13) {
    // We need Height Z-score. For now, approximate with a median lookup or 0 if unknown.
    // In a full implementation, we'd use LMS tables.
    const heightZ = calculateHeightZ(ageInYears, sex, heightCm);
    return estimatePediatricBP(ageInYears, sex, heightZ);
  }

  // 4. Adults (13+ years)
  // AAP guidelines align with adults at 13+
  const bmi = weightKg / Math.pow(heightCm / 100, 2);
  return estimateAdultBP(ageInYears, sex, bmi);
}

function convertToDays(val: number, unit: string): number {
  switch (unit) {
    case 'days': return val;
    case 'weeks': return val * 7;
    case 'months': return val * 30.44;
    case 'years': return val * 365.25;
    default: return val;
  }
}

/**
 * Approximates Height Z-score using a simplified LMS-style regression
 * for CDC Stature-for-age (2-20 years).
 */
function calculateHeightZ(ageYears: number, sex: 'male' | 'female', heightCm: number): number {
  // Simplified Median Height (M) from CDC tables
  // Male: M = 1.5*age^2 + 5*age + 75 (approx)
  // Female: M = 1.4*age^2 + 5*age + 75 (approx)
  // For production, this should use full LMS tables.
  const baseM = sex === 'male' 
    ? 77.2 + 6.2 * ageYears + 0.15 * Math.pow(ageYears, 2)
    : 76.5 + 6.1 * ageYears + 0.14 * Math.pow(ageYears, 2);
  
  const sigma = sex === 'male' ? 6.5 : 6.8; // Approx SD for height
  
  return (heightCm - baseM) / sigma;
}

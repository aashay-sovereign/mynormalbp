import type { BPResult } from './neonatal';

// AAP 2017 Regression Coefficients (Flynn et al.)
const COEFFICIENTS = {
  male: {
    sbp: { b0: 114.11, b1: 1.31, b2: 0.02, b3: -0.01, a1: 2.25, a2: -0.01, a3: -0.05, a4: 0.01, sigma: 10.47 },
    dbp: { b0: 69.22, b1: 0.61, b2: 0.03, b3: -0.01, a1: 0.67, a2: 0.01, a3: -0.02, a4: 0.01, sigma: 10.84 }
  },
  female: {
    sbp: { b0: 112.37, b1: 1.17, b2: -0.02, b3: -0.01, a1: 2.15, a2: 0.08, a3: -0.04, a4: 0.01, sigma: 10.14 },
    dbp: { b0: 71.24, b1: 0.66, b2: 0.02, b3: -0.01, a1: 0.68, a2: 0.06, a3: -0.02, a4: 0.01, sigma: 10.54 }
  }
};

/**
 * Pediatric BP Estimation (1-13 years)
 * Formula: μ = b0 + b1(Age-10) + b2(Age-10)^2 + b3(Age-10)^3 + a1(Zht) + a2(Zht)^2 + a3(Zht)^3 + a4(Zht)^4
 */
export function estimatePediatricBP(
  ageYears: number,
  sex: 'male' | 'female',
  heightZ: number
): BPResult {
  const ageCentered = ageYears - 10;
  const genderKey = sex === 'male' ? 'male' : 'female';
  
  const calculateMean = (coeffs: any, ageC: number, z: number) => {
    return coeffs.b0 + 
           coeffs.b1 * ageC + 
           coeffs.b2 * Math.pow(ageC, 2) + 
           coeffs.b3 * Math.pow(ageC, 3) +
           coeffs.a1 * z + 
           coeffs.a2 * Math.pow(z, 2) + 
           coeffs.a3 * Math.pow(z, 3) + 
           coeffs.a4 * Math.pow(z, 4);
  };

  const sbpMean = calculateMean(COEFFICIENTS[genderKey].sbp, ageCentered, heightZ);
  const dbpMean = calculateMean(COEFFICIENTS[genderKey].dbp, ageCentered, heightZ);
  
  const sbpSigma = COEFFICIENTS[genderKey].sbp.sigma;
  const dbpSigma = COEFFICIENTS[genderKey].dbp.sigma;

  // 90th percentile: Z = 1.28
  // 5th percentile: Z = -1.645
  return {
    systolicRange: [
      Math.round(sbpMean - 1.645 * sbpSigma),
      Math.round(sbpMean + 1.28 * sbpSigma)
    ],
    diastolicRange: [
      Math.round(dbpMean - 1.645 * dbpSigma),
      Math.round(dbpMean + 1.28 * dbpSigma)
    ],
    reliability: 'Very Reliable',
    method: 'AAP 2017 spline regression (Flynn et al.)',
    source: 'American Academy of Pediatrics (2017) Guidelines',
    limitations: [
      'Applicable for children with normal weight',
      'Requires accurate height percentile calculation',
      'Clinical diagnosis requires multiple office visits'
    ]
  };
}

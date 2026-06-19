/**
 * Heart Age Engine
 *
 * Reverse-calculates an estimated "Heart Age" from actual blood pressure readings.
 * Methodology: Inverts the NHANES regression used in adult.ts to find the age at which
 * the provided BP is the statistical median for a healthy individual of the given sex/BMI.
 *
 * Note: This is a statistical estimation for educational context only.
 * It does NOT constitute medical advice or diagnosis.
 */

export interface HeartAgeResult {
  heartAge: number;
  chronologicalAge: number;
  delta: number; // positive = older heart, negative = younger heart
  verdict: 'younger' | 'on-track' | 'older';
  verdictLabel: string;
  verdictEmoji: string;
  shareText: string;
  insight: string;
}

export interface HeartAgeInput {
  systolic: number;
  diastolic: number;
  chronologicalAge: number;
  sex: 'male' | 'female';
  heightCm: number;
  weightKg: number;
}

/**
 * Estimates Heart Age from a given BP reading.
 *
 * Logic:
 * 1. Compute BMI from height/weight.
 * 2. Compute the "expected" base SBP at age 40 for this sex and BMI (the NHANES base).
 * 3. The user's measured SBP implies a "real" age via the inverse of the age regression.
 * 4. Clamp and round to a realistic range (18–100).
 */
export function estimateHeartAge(input: HeartAgeInput): HeartAgeResult {
  const { systolic, chronologicalAge, sex, heightCm, weightKg } = input;

  const bmi = weightKg / Math.pow(heightCm / 100, 2);

  // NHANES base SBP at age 40 for this sex
  let baseSBPAt40 = sex === 'male' ? 119 : 110;

  // BMI adjustment (mirror of adult.ts)
  if (bmi > 25) {
    baseSBPAt40 += (bmi - 25) * 0.47;
  } else if (bmi < 18.5) {
    baseSBPAt40 -= (18.5 - bmi) * 0.3;
  }

  // Invert the age-regression to find the implied age
  // Forward: if age > 40, SBP = baseSBPAt40 + (age - 40) * 0.56
  // Inverse: age = 40 + (SBP - baseSBPAt40) / 0.56
  //
  // For ages < 30, forward is: SBP = baseSBPAt40 - (30 - age) * 0.2
  // But for simplicity we use a single linear inversion from the age=40 pivot.
  let impliedAge = 40 + (systolic - baseSBPAt40) / 0.56;

  // For very low SBP (younger range), use the sub-30 regression inversely
  if (impliedAge < 30) {
    // Forward: SBP = baseSBPAt40 - (30 - age) * 0.2
    // Inverse: age = 30 - (baseSBPAt40 - SBP) / 0.2
    impliedAge = 30 - (baseSBPAt40 - systolic) / 0.2;
  }

  // Clamp to a realistic range
  const heartAge = Math.round(Math.max(18, Math.min(100, impliedAge)));
  const delta = heartAge - chronologicalAge;

  let verdict: HeartAgeResult['verdict'];
  let verdictLabel: string;
  let verdictEmoji: string;
  let insight: string;

  if (delta <= -5) {
    verdict = 'younger';
    verdictLabel = `${Math.abs(delta)} years YOUNGER`;
    verdictEmoji = '🏆';
    insight = `Your blood pressure suggests your cardiovascular system is functioning like someone ${Math.abs(delta)} years younger. This is an excellent sign. Keep up your current lifestyle habits.`;
  } else if (delta <= 3) {
    verdict = 'on-track';
    verdictLabel = 'Right On Track';
    verdictEmoji = '✅';
    insight = `Your blood pressure aligns with what we'd expect for your age. You're maintaining a healthy cardiovascular baseline for your demographic.`;
  } else {
    verdict = 'older';
    verdictLabel = `${delta} years OLDER`;
    verdictEmoji = '⚠️';
    insight = `Your blood pressure reading is trending higher than expected for your age. This doesn't mean you have hypertension—please consult a doctor to understand your individual cardiovascular profile.`;
  }

  const shareText = `I just checked my Heart Age on MyNormalBP.\n\nMy chronological age is ${chronologicalAge}, but my blood pressure suggests a Heart Age of ${heartAge}.\n\n${verdictEmoji} ${verdictLabel}\n\nFind yours at mynormalbp.com`;

  return {
    heartAge,
    chronologicalAge,
    delta,
    verdict,
    verdictLabel,
    verdictEmoji,
    shareText,
    insight,
  };
}

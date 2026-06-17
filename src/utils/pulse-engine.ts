export interface PulseResult {
  pulseRange: [number, number];
  ageGroup: string;
  bmi: number;
  reliability: 'Very Reliable' | 'Reliable' | 'Limited Data';
}

export interface PulseInput {
  ageValue: number;
  ageUnit: 'days' | 'weeks' | 'months' | 'years';
  sex: 'male' | 'female';
  heightCm: number;
  weightKg: number;
}

export function estimatePulse(input: PulseInput): PulseResult {
  const { ageValue, ageUnit, sex, heightCm, weightKg } = input;

  const ageInDays = convertToDays(ageValue, ageUnit);
  const ageInYears = ageInDays / 365.25;

  // Calculate BMI
  const bmi = weightKg / Math.pow(heightCm / 100, 2);

  // 1. Get Base Range and Age Group
  let baseMin: number;
  let baseMax: number;
  let ageGroup: string;

  if (ageInDays <= 28) {
    baseMin = 100;
    baseMax = 160;
    ageGroup = 'Neonate';
  } else if (ageInYears <= 1) {
    baseMin = 100;
    baseMax = 150;
    ageGroup = 'Infant';
  } else if (ageInYears <= 3) {
    baseMin = 90;
    baseMax = 140;
    ageGroup = 'Toddler';
  } else if (ageInYears <= 5) {
    baseMin = 80;
    baseMax = 120;
    ageGroup = 'Preschool';
  } else if (ageInYears <= 12) {
    baseMin = 70;
    baseMax = 110;
    ageGroup = 'School Age';
  } else if (ageInYears <= 18) {
    baseMin = 60;
    baseMax = 100;
    ageGroup = 'Teen';
  } else if (ageInYears <= 65) {
    baseMin = 60;
    baseMax = 100;
    ageGroup = 'Adult';
  } else {
    baseMin = 60;
    baseMax = 100;
    ageGroup = 'Older Adult';
  }

  // 2. Adjustments
  let adjustment = 0;

  // Gender Adjustment
  if (sex === 'female') {
    adjustment += 2;
  }

  // BMI Adjustment (Adults only - BMI not standard for pediatric pulse adjustment)
  if (ageInYears >= 19) {
    if (bmi < 18.5) {
      adjustment += 3;
    } else if (bmi < 25) {
      adjustment += 0;
    } else if (bmi < 30) {
      adjustment += 2;
    } else if (bmi < 35) {
      adjustment += 4;
    } else {
      adjustment += 6;
    }
  }

  return {
    pulseRange: [Math.round(baseMin + adjustment), Math.round(baseMax + adjustment)],
    ageGroup,
    bmi: Math.round(bmi * 10) / 10,
    reliability: ageInYears >= 19 ? 'Very Reliable' : 'Reliable' // More variability in pediatric resting pulse
  };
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

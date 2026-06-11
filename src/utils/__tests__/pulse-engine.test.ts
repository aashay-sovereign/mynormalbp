import { describe, it, expect } from 'vitest';
import { estimatePulse, type PulseInput } from '../pulse-engine';

describe('Pulse Engine', () => {
  it('calculates neonate pulse correctly (male, normal BMI)', () => {
    const input: PulseInput = {
      ageValue: 10,
      ageUnit: 'days',
      sex: 'male',
      heightCm: 50,
      weightKg: 3.5
    };
    const result = estimatePulse(input);
    expect(result.ageGroup).toBe('Neonate');
    expect(result.pulseRange).toEqual([100, 160]);
  });

  it('calculates infant pulse correctly (female, normal BMI)', () => {
    const input: PulseInput = {
      ageValue: 6,
      ageUnit: 'months',
      sex: 'female',
      heightCm: 65,
      weightKg: 7.5
    };
    const result = estimatePulse(input);
    expect(result.ageGroup).toBe('Infant');
    expect(result.pulseRange).toEqual([102, 152]); // +2 for female
  });

  it('calculates school age pulse correctly (male, underweight BMI)', () => {
    // BMI = 20 / (1.30^2) = 11.8 (Underweight < 18.5)
    // However, BMI adjustment is now disabled for children < 19
    const input: PulseInput = {
      ageValue: 10,
      ageUnit: 'years',
      sex: 'male',
      heightCm: 130,
      weightKg: 20
    };
    const result = estimatePulse(input);
    expect(result.ageGroup).toBe('School Age');
    expect(result.pulseRange).toEqual([70, 110]); // No BMI adjustment for < 19
  });

  it('calculates adult pulse correctly (female, obese BMI)', () => {
    // BMI = 95 / (1.70^2) = 32.8 (Obese 30-34.9 -> +4)
    const input: PulseInput = {
      ageValue: 35,
      ageUnit: 'years',
      sex: 'female',
      heightCm: 170,
      weightKg: 95
    };
    const result = estimatePulse(input);
    expect(result.ageGroup).toBe('Adult');
    expect(result.bmi).toBe(32.9);
    expect(result.pulseRange).toEqual([66, 106]); // +2 (female) + 4 (obese) = +6
  });

  it('calculates elderly pulse correctly (male, extremely obese BMI)', () => {
    // BMI = 120 / (1.75^2) = 41.5 (Obese >= 35 -> +6)
    const input: PulseInput = {
      ageValue: 70,
      ageUnit: 'years',
      sex: 'male',
      heightCm: 175,
      weightKg: 120
    };
    const result = estimatePulse(input);
    expect(result.ageGroup).toBe('Older Adult');
    expect(result.pulseRange).toEqual([66, 106]); // +6 for BMI >= 35
  });
});

import { z } from 'zod';

export const UserInputSchema = z.object({
  ageValue: z.number().min(0).max(120),
  ageUnit: z.enum(['days', 'weeks', 'months', 'years']),
  sex: z.enum(['male', 'female']),
  heightCm: z.number().min(40).max(250),
  weightKg: z.number().min(2).max(350),
  gestationalAgeWeeks: z.number().min(24).max(42).optional(),
}).refine((data) => {
  // If age is in days/weeks/months and < 1 month total, gestational age should be encouraged
  // but for simplicity we default to 40 if missing in the engine.
  return true;
}, {
  message: "Invalid input combination",
});

export type ValidatedUserInput = z.infer<typeof UserInputSchema>;

import { z } from 'zod';

/**
 * Nutrition contracts.
 * `Consultation*` mirror the existing capnutrition-bff DTOs field for field
 * (NutritionConsultationRequest / NutritionConsultationResponse), so the Spring Boot BFF can replace the mock as is.
 */

/** BFF: NutritionConsultationRequest */
export const ConsultationInput = z.object({
  weight: z.number().positive(),
  height: z.number().positive(),
  age: z.number().int().min(1),
  reason: z.string().trim().min(1),
});
export type ConsultationInput = z.infer<typeof ConsultationInput>;

/** BFF bmiCategory values (English, as the BFF returns them). */
export const BMI_CATEGORIES = ['Underweight', 'Normal weight', 'Overweight', 'Obese', 'Unknown'] as const;
export type BmiCategory = (typeof BMI_CATEGORIES)[number];

/** BFF: NutritionConsultationResponse */
export const Consultation = ConsultationInput.extend({
  id: z.number().int(),
  bmi: z.number().nullable(),
  bmiCategory: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().nullable(),
});
export type Consultation = z.infer<typeof Consultation>;

/** BFF: GlobalExceptionHandler validation response (400). */
export const BffValidationError = z.object({
  status: z.number(),
  message: z.string(),
  errors: z.record(z.string(), z.string()),
});
export type BffValidationError = z.infer<typeof BffValidationError>;

/** Same formula and thresholds as the BFF. */
export const calculateBmi = (weightKg: number, heightCm: number): number | null =>
  heightCm > 0 ? weightKg / (heightCm / 100) ** 2 : null;

export const bmiCategory = (bmi: number | null): BmiCategory => {
  if (bmi === null) return 'Unknown';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

/* ---- New for the platform: not in the BFF yet (backend backlog) ---- */

export const AppointmentInput = z.object({
  /** YYYY-MM-DD */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** HH:mm, 24 h */
  time: z.string().regex(/^\d{2}:\d{2}$/),
});
export type AppointmentInput = z.infer<typeof AppointmentInput>;

export const Appointment = AppointmentInput.extend({
  id: z.string(),
  consultationId: z.number().int(),
  employeeName: z.string(),
  email: z.string(),
  createdAt: z.string(),
});
export type Appointment = z.infer<typeof Appointment>;

/** Nutritionist view: each appointment with its consultation. */
export const AppointmentWithConsultation = Appointment.extend({ consultation: Consultation });
export type AppointmentWithConsultation = z.infer<typeof AppointmentWithConsultation>;

/** The signed-in employee's nutrition status. */
export const MyNutrition = z.object({
  consultation: Consultation.nullable(),
  appointment: Appointment.nullable(),
});
export type MyNutrition = z.infer<typeof MyNutrition>;

export const MealType = z.enum(['breakfast', 'lunch', 'snack', 'dinner']);
export type MealType = z.infer<typeof MealType>;

export const MealPlan = z.object({
  targets: z.object({
    calories: z.number(),
    proteinG: z.number(),
    carbsG: z.number(),
    fatsG: z.number(),
  }),
  meals: z.array(
    z.object({
      id: z.string(),
      type: MealType,
      /** HH:mm, 24 h */
      time: z.string(),
      /** In the requested language. */
      food: z.string(),
      kcal: z.number(),
    }),
  ),
});
export type MealPlan = z.infer<typeof MealPlan>;

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@wellness/api-client';
import {
  Appointment,
  AppointmentWithConsultation,
  Consultation,
  MealPlan,
  MyNutrition,
  type AppointmentInput,
  type ConsultationInput,
  type Locale,
} from '@wellness/contracts';

const keys = {
  me: ['nutrition', 'me'] as const,
  mealPlan: (locale: Locale) => ['nutrition', 'meal-plan', locale] as const,
  appointments: ['nutrition', 'appointments'] as const,
};

export const useMyNutrition = () => useQuery({ queryKey: keys.me, queryFn: () => api.get('/api/nutrition/me', MyNutrition) });

export const useMealPlan = (locale: Locale, enabled: boolean) =>
  useQuery({ queryKey: keys.mealPlan(locale), queryFn: () => api.get('/api/nutrition/meal-plan', MealPlan), enabled });

export const useNutritionistAppointments = () =>
  useQuery({
    queryKey: keys.appointments,
    queryFn: () => api.get('/api/nutrition/appointments', z.array(AppointmentWithConsultation)),
  });

const useInvalidateNutrition = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ['nutrition'] });
};

/** POST /api/consultations: same endpoint and body as capnutrition-bff. */
export const useCreateConsultation = () => {
  const invalidate = useInvalidateNutrition();
  return useMutation({ meta: { success: 'snackbar.nutrition.consultationSaved' },
    mutationFn: (input: ConsultationInput) => api.post('/api/consultations', Consultation, input),
    onSuccess: invalidate,
  });
};

/** PUT /api/consultations/{id}: same endpoint and body as capnutrition-bff. */
export const useUpdateConsultation = () => {
  const invalidate = useInvalidateNutrition();
  return useMutation({ meta: { success: 'snackbar.nutrition.consultationUpdated' },
    mutationFn: ({ id, input }: { id: number; input: ConsultationInput }) =>
      api.put(`/api/consultations/${id}`, Consultation, input),
    onSuccess: invalidate,
  });
};

export const useBookAppointment = () => {
  const invalidate = useInvalidateNutrition();
  return useMutation({ meta: { success: 'snackbar.nutrition.appointmentBooked' },
    mutationFn: (input: AppointmentInput) => api.post('/api/nutrition/appointments', Appointment, input),
    onSuccess: invalidate,
  });
};

export const useCancelAppointment = () => {
  const invalidate = useInvalidateNutrition();
  return useMutation({ meta: { success: 'snackbar.nutrition.appointmentCancelled' },
    mutationFn: (id: string) => api.delete(`/api/nutrition/appointments/${id}`),
    onSuccess: invalidate,
  });
};

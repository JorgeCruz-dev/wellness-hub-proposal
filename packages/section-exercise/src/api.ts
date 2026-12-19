import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@wellness/api-client';
import { Enrollment, ExerciseOverview, GoalInput, Workout, WorkoutPlan, type Locale, type WorkoutInput } from '@wellness/contracts';

export const useExerciseOverview = (locale: Locale) =>
  useQuery({ queryKey: ['exercise', 'me', locale], queryFn: () => api.get('/api/exercise/me', ExerciseOverview) });

export const usePlans = (locale: Locale) =>
  useQuery({ queryKey: ['exercise', 'plans', locale], queryFn: () => api.get('/api/exercise/plans', z.array(WorkoutPlan)) });

export const useWorkouts = () =>
  useQuery({ queryKey: ['exercise', 'workouts'], queryFn: () => api.get('/api/exercise/workouts', z.array(Workout)) });

const useInvalidate = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ['exercise'] });
};

export const useSaveWorkout = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.exercise.workoutSaved' },
    mutationFn: ({ id, input }: { id?: string; input: WorkoutInput }) =>
      id ? api.put(`/api/exercise/workouts/${id}`, Workout, input) : api.post('/api/exercise/workouts', Workout, input),
    onSuccess: invalidate,
  });
};

export const useDeleteWorkout = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.exercise.workoutDeleted' }, mutationFn: (id: string) => api.delete(`/api/exercise/workouts/${id}`), onSuccess: invalidate });
};

export const useEnroll = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.exercise.planStarted' }, mutationFn: (planId: string) => api.post('/api/exercise/enrollment', Enrollment, { planId }), onSuccess: invalidate });
};

export const useLeavePlan = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.exercise.planLeft' }, mutationFn: () => api.delete('/api/exercise/enrollment'), onSuccess: invalidate });
};

export const useSetGoal = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.exercise.goalSaved' }, mutationFn: (goalMinutes: number) => api.put('/api/exercise/goal', GoalInput, { goalMinutes }), onSuccess: invalidate });
};

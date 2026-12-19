import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@wellness/api-client';
import { Budget, Lesson, LessonSummary, SavingsGoal, type Locale, type SavingsGoalInput } from '@wellness/contracts';

export const useLessons = (locale: Locale) =>
  useQuery({ queryKey: ['finance', 'lessons', locale], queryFn: () => api.get('/api/finance/lessons', z.array(LessonSummary)) });

export const useLesson = (id: string, locale: Locale) =>
  useQuery({ queryKey: ['finance', 'lesson', id, locale], queryFn: () => api.get(`/api/finance/lessons/${id}`, Lesson) });

export const useBudget = (locale: Locale) =>
  useQuery({ queryKey: ['finance', 'budget', locale], queryFn: () => api.get('/api/finance/budget', Budget) });

export const useGoals = (locale: Locale) =>
  useQuery({ queryKey: ['finance', 'goals', locale], queryFn: () => api.get('/api/finance/goals', z.array(SavingsGoal)) });

const useInvalidate = (key: string) => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ['finance', key] });
};

export const useCompleteLesson = () => {
  const client = useQueryClient();
  return useMutation({ meta: { success: 'snackbar.finance.quizSaved' },
    mutationFn: ({ id, score }: { id: string; score: number }) => api.post(`/api/finance/lessons/${id}/complete`, LessonSummary, { score }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['finance'] }),
  });
};

export const useSaveBudget = () => {
  const invalidate = useInvalidate('budget');
  return useMutation({ meta: { success: 'snackbar.finance.budgetSaved' }, mutationFn: (budget: Budget) => api.put('/api/finance/budget', Budget, budget), onSuccess: invalidate });
};

export const useSaveGoal = () => {
  const invalidate = useInvalidate('goals');
  return useMutation({ meta: { success: 'snackbar.finance.goalSaved' },
    mutationFn: ({ id, input }: { id?: string; input: SavingsGoalInput }) =>
      id ? api.put(`/api/finance/goals/${id}`, SavingsGoal, input) : api.post('/api/finance/goals', SavingsGoal, input),
    onSuccess: invalidate,
  });
};

export const useDeleteGoal = () => {
  const invalidate = useInvalidate('goals');
  return useMutation({ meta: { success: 'snackbar.finance.goalDeleted' }, mutationFn: (id: string) => api.delete(`/api/finance/goals/${id}`), onSuccess: invalidate });
};

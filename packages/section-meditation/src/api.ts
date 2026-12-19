import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@wellness/api-client';
import { Completion, MeditationSession, MeditationStats, type CompletionInput, type Locale, type MeditationCategory } from '@wellness/contracts';

export const useSessions = (locale: Locale, category: MeditationCategory | null) =>
  useQuery({
    queryKey: ['meditation', 'sessions', locale, category],
    queryFn: () => api.get(`/api/meditation/sessions${category ? `?category=${category}` : ''}`, z.array(MeditationSession)),
  });

export const useSession = (id: string, locale: Locale) =>
  useQuery({ queryKey: ['meditation', 'session', id, locale], queryFn: () => api.get(`/api/meditation/sessions/${id}`, MeditationSession) });

export const useMeditationStats = (locale: Locale) =>
  useQuery({ queryKey: ['meditation', 'me', locale], queryFn: () => api.get('/api/meditation/me', MeditationStats) });

export const useCompleteSession = () => {
  const client = useQueryClient();
  return useMutation({ meta: { success: 'snackbar.meditation.sessionSaved' },
    mutationFn: (input: CompletionInput) => api.post('/api/meditation/completions', Completion, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['meditation', 'me'] }),
  });
};

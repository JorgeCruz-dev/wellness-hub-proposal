import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { api } from '@wellness/api-client';
import {
  MentalOverview,
  MoodEntry,
  SessionRequest,
  SupportContact,
  type Locale,
  type MoodInput,
  type SessionRequestInput,
} from '@wellness/contracts';

export const useMentalOverview = () =>
  useQuery({ queryKey: ['mental', 'me'], queryFn: () => api.get('/api/mental-health/me', MentalOverview) });

export const useMoodHistory = () =>
  useQuery({ queryKey: ['mental', 'moods'], queryFn: () => api.get('/api/mental-health/moods', z.array(MoodEntry)) });

export const useSupportContacts = (locale: Locale) =>
  useQuery({ queryKey: ['mental', 'support', locale], queryFn: () => api.get('/api/mental-health/support', z.array(SupportContact)) });

export const useSessionRequests = () =>
  useQuery({ queryKey: ['mental', 'requests'], queryFn: () => api.get('/api/mental-health/session-requests', z.array(SessionRequest)) });

const useInvalidate = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ['mental'] });
};

export const useSaveMood = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.mental.checkInSaved' },
    mutationFn: ({ id, input }: { id?: string; input: MoodInput }) =>
      id ? api.put(`/api/mental-health/moods/${id}`, MoodEntry, input) : api.post('/api/mental-health/moods', MoodEntry, input),
    onSuccess: invalidate,
  });
};

export const useDeleteMood = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.mental.checkInDeleted' }, mutationFn: (id: string) => api.delete(`/api/mental-health/moods/${id}`), onSuccess: invalidate });
};

export const useRequestSession = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.mental.requestSent' },
    mutationFn: (input: SessionRequestInput) => api.post('/api/mental-health/session-requests', SessionRequest, input),
    onSuccess: invalidate,
  });
};

export const useCancelSession = () => {
  const invalidate = useInvalidate();
  return useMutation({ meta: { success: 'snackbar.mental.requestCancelled' }, mutationFn: (id: string) => api.delete(`/api/mental-health/session-requests/${id}`), onSuccess: invalidate });
};

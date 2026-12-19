import { useQuery } from '@tanstack/react-query';
import { api } from '@wellness/api-client';
import { Profile } from '@wellness/contracts';
import { useSession } from './SessionContext';

/** The signed-in user from GET /api/me (the BFF reads it from the session cookie). */
export const useProfile = () => {
  const { auth, role } = useSession();
  return useQuery({
    queryKey: ['me', role],
    queryFn: () => api.get('/api/me', Profile),
    enabled: auth !== null,
    placeholderData: auth?.profile,
  });
};

import { useQuery } from '@tanstack/react-query';
import { api } from '@wellness/api-client';
import { Profile } from '@wellness/contracts';
import { useSession } from './SessionContext';

export const useProfile = () => {
  const { role } = useSession();
  return useQuery({ queryKey: ['me', role], queryFn: () => api.get('/api/me', Profile) });
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ContentItem,
  PublicContent,
  page,
  type ContentItemInput,
  type ContentStatus,
  type Locale,
  type SectionKey,
} from '@wellness/contracts';
import { api } from './http';

const PublicPage = page(PublicContent);
const AdminPage = page(ContentItem);

export const contentKeys = {
  published: (section: SectionKey, locale: Locale) => ['content', 'published', section, locale] as const,
  admin: (status: ContentStatus | 'all') => ['content', 'admin', status] as const,
};

/** Published content of one section, in the current language. */
export const usePublishedContent = (section: SectionKey, locale: Locale) =>
  useQuery({
    queryKey: contentKeys.published(section, locale),
    queryFn: () => api.get(`/api/content?section=${section}&size=50`, PublicPage),
  });

export const useAdminContent = (status: ContentStatus | 'all') =>
  useQuery({
    queryKey: contentKeys.admin(status),
    queryFn: () => api.get(`/api/admin/content?size=100${status === 'all' ? '' : `&status=${status}`}`, AdminPage),
  });

export const useChangeContentStatus = () => {
  const client = useQueryClient();
  return useMutation({ meta: { success: 'snackbar.content.statusChanged' },
    mutationFn: ({ id, status }: { id: string; status: ContentStatus }) =>
      api.put(`/api/admin/content/${id}/status`, ContentItem, { status }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['content'] }),
  });
};

export const useCreateContent = () => {
  const client = useQueryClient();
  return useMutation({ meta: { success: 'snackbar.content.created' },
    mutationFn: (input: ContentItemInput) => api.post('/api/admin/content', ContentItem, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ['content'] }),
  });
};

export const useDeleteContent = () => {
  const client = useQueryClient();
  return useMutation({ meta: { success: 'snackbar.content.deleted' },
    mutationFn: (id: string) => api.delete(`/api/admin/content/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['content'] }),
  });
};

import { MutationCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './http';

/**
 * What a save shows when it finishes. Set it on each useMutation as `meta`.
 * `success` and `error` are translation keys in the shell's `common` namespace.
 * `silent` turns the message off (for saves that already show their own result).
 */
export type MutationFeedback = { success?: string; error?: string; silent?: boolean };

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: MutationFeedback;
  }
}

export type MutationNotifier = {
  success: (feedback: MutationFeedback) => void;
  error: (feedback: MutationFeedback, error: unknown) => void;
};

export const createQueryClient = (notify?: MutationNotifier) =>
  new QueryClient({
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _context, mutation) => {
        const meta = mutation.meta ?? {};
        if (!meta.silent) notify?.success(meta);
      },
      onError: (error, _variables, _context, mutation) => {
        notify?.error(mutation.meta ?? {}, error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
      },
    },
  });

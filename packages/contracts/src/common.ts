import { z } from 'zod';

/** The five wellness sections of the ecosystem. */
export const SectionKey = z.enum(['mental-health', 'exercise', 'nutrition', 'meditation', 'finance']);
export type SectionKey = z.infer<typeof SectionKey>;
export const SECTION_KEYS = SectionKey.options;

export const Locale = z.enum(['en', 'es']);
export type Locale = z.infer<typeof Locale>;
export const DEFAULT_LOCALE: Locale = 'en';

/** Text stored in both languages (seed data and admin editor). The API returns one language per request. */
export const LocalizedText = z.object({ en: z.string(), es: z.string() });
export type LocalizedText = z.infer<typeof LocalizedText>;

export const Id = z.string().min(1);

export const Timestamps = z.object({
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

/** Paged list envelope returned by every GET collection endpoint. */
export const page = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    items: z.array(item),
    page: z.number().int().min(1),
    size: z.number().int().min(1),
    total: z.number().int().min(0),
  });
export type Page<T> = { items: T[]; page: number; size: number; total: number };

export const ApiProblem = z.object({
  status: z.number(),
  title: z.string(),
  detail: z.string().optional(),
});
export type ApiProblem = z.infer<typeof ApiProblem>;

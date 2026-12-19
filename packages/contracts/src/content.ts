import { z } from 'zod';
import { LocalizedText, SectionKey, Timestamps } from './common';

/** Editorial workflow: only `published` content is visible to users. */
export const ContentStatus = z.enum(['draft', 'in_review', 'published']);
export type ContentStatus = z.infer<typeof ContentStatus>;

export const ContentType = z.enum(['resource', 'lesson', 'meditation', 'recipe', 'workout_plan']);
export type ContentType = z.infer<typeof ContentType>;

/** Admin view: both languages, any status. */
export const ContentItem = Timestamps.extend({
  id: z.string(),
  section: SectionKey,
  type: ContentType,
  status: ContentStatus,
  title: LocalizedText,
  summary: LocalizedText,
  author: z.string(),
});
export type ContentItem = z.infer<typeof ContentItem>;

export const ContentItemInput = ContentItem.pick({ section: true, type: true, title: true, summary: true });
export type ContentItemInput = z.infer<typeof ContentItemInput>;

export const ContentStatusChange = z.object({ status: ContentStatus });
export type ContentStatusChange = z.infer<typeof ContentStatusChange>;

/** User view: published only, text in the requested language. */
export const PublicContent = z.object({
  id: z.string(),
  section: SectionKey,
  type: ContentType,
  title: z.string(),
  summary: z.string(),
});
export type PublicContent = z.infer<typeof PublicContent>;

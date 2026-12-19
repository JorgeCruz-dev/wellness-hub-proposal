import { z } from 'zod';

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

/** 1 = rough, 5 = great. */
export const Mood = z.number().int().min(1).max(5);
export type Mood = z.infer<typeof Mood>;

export const MoodTag = z.enum(['work', 'sleep', 'family', 'health', 'social', 'money']);
export type MoodTag = z.infer<typeof MoodTag>;

export const MoodInput = z.object({
  date: IsoDate,
  mood: Mood,
  tags: z.array(MoodTag).max(6),
  note: z.string().max(280).optional(),
});
export type MoodInput = z.infer<typeof MoodInput>;

export const MoodEntry = MoodInput.extend({ id: z.string(), createdAt: z.string() });
export type MoodEntry = z.infer<typeof MoodEntry>;

/** Private to the employee: admins and the wellness team never see individual check-ins. */
export const MentalOverview = z.object({
  today: MoodEntry.nullable(),
  /** Last 14 days, oldest first. */
  days: z.array(z.object({ date: IsoDate, mood: Mood.nullable() })).length(14),
  average7: z.number().nullable(),
  checkInsThisWeek: z.number().int().min(0),
  topTags: z.array(MoodTag).max(3),
});
export type MentalOverview = z.infer<typeof MentalOverview>;

export const SupportKind = z.enum(['emergency', 'eap', 'counseling', 'peer']);
export type SupportKind = z.infer<typeof SupportKind>;

export const SupportContact = z.object({
  id: z.string(),
  kind: SupportKind,
  name: z.string(),
  description: z.string(),
  phone: z.string().optional(),
  hours: z.string(),
});
export type SupportContact = z.infer<typeof SupportContact>;

export const SessionMode = z.enum(['video', 'phone', 'in_person']);
export type SessionMode = z.infer<typeof SessionMode>;

export const SessionRequestInput = z.object({
  preferredDate: IsoDate,
  mode: SessionMode,
  note: z.string().max(280).optional(),
});
export type SessionRequestInput = z.infer<typeof SessionRequestInput>;

export const SessionRequest = SessionRequestInput.extend({
  id: z.string(),
  status: z.enum(['requested', 'confirmed']),
  createdAt: z.string(),
});
export type SessionRequest = z.infer<typeof SessionRequest>;

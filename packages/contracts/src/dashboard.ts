import { z } from 'zod';
import { SectionKey } from './common';

export const SectionProgress = z.object({
  section: SectionKey,
  /** 0 to 100 */
  progress: z.number().min(0).max(100),
  /** Short status already localized by the API, e.g. "3 of 5 workouts this week". */
  headline: z.string(),
});
export type SectionProgress = z.infer<typeof SectionProgress>;

export const Suggestion = z.object({
  id: z.string(),
  section: SectionKey,
  title: z.string(),
  minutes: z.number().int().positive(),
});
export type Suggestion = z.infer<typeof Suggestion>;

export const DashboardSummary = z.object({
  /** Personal wellness score, 0 to 100. */
  wellnessScore: z.number().min(0).max(100),
  streakDays: z.number().int().min(0),
  sections: z.array(SectionProgress),
  suggestions: z.array(Suggestion),
});
export type DashboardSummary = z.infer<typeof DashboardSummary>;

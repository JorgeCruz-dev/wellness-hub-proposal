import { z } from 'zod';

export const MeditationCategory = z.enum(['focus', 'stress', 'sleep', 'breathing']);
export type MeditationCategory = z.infer<typeof MeditationCategory>;

/** Breathing rhythm for the player's guide, in seconds per phase. Hold can be 0. */
export const BreathPattern = z.object({ inhale: z.number().positive(), hold: z.number().min(0), exhale: z.number().positive() });
export type BreathPattern = z.infer<typeof BreathPattern>;

/** A guided session, returned in the requested language. */
export const MeditationSession = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: MeditationCategory,
  minutes: z.number().int().positive(),
  breath: BreathPattern,
  /** Short guidance lines the player cycles through. */
  guidance: z.array(z.string()).min(1),
});
export type MeditationSession = z.infer<typeof MeditationSession>;

export const CompletionInput = z.object({
  sessionId: z.string(),
  /** Minutes actually practiced; can be less than the session length. */
  minutes: z.number().int().min(1).max(120),
});
export type CompletionInput = z.infer<typeof CompletionInput>;

export const Completion = CompletionInput.extend({ id: z.string(), date: z.string(), title: z.string() });
export type Completion = z.infer<typeof Completion>;

/** Personal practice stats for the signed-in employee. */
export const MeditationStats = z.object({
  streakDays: z.number().int().min(0),
  totalMinutes: z.number().int().min(0),
  sessionsCompleted: z.number().int().min(0),
  /** Last 7 days, oldest first. */
  days: z.array(z.object({ date: z.string(), minutes: z.number().int().min(0) })).length(7),
  recent: z.array(Completion).max(5),
});
export type MeditationStats = z.infer<typeof MeditationStats>;

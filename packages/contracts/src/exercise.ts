import { z } from 'zod';

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

export const FitnessLevel = z.enum(['beginner', 'intermediate', 'advanced']);
export type FitnessLevel = z.infer<typeof FitnessLevel>;

export const ActivityType = z.enum(['walking', 'running', 'cycling', 'strength', 'yoga', 'swimming', 'other']);
export type ActivityType = z.infer<typeof ActivityType>;

export const Intensity = z.enum(['light', 'moderate', 'vigorous']);
export type Intensity = z.infer<typeof Intensity>;

/** A plan in the catalog, returned in the requested language. */
export const WorkoutPlan = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  level: FitnessLevel,
  weeks: z.number().int().positive(),
  sessionsPerWeek: z.number().int().positive(),
  minutesPerSession: z.number().int().positive(),
  sessions: z.array(z.object({ title: z.string(), activity: ActivityType, minutes: z.number().int().positive() })),
});
export type WorkoutPlan = z.infer<typeof WorkoutPlan>;

export const WorkoutInput = z.object({
  date: IsoDate,
  activity: ActivityType,
  minutes: z.number().int().min(5, 'At least 5 minutes').max(300, 'At most 300 minutes'),
  intensity: Intensity,
  notes: z.string().max(200).optional(),
});
export type WorkoutInput = z.infer<typeof WorkoutInput>;

export const Workout = WorkoutInput.extend({ id: z.string(), createdAt: z.string() });
export type Workout = z.infer<typeof Workout>;

export const Enrollment = z.object({
  planId: z.string(),
  title: z.string(),
  startedOn: IsoDate,
  completedSessions: z.number().int().min(0),
  totalSessions: z.number().int().positive(),
  nextSession: z.object({ title: z.string(), activity: ActivityType, minutes: z.number() }).nullable(),
});
export type Enrollment = z.infer<typeof Enrollment>;

/** Personal exercise overview for the signed-in employee. Only they see it. */
export const ExerciseOverview = z.object({
  goalMinutes: z.number().int().positive(),
  weekMinutes: z.number().int().min(0),
  workoutsThisWeek: z.number().int().min(0),
  streakDays: z.number().int().min(0),
  /** Last 7 days, oldest first. */
  days: z.array(z.object({ date: IsoDate, minutes: z.number().int().min(0) })).length(7),
  enrollment: Enrollment.nullable(),
});
export type ExerciseOverview = z.infer<typeof ExerciseOverview>;

export const GoalInput = z.object({ goalMinutes: z.number().int().min(30).max(1500) });
export type GoalInput = z.infer<typeof GoalInput>;

export const EnrollInput = z.object({ planId: z.string() });
export type EnrollInput = z.infer<typeof EnrollInput>;

/** WHO guideline used as the default weekly goal: 150 minutes of moderate activity. */
export const DEFAULT_GOAL_MINUTES = 150;

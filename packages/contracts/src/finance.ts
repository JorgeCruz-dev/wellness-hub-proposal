import { z } from 'zod';

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const Money = z.number().min(0).max(100_000_000);

export const QuizQuestion = z.object({
  question: z.string(),
  options: z.array(z.string()).min(2),
  answer: z.number().int().min(0),
  explanation: z.string(),
});
export type QuizQuestion = z.infer<typeof QuizQuestion>;

export const LessonSummary = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  minutes: z.number().int().positive(),
  topic: z.enum(['basics', 'saving', 'debt', 'benefits', 'investing']),
  completed: z.boolean(),
  /** Best quiz score, 0 to 100. Null until the lesson is completed. */
  score: z.number().int().min(0).max(100).nullable(),
});
export type LessonSummary = z.infer<typeof LessonSummary>;

export const Lesson = LessonSummary.extend({
  body: z.array(z.string()).min(1),
  quiz: z.array(QuizQuestion).min(1),
});
export type Lesson = z.infer<typeof Lesson>;

export const LessonResult = z.object({ score: z.number().int().min(0).max(100) });
export type LessonResult = z.infer<typeof LessonResult>;

/** 50/30/20 rule: needs, wants, savings. */
export const BudgetKind = z.enum(['needs', 'wants', 'savings']);
export type BudgetKind = z.infer<typeof BudgetKind>;

export const BudgetLine = z.object({ id: z.string(), name: z.string().min(1).max(60), kind: BudgetKind, amount: Money });
export type BudgetLine = z.infer<typeof BudgetLine>;

export const Budget = z.object({ monthlyIncome: Money, lines: z.array(BudgetLine).max(40) });
export type Budget = z.infer<typeof Budget>;

export const SavingsGoalInput = z.object({
  name: z.string().min(1, 'Required').max(60),
  target: z.number().positive().max(100_000_000),
  saved: Money,
  targetDate: IsoDate,
});
export type SavingsGoalInput = z.infer<typeof SavingsGoalInput>;

export const SavingsGoal = SavingsGoalInput.extend({ id: z.string(), createdAt: z.string() });
export type SavingsGoal = z.infer<typeof SavingsGoal>;

/** Amounts are shown in Mexican pesos in the demo. */
export const CURRENCY = 'MXN';

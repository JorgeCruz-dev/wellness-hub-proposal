import { http, HttpResponse } from 'msw';
import {
  Budget,
  LessonResult,
  SavingsGoalInput,
  type BudgetKind,
  type Lesson,
  type LessonSummary,
  type Locale,
  type LocalizedText,
  type SavingsGoal,
} from '@wellness/contracts';
import seed from '../seed/finance.json';
import { collection, newId, now } from '../store';
import { latency, localeOf, problem, t } from '../http';
import { isoDay } from '../days';

type L<T> = { en: T; es: T };
type StoredLesson = {
  id: string;
  topic: LessonSummary['topic'];
  minutes: number;
  title: LocalizedText;
  summary: LocalizedText;
  body: L<string[]>;
  quiz: { answer: number; question: LocalizedText; options: L<string[]>; explanation: LocalizedText }[];
};
/** Seeded names are stored in both languages; names the employee types are kept as typed. */
type Name = string | LocalizedText;
type StoredBudget = { id: 'me'; monthlyIncome: number; lines: { id: string; name: Name; kind: BudgetKind; amount: number }[] };
type StoredGoal = Omit<SavingsGoal, 'name'> & { name: Name };

const lessons = collection<StoredLesson>('finance:lessons', () => seed.lessons as StoredLesson[]);
const progress = collection<{ id: string; score: number }>('finance:progress', () =>
  seed.completed.map((c) => ({ id: c.lessonId, score: c.score })),
);
const budgets = collection<StoredBudget>('finance:budget', () => [
  { id: 'me', monthlyIncome: seed.budget.monthlyIncome, lines: seed.budget.lines as StoredBudget['lines'] },
]);
const goals = collection<StoredGoal>('finance:goals', () =>
  seed.goals.map((g) => {
    const [y, m] = isoDay(0).split('-').map(Number);
    const date = new Date(y!, m! - 1 + g.monthsAhead, 1);
    const targetDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
    return { id: g.id, name: g.name, target: g.target, saved: g.saved, targetDate, createdAt: now() };
  }),
);

const nameIn = (name: Name, locale: Locale) => (typeof name === 'string' ? name : t(name, locale));

const summaryOf = (l: StoredLesson, locale: Locale): LessonSummary => {
  const done = progress.find(l.id);
  return { id: l.id, topic: l.topic, minutes: l.minutes, title: t(l.title, locale), summary: t(l.summary, locale), completed: Boolean(done), score: done?.score ?? null };
};

const lessonOf = (l: StoredLesson, locale: Locale): Lesson => ({
  ...summaryOf(l, locale),
  body: l.body[locale],
  quiz: l.quiz.map((q) => ({ answer: q.answer, question: t(q.question, locale), options: q.options[locale], explanation: t(q.explanation, locale) })),
});

const budgetOf = (locale: Locale): Budget => {
  const b = budgets.find('me')!;
  return { monthlyIncome: b.monthlyIncome, lines: b.lines.map((line) => ({ ...line, name: nameIn(line.name, locale) })) };
};

const goalOf = (g: StoredGoal, locale: Locale): SavingsGoal => ({ ...g, name: nameIn(g.name, locale) });

const invalid = (issues: { path: PropertyKey[]; message: string }[]) =>
  problem(400, 'Validation failed', issues.map((i) => `${i.path.map(String).join('.') || 'body'}: ${i.message}`).join('; '));

export const financeHandlers = [
  http.get('/api/finance/lessons', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    return HttpResponse.json(lessons.all().map((l) => summaryOf(l, locale)));
  }),

  http.get('/api/finance/lessons/:id', async ({ request, params }) => {
    await latency();
    const lesson = lessons.find(String(params.id));
    return lesson ? HttpResponse.json(lessonOf(lesson, localeOf(request))) : problem(404, 'Not Found', 'Lesson not found');
  }),

  /** Records a finished lesson; keeps the best score. */
  http.post('/api/finance/lessons/:id/complete', async ({ request, params }) => {
    await latency();
    const id = String(params.id);
    if (!lessons.find(id)) return problem(404, 'Not Found', 'Lesson not found');
    const body = LessonResult.safeParse(await request.json().catch(() => null));
    if (!body.success) return invalid(body.error.issues);
    const previous = progress.find(id);
    if (previous) progress.replace(id, { id, score: Math.max(previous.score, body.data.score) });
    else progress.insert({ id, score: body.data.score });
    return HttpResponse.json(summaryOf(lessons.find(id)!, localeOf(request)));
  }),

  http.get('/api/finance/budget', async ({ request }) => {
    await latency();
    return HttpResponse.json(budgetOf(localeOf(request)));
  }),

  /** Replaces the whole budget (income and lines). */
  http.put('/api/finance/budget', async ({ request }) => {
    await latency();
    const body = Budget.safeParse(await request.json().catch(() => null));
    if (!body.success) return invalid(body.error.issues);
    const locale = localeOf(request);
    const stored = budgets.find('me')!;
    // Keep both languages for seeded names the employee did not rename.
    const lines = body.data.lines.map((line) => {
      const old = stored.lines.find((o) => o.id === line.id);
      const keep = old && typeof old.name !== 'string' && nameIn(old.name, locale) === line.name;
      return { ...line, name: keep ? old.name : line.name };
    });
    budgets.replace('me', { id: 'me', monthlyIncome: body.data.monthlyIncome, lines });
    return HttpResponse.json(budgetOf(locale));
  }),

  http.get('/api/finance/goals', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    return HttpResponse.json(goals.all().map((g) => goalOf(g, locale)));
  }),

  http.post('/api/finance/goals', async ({ request }) => {
    await latency();
    const body = SavingsGoalInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return invalid(body.error.issues);
    const goal = goals.insert({ ...body.data, id: newId(), createdAt: now() });
    return HttpResponse.json(goalOf(goal, localeOf(request)), { status: 201 });
  }),

  http.put('/api/finance/goals/:id', async ({ request, params }) => {
    await latency();
    const existing = goals.find(String(params.id));
    if (!existing) return problem(404, 'Not Found', 'Goal not found');
    const body = SavingsGoalInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return invalid(body.error.issues);
    const locale = localeOf(request);
    const keepName = typeof existing.name !== 'string' && nameIn(existing.name, locale) === body.data.name;
    const updated = goals.replace(existing.id, { ...existing, ...body.data, name: keepName ? existing.name : body.data.name })!;
    return HttpResponse.json(goalOf(updated, locale));
  }),

  http.delete('/api/finance/goals/:id', async ({ params }) => {
    await latency();
    return goals.remove(String(params.id)) ? new HttpResponse(null, { status: 204 }) : problem(404, 'Not Found', 'Goal not found');
  }),
];

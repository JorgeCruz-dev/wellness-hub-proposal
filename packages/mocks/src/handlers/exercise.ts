import { http, HttpResponse } from 'msw';
import {
  DEFAULT_GOAL_MINUTES,
  EnrollInput,
  GoalInput,
  WorkoutInput,
  type ActivityType,
  type Enrollment,
  type ExerciseOverview,
  type FitnessLevel,
  type Intensity,
  type Locale,
  type LocalizedText,
  type Workout,
  type WorkoutPlan,
} from '@wellness/contracts';
import seed from '../seed/exercise.json';
import { collection, newId, now } from '../store';
import { latency, localeOf, problem, t } from '../http';
import { isoDay, lastDays, streakFrom } from '../days';

type StoredPlan = {
  id: string;
  level: FitnessLevel;
  weeks: number;
  sessionsPerWeek: number;
  minutesPerSession: number;
  title: LocalizedText;
  description: LocalizedText;
  sessions: { title: LocalizedText; activity: ActivityType; minutes: number }[];
};
type Settings = { id: 'me'; goalMinutes: number; enrollment: { planId: string; startedOn: string } | null };

const plans = collection<StoredPlan>('exercise:plans', () => seed.plans as StoredPlan[]);
const workouts = collection<Workout>('exercise:workouts', () =>
  seed.workouts.map((w) => ({
    id: newId(),
    date: isoDay(-w.daysAgo),
    activity: w.activity as ActivityType,
    minutes: w.minutes,
    intensity: w.intensity as Intensity,
    createdAt: now(),
  })),
);
const settings = collection<Settings>('exercise:settings', () => [
  { id: 'me', goalMinutes: DEFAULT_GOAL_MINUTES, enrollment: { planId: 'p-start', startedOn: isoDay(-6) } },
]);

const mySettings = () => settings.find('me')!;

const localizePlan = (plan: StoredPlan, locale: Locale): WorkoutPlan => ({
  ...plan,
  title: t(plan.title, locale),
  description: t(plan.description, locale),
  sessions: plan.sessions.map((s) => ({ ...s, title: t(s.title, locale) })),
});

const byNewest = (a: Workout, b: Workout) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);

const enrollmentOf = (locale: Locale): Enrollment | null => {
  const current = mySettings().enrollment;
  const plan = current && plans.find(current.planId);
  if (!current || !plan) return null;
  const totalSessions = plan.weeks * plan.sessionsPerWeek;
  const done = Math.min(totalSessions, workouts.all().filter((w) => w.date >= current.startedOn).length);
  const next = done < totalSessions ? plan.sessions[done % plan.sessions.length]! : null;
  return {
    planId: plan.id,
    title: t(plan.title, locale),
    startedOn: current.startedOn,
    completedSessions: done,
    totalSessions,
    nextSession: next && { ...next, title: t(next.title, locale) },
  };
};

const validationFailed = (issues: { path: PropertyKey[]; message: string }[]) =>
  HttpResponse.json(
    { status: 400, title: 'Validation failed', detail: issues.map((i) => `${String(i.path[0] ?? 'body')}: ${i.message}`).join('; ') },
    { status: 400 },
  );

export const exerciseHandlers = [
  http.get('/api/exercise/plans', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    return HttpResponse.json(plans.all().map((plan) => localizePlan(plan, locale)));
  }),

  http.get('/api/exercise/me', async ({ request }) => {
    await latency();
    const days = lastDays(7);
    const recent = workouts.all().filter((w) => w.date >= days[0]! && w.date <= days[6]!);
    const minutesByDay = new Map<string, number>();
    for (const w of recent) minutesByDay.set(w.date, (minutesByDay.get(w.date) ?? 0) + w.minutes);
    const overview: ExerciseOverview = {
      goalMinutes: mySettings().goalMinutes,
      weekMinutes: recent.reduce((sum, w) => sum + w.minutes, 0),
      workoutsThisWeek: recent.length,
      streakDays: streakFrom(new Set(workouts.all().map((w) => w.date))),
      days: days.map((date) => ({ date, minutes: minutesByDay.get(date) ?? 0 })),
      enrollment: enrollmentOf(localeOf(request)),
    };
    return HttpResponse.json(overview);
  }),

  http.put('/api/exercise/goal', async ({ request }) => {
    await latency();
    const body = GoalInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return validationFailed(body.error.issues);
    settings.replace('me', { ...mySettings(), goalMinutes: body.data.goalMinutes });
    return HttpResponse.json(body.data);
  }),

  http.post('/api/exercise/enrollment', async ({ request }) => {
    await latency();
    const body = EnrollInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return validationFailed(body.error.issues);
    if (!plans.find(body.data.planId)) return problem(404, 'Not Found', 'Plan not found');
    settings.replace('me', { ...mySettings(), enrollment: { planId: body.data.planId, startedOn: isoDay(0) } });
    return HttpResponse.json(enrollmentOf(localeOf(request)), { status: 201 });
  }),

  http.delete('/api/exercise/enrollment', async () => {
    await latency();
    settings.replace('me', { ...mySettings(), enrollment: null });
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/exercise/workouts', async () => {
    await latency();
    return HttpResponse.json(workouts.all().sort(byNewest));
  }),

  http.post('/api/exercise/workouts', async ({ request }) => {
    await latency();
    const body = WorkoutInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return validationFailed(body.error.issues);
    if (body.data.date > isoDay(0)) return validationFailed([{ path: ['date'], message: 'Cannot log a future workout' }]);
    const workout = workouts.insert({ ...body.data, id: newId(), createdAt: now() });
    return HttpResponse.json(workout, { status: 201 });
  }),

  http.put('/api/exercise/workouts/:id', async ({ request, params }) => {
    await latency();
    const id = String(params.id);
    const existing = workouts.find(id);
    if (!existing) return problem(404, 'Not Found', 'Workout not found');
    const body = WorkoutInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return validationFailed(body.error.issues);
    return HttpResponse.json(workouts.replace(id, { ...existing, ...body.data }));
  }),

  http.delete('/api/exercise/workouts/:id', async ({ params }) => {
    await latency();
    return workouts.remove(String(params.id)) ? new HttpResponse(null, { status: 204 }) : problem(404, 'Not Found', 'Workout not found');
  }),
];

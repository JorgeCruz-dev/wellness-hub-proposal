import { setupServer } from 'msw/node';
import { z } from 'zod';
import { ExerciseOverview, MeditationSession, MeditationStats, Workout, WorkoutPlan } from '@wellness/contracts';
import { handlers } from './handlers';
import { resetDemoData } from './store';

const server = setupServer(...handlers);
const BASE = location.origin;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
beforeEach(() => resetDemoData());

const call = (path: string, init: RequestInit & { lang?: 'en' | 'es' } = {}) =>
  fetch(BASE + path, { ...init, headers: { 'X-Demo-Role': 'user', 'Accept-Language': init.lang ?? 'en', 'Content-Type': 'application/json' } });

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

describe('exercise API', () => {
  it('lists plans in the requested language', async () => {
    const plans = z.array(WorkoutPlan).parse(await (await call('/api/exercise/plans', { lang: 'es' })).json());
    expect(plans.find((p) => p.id === 'p-5k')?.title).toBe('De cero a 5K');
  });

  it('adds a logged workout to the weekly minutes and plan progress', async () => {
    const before = ExerciseOverview.parse(await (await call('/api/exercise/me')).json());
    const created = await call('/api/exercise/workouts', {
      method: 'POST',
      body: JSON.stringify({ date: today(), activity: 'running', minutes: 30, intensity: 'vigorous' }),
    });
    expect(created.status).toBe(201);
    Workout.parse(await created.json());
    const after = ExerciseOverview.parse(await (await call('/api/exercise/me')).json());
    expect(after.weekMinutes).toBe(before.weekMinutes + 30);
    expect(after.enrollment!.completedSessions).toBe(before.enrollment!.completedSessions + 1);
  });

  it('rejects invalid or future workouts', async () => {
    const tooShort = await call('/api/exercise/workouts', { method: 'POST', body: JSON.stringify({ date: today(), activity: 'running', minutes: 1, intensity: 'light' }) });
    expect(tooShort.status).toBe(400);
    const future = await call('/api/exercise/workouts', { method: 'POST', body: JSON.stringify({ date: '2999-01-01', activity: 'running', minutes: 20, intensity: 'light' }) });
    expect(future.status).toBe(400);
  });

  it('switches plans and leaves a plan', async () => {
    expect((await call('/api/exercise/enrollment', { method: 'POST', body: JSON.stringify({ planId: 'p-5k' }) })).status).toBe(201);
    let me = ExerciseOverview.parse(await (await call('/api/exercise/me')).json());
    expect(me.enrollment?.planId).toBe('p-5k');
    expect((await call('/api/exercise/enrollment', { method: 'DELETE' })).status).toBe(204);
    me = ExerciseOverview.parse(await (await call('/api/exercise/me')).json());
    expect(me.enrollment).toBeNull();
  });
});

describe('meditation API', () => {
  it('filters sessions by category', async () => {
    const list = z.array(MeditationSession).parse(await (await call('/api/meditation/sessions?category=stress')).json());
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((s) => s.category === 'stress')).toBe(true);
  });

  it('records a completed session in the stats', async () => {
    const before = MeditationStats.parse(await (await call('/api/meditation/me')).json());
    const response = await call('/api/meditation/completions', { method: 'POST', body: JSON.stringify({ sessionId: 'm-box', minutes: 3 }) });
    expect(response.status).toBe(201);
    const after = MeditationStats.parse(await (await call('/api/meditation/me')).json());
    expect(after.sessionsCompleted).toBe(before.sessionsCompleted + 1);
    expect(after.totalMinutes).toBe(before.totalMinutes + 3);
    expect(after.streakDays).toBeGreaterThanOrEqual(1);
  });
});

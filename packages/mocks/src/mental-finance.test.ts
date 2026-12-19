import { setupServer } from 'msw/node';
import { z } from 'zod';
import { Budget, Lesson, LessonSummary, MentalOverview, MoodEntry, SavingsGoal, SupportContact } from '@wellness/contracts';
import { handlers } from './handlers';
import { resetDemoData } from './store';

const server = setupServer(...handlers);
const BASE = location.origin;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
beforeEach(() => resetDemoData());

const call = (path: string, init: RequestInit & { lang?: 'en' | 'es' } = {}) =>
  fetch(BASE + path, { ...init, headers: { 'X-Demo-Role': 'user', 'Accept-Language': init.lang ?? 'en', 'Content-Type': 'application/json' } });
const json = (body: unknown) => JSON.stringify(body);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

describe('mental health API', () => {
  it('records one check-in per day and shows it in the overview', async () => {
    const before = MentalOverview.parse(await (await call('/api/mental-health/me')).json());
    expect(before.today).toBeNull();
    const created = await call('/api/mental-health/moods', { method: 'POST', body: json({ date: today(), mood: 4, tags: ['work'] }) });
    expect(created.status).toBe(201);
    const entry = MoodEntry.parse(await created.json());
    expect((await call('/api/mental-health/moods', { method: 'POST', body: json({ date: today(), mood: 2, tags: [] }) })).status).toBe(409);
    const updated = await call(`/api/mental-health/moods/${entry.id}`, { method: 'PUT', body: json({ date: today(), mood: 5, tags: [] }) });
    expect(MoodEntry.parse(await updated.json()).mood).toBe(5);
    const after = MentalOverview.parse(await (await call('/api/mental-health/me')).json());
    expect(after.today?.mood).toBe(5);
    expect(after.days.at(-1)?.mood).toBe(5);
  });

  it('rejects an out-of-range mood', async () => {
    expect((await call('/api/mental-health/moods', { method: 'POST', body: json({ date: today(), mood: 9, tags: [] }) })).status).toBe(400);
  });

  it('lists support contacts in Spanish and takes session requests', async () => {
    const contacts = z.array(SupportContact).parse(await (await call('/api/mental-health/support', { lang: 'es' })).json());
    expect(contacts.find((c) => c.kind === 'emergency')?.name).toBe('Servicios de emergencia');
    const created = await call('/api/mental-health/session-requests', { method: 'POST', body: json({ preferredDate: today(), mode: 'video' }) });
    expect(created.status).toBe(201);
    expect((await call('/api/mental-health/session-requests', { method: 'POST', body: json({ preferredDate: '2000-01-01', mode: 'video' }) })).status).toBe(400);
  });
});

describe('finance API', () => {
  it('completes a lesson and keeps the best score', async () => {
    const lesson = Lesson.parse(await (await call('/api/finance/lessons/l-debt')).json());
    expect(lesson.completed).toBe(false);
    await call('/api/finance/lessons/l-debt/complete', { method: 'POST', body: json({ score: 100 }) });
    await call('/api/finance/lessons/l-debt/complete', { method: 'POST', body: json({ score: 50 }) });
    const list = z.array(LessonSummary).parse(await (await call('/api/finance/lessons')).json());
    expect(list.find((l) => l.id === 'l-debt')).toMatchObject({ completed: true, score: 100 });
  });

  it('saves the budget and keeps seeded names translated', async () => {
    const budget = Budget.parse(await (await call('/api/finance/budget')).json());
    const next = { monthlyIncome: 35000, lines: [...budget.lines, { id: 'new', name: 'Gym', kind: 'wants', amount: 700 }] };
    expect((await call('/api/finance/budget', { method: 'PUT', body: json(next) })).status).toBe(200);
    const es = Budget.parse(await (await call('/api/finance/budget', { lang: 'es' })).json());
    expect(es.monthlyIncome).toBe(35000);
    expect(es.lines.find((l) => l.id === 'b1')?.name).toBe('Renta');
    expect(es.lines.find((l) => l.id === 'new')?.name).toBe('Gym');
  });

  it('runs savings goal CRUD', async () => {
    const created = await call('/api/finance/goals', { method: 'POST', body: json({ name: 'Laptop', target: 25000, saved: 0, targetDate: '2027-06-01' }) });
    expect(created.status).toBe(201);
    const goal = SavingsGoal.parse(await created.json());
    const updated = await call(`/api/finance/goals/${goal.id}`, { method: 'PUT', body: json({ ...goal, saved: 5000 }) });
    expect(SavingsGoal.parse(await updated.json()).saved).toBe(5000);
    expect((await call(`/api/finance/goals/${goal.id}`, { method: 'DELETE' })).status).toBe(204);
    expect((await call('/api/finance/goals', { method: 'POST', body: json({ name: '', target: 0, saved: 0, targetDate: 'x' }) })).status).toBe(400);
  });
});

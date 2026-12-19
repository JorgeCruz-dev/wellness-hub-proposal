import { setupServer } from 'msw/node';
import { handlers } from './handlers';
import { resetDemoData } from './store';

const server = setupServer(...handlers);
const BASE = location.origin;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
beforeEach(() => {
  resetDemoData();
  sessionStorage.clear();
});

const call = (path: string, init: RequestInit & { role?: 'user' | 'admin'; lang?: 'en' | 'es' } = {}) =>
  fetch(BASE + path, {
    ...init,
    headers: { 'X-Demo-Role': init.role ?? 'user', 'Accept-Language': init.lang ?? 'en', 'Content-Type': 'application/json' },
  });

describe('nutrition mock (capnutrition-bff contract)', () => {
  it('lists consultations as a plain array with BMI like the BFF', async () => {
    const list = await (await call('/api/consultations')).json();
    expect(Array.isArray(list)).toBe(true);
    const alice = list.find((c: { id: number }) => c.id === 1);
    expect(alice.bmi).toBeCloseTo(65 / 1.65 ** 2, 5);
    expect(alice.bmiCategory).toBe('Normal weight');
  });

  it('returns the BFF validation shape on bad input', async () => {
    const response = await call('/api/consultations', { method: 'POST', body: JSON.stringify({ weight: -1, height: 170, age: 30 }) });
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.message).toBe('Validation failed');
    expect(Object.keys(body.errors)).toEqual(expect.arrayContaining(['weight', 'reason']));
  });

  it('searches by BMI range', async () => {
    const list = await (await call('/api/consultations/search/bmi?minBmi=25&maxBmi=29.9')).json();
    expect(list.map((c: { id: number }) => c.id).sort()).toEqual([2, 3]);
  });

  it('runs the employee flow: consultation, booking, then the nutritionist sees it', async () => {
    expect((await (await call('/api/nutrition/me')).json()).consultation).toBeNull();
    expect((await call('/api/nutrition/appointments', { method: 'POST', body: JSON.stringify({ date: '2027-01-20', time: '10:00' }) })).status).toBe(409);

    const created = await call('/api/consultations', {
      method: 'POST',
      body: JSON.stringify({ weight: 70, height: 170, age: 30, reason: 'More energy' }),
    });
    expect(created.status).toBe(201);
    const booked = await call('/api/nutrition/appointments', { method: 'POST', body: JSON.stringify({ date: '2027-01-20', time: '10:00' }) });
    expect(booked.status).toBe(201);

    const me = await (await call('/api/nutrition/me')).json();
    expect(me.consultation.id).toBe(4);
    expect(me.appointment.date).toBe('2027-01-20');

    expect((await call('/api/nutrition/appointments')).status).toBe(403);
    const rows = await (await call('/api/nutrition/appointments', { role: 'admin' })).json();
    expect(rows.at(-1).employeeName).toBe('Ana Torres');
    expect(rows.at(-1).consultation.reason).toBe('More energy');
  });

  it('serves the meal plan in Spanish', async () => {
    const plan = await (await call('/api/nutrition/meal-plan', { lang: 'es' })).json();
    expect(plan.meals[0].food).toMatch(/^Avena/);
  });
});

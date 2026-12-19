import { http, HttpResponse } from 'msw';
import {
  MoodInput,
  SessionRequestInput,
  type Locale,
  type LocalizedText,
  type MentalOverview,
  type MoodEntry,
  type MoodTag,
  type SessionRequest,
  type SupportKind,
} from '@wellness/contracts';
import seed from '../seed/mental-health.json';
import { collection, newId, now } from '../store';
import { latency, localeOf, problem, t } from '../http';
import { isoDay, lastDays } from '../days';

type StoredContact = { id: string; kind: SupportKind; phone?: string; name: LocalizedText; description: LocalizedText; hours: LocalizedText };

const moods = collection<MoodEntry>('mental:moods', () =>
  seed.moods.map((m) => ({ id: newId(), date: isoDay(-m.daysAgo), mood: m.mood, tags: m.tags as MoodTag[], createdAt: now() })),
);
const contacts = collection<StoredContact>('mental:support', () => seed.support as StoredContact[]);
const requests = collection<SessionRequest>('mental:session-requests', () => []);

const invalid = (issues: { path: PropertyKey[]; message: string }[]) =>
  problem(400, 'Validation failed', issues.map((i) => `${String(i.path[0] ?? 'body')}: ${i.message}`).join('; '));

const byNewest = (a: MoodEntry, b: MoodEntry) => b.date.localeCompare(a.date);

const localizeContact = (c: StoredContact, locale: Locale) => ({
  ...c,
  name: t(c.name, locale),
  description: t(c.description, locale),
  hours: t(c.hours, locale),
});

export const mentalHealthHandlers = [
  http.get('/api/mental-health/me', async () => {
    await latency();
    const all = moods.all();
    const byDate = new Map(all.map((m) => [m.date, m]));
    const days = lastDays(14).map((date) => ({ date, mood: byDate.get(date)?.mood ?? null }));
    const week = days.slice(-7).filter((d) => d.mood !== null);
    const tagCount = new Map<MoodTag, number>();
    for (const m of all.filter((m) => m.date >= days[7]!.date)) for (const tag of m.tags) tagCount.set(tag, (tagCount.get(tag) ?? 0) + 1);
    const overview: MentalOverview = {
      today: byDate.get(isoDay(0)) ?? null,
      days,
      average7: week.length ? Math.round((week.reduce((s, d) => s + d.mood!, 0) / week.length) * 10) / 10 : null,
      checkInsThisWeek: week.length,
      topTags: [...tagCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([tag]) => tag),
    };
    return HttpResponse.json(overview);
  }),

  http.get('/api/mental-health/moods', async () => {
    await latency();
    return HttpResponse.json(moods.all().sort(byNewest));
  }),

  /** One check-in per day: posting again for the same day returns 409, use PUT to change it. */
  http.post('/api/mental-health/moods', async ({ request }) => {
    await latency();
    const body = MoodInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return invalid(body.error.issues);
    if (body.data.date > isoDay(0)) return invalid([{ path: ['date'], message: 'Cannot check in for a future day' }]);
    if (moods.all().some((m) => m.date === body.data.date)) return problem(409, 'Conflict', 'There is already a check-in for this day');
    return HttpResponse.json(moods.insert({ ...body.data, id: newId(), createdAt: now() }), { status: 201 });
  }),

  http.put('/api/mental-health/moods/:id', async ({ request, params }) => {
    await latency();
    const existing = moods.find(String(params.id));
    if (!existing) return problem(404, 'Not Found', 'Check-in not found');
    const body = MoodInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return invalid(body.error.issues);
    return HttpResponse.json(moods.replace(existing.id, { ...existing, ...body.data }));
  }),

  http.delete('/api/mental-health/moods/:id', async ({ params }) => {
    await latency();
    return moods.remove(String(params.id)) ? new HttpResponse(null, { status: 204 }) : problem(404, 'Not Found', 'Check-in not found');
  }),

  http.get('/api/mental-health/support', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    return HttpResponse.json(contacts.all().map((c) => localizeContact(c, locale)));
  }),

  http.get('/api/mental-health/session-requests', async () => {
    await latency();
    return HttpResponse.json(requests.all().sort((a, b) => a.preferredDate.localeCompare(b.preferredDate)));
  }),

  http.post('/api/mental-health/session-requests', async ({ request }) => {
    await latency();
    const body = SessionRequestInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return invalid(body.error.issues);
    if (body.data.preferredDate < isoDay(0)) return invalid([{ path: ['preferredDate'], message: 'Pick today or a later day' }]);
    const created: SessionRequest = { ...body.data, id: newId(), status: 'requested', createdAt: now() };
    return HttpResponse.json(requests.insert(created), { status: 201 });
  }),

  http.delete('/api/mental-health/session-requests/:id', async ({ params }) => {
    await latency();
    return requests.remove(String(params.id)) ? new HttpResponse(null, { status: 204 }) : problem(404, 'Not Found', 'Request not found');
  }),
];

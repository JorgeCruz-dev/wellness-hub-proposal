import { http, HttpResponse } from 'msw';
import {
  CompletionInput,
  MeditationCategory,
  type BreathPattern,
  type Completion,
  type Locale,
  type LocalizedText,
  type MeditationSession,
  type MeditationStats,
} from '@wellness/contracts';
import seed from '../seed/meditation.json';
import { collection, newId } from '../store';
import { latency, localeOf, problem, t } from '../http';
import { isoDay, lastDays, streakFrom } from '../days';

type StoredSession = {
  id: string;
  category: MeditationCategory;
  minutes: number;
  breath: BreathPattern;
  title: LocalizedText;
  description: LocalizedText;
  guidance: { en: string[]; es: string[] };
};
type StoredCompletion = { id: string; sessionId: string; minutes: number; date: string };

const sessions = collection<StoredSession>('meditation:sessions', () => seed.sessions as StoredSession[]);
const completions = collection<StoredCompletion>('meditation:completions', () =>
  seed.completions.map((c) => ({ id: newId(), sessionId: c.sessionId, minutes: c.minutes, date: isoDay(-c.daysAgo) })),
);

const localize = (s: StoredSession, locale: Locale): MeditationSession => ({
  ...s,
  title: t(s.title, locale),
  description: t(s.description, locale),
  guidance: s.guidance[locale],
});

const toCompletion = (c: StoredCompletion, locale: Locale): Completion => {
  const session = sessions.find(c.sessionId);
  return { ...c, title: session ? t(session.title, locale) : c.sessionId };
};

export const meditationHandlers = [
  http.get('/api/meditation/sessions', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    const category = MeditationCategory.safeParse(new URL(request.url).searchParams.get('category'));
    const list = sessions.all().filter((s) => !category.success || s.category === category.data);
    return HttpResponse.json(list.map((s) => localize(s, locale)));
  }),

  http.get('/api/meditation/sessions/:id', async ({ request, params }) => {
    await latency();
    const session = sessions.find(String(params.id));
    return session ? HttpResponse.json(localize(session, localeOf(request))) : problem(404, 'Not Found', 'Session not found');
  }),

  http.get('/api/meditation/me', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    const all = completions.all();
    const days = lastDays(7);
    const byDay = new Map<string, number>();
    for (const c of all) byDay.set(c.date, (byDay.get(c.date) ?? 0) + c.minutes);
    const stats: MeditationStats = {
      streakDays: streakFrom(new Set(all.map((c) => c.date))),
      totalMinutes: all.reduce((sum, c) => sum + c.minutes, 0),
      sessionsCompleted: all.length,
      days: days.map((date) => ({ date, minutes: byDay.get(date) ?? 0 })),
      recent: [...all]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5)
        .map((c) => toCompletion(c, locale)),
    };
    return HttpResponse.json(stats);
  }),

  http.post('/api/meditation/completions', async ({ request }) => {
    await latency();
    const body = CompletionInput.safeParse(await request.json().catch(() => null));
    if (!body.success) return problem(400, 'Validation failed', body.error.issues.map((i) => i.message).join('; '));
    if (!sessions.find(body.data.sessionId)) return problem(404, 'Not Found', 'Session not found');
    const stored = completions.insert({ id: newId(), ...body.data, date: isoDay(0) });
    return HttpResponse.json(toCompletion(stored, localeOf(request)), { status: 201 });
  }),
];

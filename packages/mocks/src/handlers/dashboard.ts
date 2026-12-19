import { http, HttpResponse } from 'msw';
import type { LocalizedText, SectionKey } from '@wellness/contracts';
import seed from '../seed/dashboard.json';
import { collection } from '../store';
import { latency, localeOf, t } from '../http';

type StoredSummary = {
  id: 'me';
  wellnessScore: number;
  streakDays: number;
  sections: { section: SectionKey; progress: number; headline: LocalizedText }[];
  suggestions: { id: string; section: SectionKey; minutes: number; title: LocalizedText }[];
};

const summaries = collection<StoredSummary>('dashboard', () => [{ id: 'me', ...(seed as Omit<StoredSummary, 'id'>) }]);

export const dashboardHandlers = [
  http.get('/api/dashboard/summary', async ({ request }) => {
    await latency();
    const locale = localeOf(request);
    const summary = summaries.find('me')!;
    return HttpResponse.json({
      wellnessScore: summary.wellnessScore,
      streakDays: summary.streakDays,
      sections: summary.sections.map((s) => ({ ...s, headline: t(s.headline, locale) })),
      suggestions: summary.suggestions.map((s) => ({ ...s, title: t(s.title, locale) })),
    });
  }),
];

import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Clock, Flame } from 'lucide-react';
import { api } from '@wellness/api-client';
import { DashboardSummary } from '@wellness/contracts';
import { Card, ErrorState, LoadingState, ProgressBar } from '@wellness/ui';
import { useSession } from '../session/SessionContext';
import { useProfile } from '../session/useProfile';
import { sections } from '../sections';

const sectionByKey = new Map(sections.map((section) => [section.key, section]));

function ScoreRing({ value, label }: { value: number; label: string }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 120 120" className="size-32" role="img" aria-label={`${label}: ${value}`}>
      <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="10" stroke="currentColor" strokeOpacity="0.15" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        stroke="var(--color-brand-turquoise)"
        strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="68" textAnchor="middle" fill="currentColor" className="text-3xl font-medium">
        {value}
      </text>
    </svg>
  );
}

export function HomePage() {
  const { t } = useTranslation();
  const { locale } = useSession();
  const profile = useProfile();
  const summary = useQuery({
    queryKey: ['dashboard', locale],
    queryFn: () => api.get('/api/dashboard/summary', DashboardSummary),
  });

  const firstName = profile.data?.displayName.split(' ')[0] ?? '';

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-medium text-ink-strong">{t('home.greeting', { name: firstName })}</h1>
        <p className="mt-2 text-ink-muted">{t('home.subtitle')}</p>
      </div>

      {summary.isPending && <LoadingState label={t('state.loading')} />}
      {summary.isError && <ErrorState title={t('state.error')} retryLabel={t('state.retry')} onRetry={() => summary.refetch()} />}

      {summary.isSuccess && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card tone="brand" className="flex items-center gap-6">
            <ScoreRing value={summary.data.wellnessScore} label={t('home.score')} />
            <div>
              <h2 className="text-lg font-medium">{t('home.score')}</h2>
              <p className="mt-1 text-sm text-white/70 dark:text-ink-muted">{t('home.scoreHint')}</p>
              <p className="mt-4 flex items-center gap-2 text-sm">
                <Flame className="size-4 text-brand-turquoise" aria-hidden />
                {t('home.streak')}: {t('home.streakDays', { count: summary.data.streakDays })}
              </p>
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <h2 className="mb-4 text-lg font-medium text-ink-strong">{t('home.suggestions')}</h2>
            <ul className="divide-y divide-line">
              {summary.data.suggestions.map((suggestion) => {
                const section = sectionByKey.get(suggestion.section);
                if (!section) return null;
                const Icon = section.icon;
                return (
                  <li key={suggestion.id} className="flex items-center gap-4 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full" style={{ backgroundColor: `color-mix(in srgb, ${section.accent} 15%, transparent)` }}>
                      <Icon className="size-5" style={{ color: section.accent }} aria-hidden />
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-ink">{suggestion.title}</p>
                      <p className="flex items-center gap-1 text-sm text-ink-muted">
                        <Clock className="size-3.5" aria-hidden />
                        {t('home.minutes', { count: suggestion.minutes })} · {t('title', { ns: section.namespace })}
                      </p>
                    </div>
                    <Link to={`/${section.path}`} className="text-sm font-medium text-link underline-offset-4 hover:underline">
                      {t('home.open')}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <section className="lg:col-span-3" aria-labelledby="areas">
            <h2 id="areas" className="mb-4 text-lg font-medium text-ink-strong">
              {t('home.areas')}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {summary.data.sections.map((progress) => {
                const section = sectionByKey.get(progress.section);
                if (!section) return null;
                const Icon = section.icon;
                const title = t('title', { ns: section.namespace });
                return (
                  <li key={progress.section}>
                    <Link to={`/${section.path}`} className="block h-full rounded-card focus-visible:outline-2 focus-visible:outline-focus">
                      <Card className="h-full transition-shadow hover:shadow-md">
                        <div className="flex items-center gap-2">
                          <Icon className="size-5" style={{ color: section.accent }} aria-hidden />
                          <h3 className="font-medium text-ink-strong">{title}</h3>
                        </div>
                        <p className="mt-3 min-h-10 text-sm text-ink-muted">{progress.headline}</p>
                        <div className="mt-3">
                          <ProgressBar value={progress.progress} color={section.accent} label={title} />
                        </div>
                      </Card>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

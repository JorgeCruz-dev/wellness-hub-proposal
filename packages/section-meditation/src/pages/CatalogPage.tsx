import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Clock, Flame, Hourglass, PlayCircle, Sparkles } from 'lucide-react';
import { MeditationCategory, type Locale } from '@wellness/contracts';
import { Badge, Card, EmptyState, ErrorState, LoadingState, StatTile, WeekBars, cx, formatDay } from '@wellness/ui';
import { useMeditationStats, useSessions } from '../api';
import { CATEGORY_ICON } from '../category';
import { paths } from '../paths';

const ACCENT = 'var(--color-section-meditation)';

export function CatalogPage() {
  const { t, i18n } = useTranslation(['meditation', 'common']);
  const locale = i18n.language as Locale;
  const [category, setCategory] = useState<MeditationCategory | null>(null);
  const sessions = useSessions(locale, category);
  const stats = useMeditationStats(locale);

  return (
    <div className="space-y-8">
      {stats.isSuccess && (
        <div className="grid gap-4 md:grid-cols-3">
          <StatTile icon={Flame} color={ACCENT} label={t('stats.streak')} value={t('stats.days', { count: stats.data.streakDays })} hint={t('stats.streakHint')} />
          <StatTile icon={Hourglass} color={ACCENT} label={t('stats.total')} value={t('stats.minutes', { count: stats.data.totalMinutes })} hint={t('stats.sessions', { count: stats.data.sessionsCompleted })} />
          <Card>
            <p className="mb-3 text-sm text-ink-muted">{t('stats.week')}</p>
            <WeekBars
              days={stats.data.days}
              color={ACCENT}
              locale={locale}
              label={t('stats.week')}
              valueLabel={(minutes) => t('stats.minutes', { count: minutes })}
            />
          </Card>
        </div>
      )}

      <section aria-labelledby="catalog">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="catalog" className="text-lg font-medium text-ink-strong">
            {t('catalog.title')}
          </h2>
          <div role="group" aria-label={t('catalog.filter')} className="flex flex-wrap gap-2">
            {[null, ...MeditationCategory.options].map((option) => (
              <button
                key={option ?? 'all'}
                type="button"
                aria-pressed={category === option}
                onClick={() => setCategory(option)}
                className={cx(
                  'rounded-full border px-4 py-1.5 text-sm',
                  category === option ? 'border-action bg-action text-action-ink' : 'border-line text-ink hover:bg-surface-subtle',
                )}
              >
                {option ? t(`categories.${option}`) : t('catalog.all')}
              </button>
            ))}
          </div>
        </div>
        {sessions.isPending && <LoadingState label={t('common:state.loading')} />}
        {sessions.isError && <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => sessions.refetch()} />}
        {sessions.isSuccess && sessions.data.length === 0 && <EmptyState title={t('catalog.empty')} />}
        {sessions.isSuccess && sessions.data.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.data.map((session) => {
              const Icon = CATEGORY_ICON[session.category];
              return (
                <li key={session.id}>
                  <Link to={paths.session(session.id)} className="group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-focus">
                    <Card className="flex h-full flex-col transition-shadow group-hover:shadow-md">
                      <div className="flex items-center justify-between">
                        <span className="grid size-11 place-items-center rounded-full bg-section-meditation/15">
                          <Icon className="size-5 text-section-meditation" aria-hidden />
                        </span>
                        <Badge>{t(`categories.${session.category}`)}</Badge>
                      </div>
                      <h3 className="mt-4 font-medium text-ink-strong">{session.title}</h3>
                      <p className="mt-1 flex-1 text-sm text-ink-muted">{session.description}</p>
                      <p className="mt-4 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5 text-ink-muted">
                          <Clock className="size-4" aria-hidden />
                          {t('stats.minutes', { count: session.minutes })}
                        </span>
                        <span className="flex items-center gap-1.5 font-medium text-link">
                          <PlayCircle className="size-4" aria-hidden />
                          {t('catalog.start')}
                        </span>
                      </p>
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {stats.isSuccess && stats.data.recent.length > 0 && (
        <section aria-labelledby="recent">
          <h2 id="recent" className="mb-4 text-lg font-medium text-ink-strong">
            {t('stats.recent')}
          </h2>
          <Card padded={false}>
            <ul className="divide-y divide-line">
              {stats.data.recent.map((completion) => (
                <li key={completion.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <Sparkles className="size-4 text-section-meditation" aria-hidden />
                  <span className="flex-1 text-ink">{completion.title}</span>
                  <span className="text-ink-muted">{formatDay(completion.date, locale)}</span>
                  <span className="w-16 text-right text-ink-muted">{t('stats.minutes', { count: completion.minutes })}</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}
    </div>
  );
}

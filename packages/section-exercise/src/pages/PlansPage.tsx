import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CalendarDays, ChevronDown, Clock } from 'lucide-react';
import type { FitnessLevel, Locale } from '@wellness/contracts';
import { Badge, Button, Card, ErrorState, LoadingState, cx } from '@wellness/ui';
import { useEnroll, useExerciseOverview, useLeavePlan, usePlans } from '../api';
import { ACTIVITY_ICON } from '../activity';
import { paths } from '../paths';

const LEVEL_TONE: Record<FitnessLevel, 'success' | 'info' | 'warning'> = { beginner: 'success', intermediate: 'info', advanced: 'warning' };
const LEVELS: (FitnessLevel | 'all')[] = ['all', 'beginner', 'intermediate', 'advanced'];

export function PlansPage() {
  const { t, i18n } = useTranslation(['exercise', 'common']);
  const locale = i18n.language as Locale;
  const plans = usePlans(locale);
  const overview = useExerciseOverview(locale);
  const enroll = useEnroll();
  const leave = useLeavePlan();
  const navigate = useNavigate();
  const [level, setLevel] = useState<FitnessLevel | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);

  if (plans.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (plans.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => plans.refetch()} />;

  const currentId = overview.data?.enrollment?.planId;
  const visible = plans.data.filter((plan) => level === 'all' || plan.level === level);

  return (
    <>
      <div role="group" aria-label={t('plans.filter')} className="mb-6 flex flex-wrap gap-2">
        {LEVELS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={level === option}
            onClick={() => setLevel(option)}
            className={cx(
              'rounded-full border px-4 py-1.5 text-sm',
              level === option ? 'border-action bg-action text-action-ink' : 'border-line text-ink hover:bg-surface-subtle',
            )}
          >
            {option === 'all' ? t('plans.all') : t(`levels.${option}`)}
          </button>
        ))}
      </div>
      <ul className="grid gap-5 md:grid-cols-2">
        {visible.map((plan) => {
          const isCurrent = plan.id === currentId;
          const expanded = open === plan.id;
          return (
            <li key={plan.id}>
              <Card className={cx('flex h-full flex-col border-t-4', isCurrent && 'ring-2 ring-section-exercise')} style={{ borderTopColor: 'var(--color-section-exercise)' }}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={LEVEL_TONE[plan.level]}>{t(`levels.${plan.level}`)}</Badge>
                  {isCurrent && <Badge tone="info">{t('plans.current')}</Badge>}
                </div>
                <h2 className="mt-3 text-lg font-medium text-ink-strong">{plan.title}</h2>
                <p className="mt-1 flex-1 text-sm text-ink-muted">{plan.description}</p>
                <p className="mt-4 flex flex-wrap gap-4 text-sm text-ink">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-ink-muted" aria-hidden />
                    {t('plans.schedule', { weeks: plan.weeks, sessions: plan.sessionsPerWeek })}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="size-4 text-ink-muted" aria-hidden />
                    {t('overview.minutes', { count: plan.minutesPerSession })}
                  </span>
                </p>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : plan.id)}
                  className="mt-4 flex items-center gap-1 self-start text-sm text-link hover:underline"
                >
                  <ChevronDown className={cx('size-4 transition-transform', expanded && 'rotate-180')} aria-hidden />
                  {t('plans.sessionsTitle')}
                </button>
                {expanded && (
                  <ol className="mt-3 space-y-2">
                    {plan.sessions.map((session, index) => {
                      const Icon = ACTIVITY_ICON[session.activity];
                      return (
                        <li key={index} className="flex items-center gap-3 rounded-lg bg-surface-subtle px-3 py-2 text-sm">
                          <Icon className="size-4 text-section-exercise" aria-hidden />
                          <span className="flex-1 text-ink">{session.title}</span>
                          <span className="text-ink-muted">{t('overview.minutes', { count: session.minutes })}</span>
                        </li>
                      );
                    })}
                  </ol>
                )}
                <div className="mt-5">
                  {isCurrent ? (
                    <Button variant="secondary" disabled={leave.isPending} onClick={() => leave.mutate()}>
                      {t('plans.leave')}
                    </Button>
                  ) : (
                    <Button
                      disabled={enroll.isPending}
                      onClick={() => enroll.mutate(plan.id, { onSuccess: () => navigate(paths.root) })}
                    >
                      {currentId ? t('plans.switch') : t('plans.start')}
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}

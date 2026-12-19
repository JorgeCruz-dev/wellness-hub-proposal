import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CalendarCheck, Flame, Pencil, Target, Timer } from 'lucide-react';
import type { Locale } from '@wellness/contracts';
import { Button, Card, ErrorState, LoadingState, ProgressBar, StatTile, WeekBars, formatDay, formatInt } from '@wellness/ui';
import { useExerciseOverview, useSetGoal } from '../api';
import { paths } from '../paths';

const ACCENT = 'var(--color-section-exercise)';
const linkButton =
  'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function GoalEditor({ current, onDone }: { current: number; onDone: () => void }) {
  const { t } = useTranslation('exercise');
  const setGoal = useSetGoal();
  const [value, setValue] = useState(String(current));
  const parsed = Number(value);
  const valid = Number.isInteger(parsed) && parsed >= 30 && parsed <= 1500;
  return (
    <form
      className="mt-3 flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) setGoal.mutate(parsed, { onSuccess: onDone });
      }}
    >
      <label className="flex flex-col gap-1 text-xs text-ink-muted">
        {t('overview.goalLabel')}
        <input
          type="number"
          min={30}
          max={1500}
          step={10}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="w-24 rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink"
        />
      </label>
      <Button size="sm" type="submit" disabled={!valid || setGoal.isPending}>
        {t('overview.save')}
      </Button>
      <Button size="sm" variant="ghost" onClick={onDone}>
        {t('overview.cancel')}
      </Button>
    </form>
  );
}

export function OverviewPage() {
  const { t, i18n } = useTranslation(['exercise', 'common']);
  const locale = i18n.language as Locale;
  const overview = useExerciseOverview(locale);
  const [editingGoal, setEditingGoal] = useState(false);

  if (overview.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (overview.isError)
    return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => overview.refetch()} />;

  const { goalMinutes, weekMinutes, workoutsThisWeek, streakDays, days, enrollment } = overview.data;
  const goalPercent = Math.round((weekMinutes / goalMinutes) * 100);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <div className="flex items-start justify-between">
            <p className="flex items-center gap-2 text-sm text-ink-muted">
              <Target className="size-4" style={{ color: ACCENT }} aria-hidden />
              {t('overview.weekGoal')}
            </p>
            {!editingGoal && (
              <button type="button" onClick={() => setEditingGoal(true)} className="flex items-center gap-1 text-xs text-link hover:underline">
                <Pencil className="size-3" aria-hidden />
                {t('overview.editGoal')}
              </button>
            )}
          </div>
          <p className="mt-2 text-3xl font-medium text-ink-strong">
            {formatInt(weekMinutes, locale)}
            <span className="text-base font-normal text-ink-muted"> / {t('overview.minutes', { count: goalMinutes })}</span>
          </p>
          <div className="mt-3">
            <ProgressBar value={goalPercent} color={ACCENT} label={t('overview.weekGoal')} />
          </div>
          {editingGoal ? (
            <GoalEditor current={goalMinutes} onDone={() => setEditingGoal(false)} />
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              {goalPercent >= 100 ? t('overview.goalReached') : t('overview.goalLeft', { count: goalMinutes - weekMinutes })}
            </p>
          )}
        </Card>
        <StatTile icon={CalendarCheck} color={ACCENT} label={t('overview.workouts')} value={formatInt(workoutsThisWeek, locale)} hint={t('overview.last7')} />
        <StatTile icon={Flame} color={ACCENT} label={t('overview.streak')} value={t('overview.days', { count: streakDays })} hint={t('overview.streakHint')} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="text-lg font-medium text-ink-strong">{t('overview.chartTitle')}</h2>
          <p className="mb-6 text-sm text-ink-muted">{t('overview.last7')}</p>
          <WeekBars
            days={days}
            color={ACCENT}
            locale={locale}
            label={t('overview.chartTitle')}
            valueLabel={(minutes) => t('overview.minutes', { count: minutes })}
          />
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="text-lg font-medium text-ink-strong">{t('overview.planTitle')}</h2>
          {enrollment ? (
            <>
              <p className="mt-3 font-medium text-ink">{enrollment.title}</p>
              <p className="text-sm text-ink-muted">{t('overview.startedOn', { date: formatDay(enrollment.startedOn, locale, { day: 'numeric', month: 'long' }) })}</p>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-ink-muted">{t('overview.sessions')}</span>
                  <span className="font-medium text-ink">
                    {enrollment.completedSessions} / {enrollment.totalSessions}
                  </span>
                </div>
                <ProgressBar value={(enrollment.completedSessions / enrollment.totalSessions) * 100} color={ACCENT} label={t('overview.sessions')} />
              </div>
              {enrollment.nextSession ? (
                <div className="mt-5 rounded-lg border border-line bg-surface-subtle p-4">
                  <p className="text-xs uppercase tracking-wide text-ink-muted">{t('overview.next')}</p>
                  <p className="mt-1 flex items-center gap-2 font-medium text-ink">
                    <Timer className="size-4" style={{ color: ACCENT }} aria-hidden />
                    {enrollment.nextSession.title} · {t('overview.minutes', { count: enrollment.nextSession.minutes })}
                  </p>
                  <Link
                    to={`${paths.log}?activity=${enrollment.nextSession.activity}&minutes=${enrollment.nextSession.minutes}`}
                    className={`${linkButton} mt-4 bg-action text-action-ink hover:bg-action-hover`}
                  >
                    {t('overview.logNext')}
                  </Link>
                </div>
              ) : (
                <p className="mt-5 text-sm font-medium text-status-success">{t('overview.planDone')}</p>
              )}
            </>
          ) : (
            <>
              <p className="mt-3 text-sm text-ink-muted">{t('overview.noPlan')}</p>
              <Link to={paths.plans} className={`${linkButton} mt-4 bg-action text-action-ink hover:bg-action-hover`}>
                {t('overview.browsePlans')}
              </Link>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

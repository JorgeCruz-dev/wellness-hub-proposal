import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Activity, CalendarClock, ClipboardList, Coffee, Flame, Moon, Pencil, Sandwich, Apple } from 'lucide-react';
import type { Locale, MealType } from '@wellness/contracts';
import { Badge, Button, Card, ErrorState, LoadingState } from '@wellness/ui';
import { useCancelAppointment, useMealPlan, useMyNutrition } from '../api';
import { BmiBadge } from '../components/BmiBadge';
import { formatDate, formatNumber, formatTime } from '../format';
import { paths } from '../paths';

const MEAL_ICON: Record<MealType, typeof Coffee> = { breakfast: Coffee, lunch: Sandwich, snack: Apple, dinner: Moon };

const linkButton =
  'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function StartCard() {
  const { t } = useTranslation('nutrition');
  return (
    <Card className="flex flex-col items-start gap-4 border-t-4 border-t-section-nutrition p-8 sm:flex-row sm:items-center">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-section-nutrition/15">
        <ClipboardList className="size-7 text-section-nutrition" aria-hidden />
      </span>
      <div className="flex-1">
        <h2 className="text-xl font-medium text-ink-strong">{t('start.title')}</h2>
        <p className="mt-1 text-ink-muted">{t('start.text')}</p>
      </div>
      <Link to={paths.consultation} className={`${linkButton} bg-action text-action-ink hover:bg-action-hover`}>
        {t('start.cta')}
      </Link>
    </Card>
  );
}

export function MyPlanPage() {
  const { t, i18n } = useTranslation(['nutrition', 'common']);
  const locale = i18n.language as Locale;
  const me = useMyNutrition();
  const hasConsultation = Boolean(me.data?.consultation);
  const plan = useMealPlan(locale, hasConsultation);
  const cancel = useCancelAppointment();

  if (me.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (me.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => me.refetch()} />;

  const { consultation, appointment } = me.data;
  if (!consultation) return <StartCard />;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-medium text-ink-strong">
              <Activity className="size-5 text-section-nutrition" aria-hidden />
              {t('profile.title')}
            </h2>
            <Link to={paths.consultation} className="flex items-center gap-1 text-sm text-link hover:underline">
              <Pencil className="size-3.5" aria-hidden />
              {t('profile.edit')}
            </Link>
          </div>
          <dl className="grid grid-cols-3 gap-3">
            {(
              [
                ['age', formatNumber(consultation.age, locale), ''],
                ['weight', formatNumber(consultation.weight, locale, 1), 'kg'],
                ['height', formatNumber(consultation.height, locale), 'cm'],
              ] as const
            ).map(([key, value, unit]) => (
              <div key={key} className="rounded-lg border border-line bg-surface-subtle p-3">
                <dt className="text-xs uppercase tracking-wide text-ink-muted">{t(`profile.${key}`)}</dt>
                <dd className="mt-1 text-xl font-medium text-ink-strong">
                  {value} <span className="text-sm font-normal text-ink-muted">{unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-4">
            <BmiBadge bmi={consultation.bmi} category={consultation.bmiCategory} />
          </div>
          <p className="mt-4 text-xs uppercase tracking-wide text-ink-muted">{t('profile.goal')}</p>
          <p className="mt-1 text-sm text-ink">{consultation.reason}</p>
        </Card>

        <Card>
          <h2 className="flex items-center gap-2 text-lg font-medium text-ink-strong">
            <CalendarClock className="size-5 text-section-nutrition" aria-hidden />
            {t('appointment.title')}
          </h2>
          {appointment ? (
            <>
              <p className="mt-3 font-medium text-ink">{formatDate(appointment.date, locale)}</p>
              <p className="text-ink-muted">{formatTime(appointment.time, locale)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to={paths.book} className={`${linkButton} border border-action px-3 py-1.5 text-action dark:border-ink dark:text-ink`}>
                  {t('appointment.reschedule')}
                </Link>
                <Button size="sm" variant="ghost" disabled={cancel.isPending} onClick={() => cancel.mutate(appointment.id)}>
                  {t('appointment.cancel')}
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm text-ink-muted">{t('appointment.none')}</p>
              <Link to={paths.book} className={`${linkButton} mt-4 bg-action text-action-ink hover:bg-action-hover`}>
                {t('appointment.book')}
              </Link>
            </>
          )}
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-2">
        {plan.isPending && <LoadingState label={t('common:state.loading')} />}
        {plan.isError && <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => plan.refetch()} />}
        {plan.isSuccess && (
          <>
            <Card tone="brand">
              <h2 className="flex items-center gap-2 text-lg font-medium">
                <Flame className="size-5 text-brand-turquoise" aria-hidden />
                {t('targets.title')}
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {(
                  [
                    ['calories', plan.data.targets.calories, 'kcal'],
                    ['protein', plan.data.targets.proteinG, 'g'],
                    ['carbs', plan.data.targets.carbsG, 'g'],
                    ['fats', plan.data.targets.fatsG, 'g'],
                  ] as const
                ).map(([key, value, unit]) => (
                  <div key={key}>
                    <dt className="text-xs uppercase tracking-wide text-white/70 dark:text-ink-muted">{t(`targets.${key}`)}</dt>
                    <dd className="mt-1 text-2xl font-medium">
                      {formatNumber(value, locale)}
                      <span className="ml-1 text-sm font-normal text-white/70 dark:text-ink-muted">{unit}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>

            <Card>
              <h2 className="mb-2 text-lg font-medium text-ink-strong">{t('meals.title')}</h2>
              <ul className="divide-y divide-line">
                {plan.data.meals.map((meal) => {
                  const Icon = MEAL_ICON[meal.type];
                  return (
                    <li key={meal.id} className="flex gap-4 py-4">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-section-nutrition/15">
                        <Icon className="size-5 text-section-nutrition" aria-hidden />
                      </span>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-medium text-ink-strong">{t(`meals.${meal.type}`)}</h3>
                          <Badge tone="success">{formatNumber(meal.kcal, locale)} kcal</Badge>
                        </div>
                        <p className="text-xs uppercase tracking-wide text-ink-muted">{formatTime(meal.time, locale)}</p>
                        <p className="mt-1 text-sm text-ink">{meal.food}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-ink-muted">{t('meals.note')}</p>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CalendarDays, ChevronDown, Stethoscope } from 'lucide-react';
import type { AppointmentWithConsultation, ConsultationInput, Locale } from '@wellness/contracts';
import { Button, Card, EmptyState, ErrorState, LoadingState, cx, snackbar } from '@wellness/ui';
import { useNutritionistAppointments, useUpdateConsultation } from '../api';
import { BMI_KEY, BmiBadge } from '../components/BmiBadge';
import { ConsultationFields } from '../components/ConsultationFields';
import { formatDate, formatTime } from '../format';

type Filter = 'all' | 'underweight' | 'normal' | 'overweight' | 'obese';
const FILTERS: Filter[] = ['all', 'underweight', 'normal', 'overweight', 'obese'];

function PatientRow({ row }: { row: AppointmentWithConsultation }) {
  const { t, i18n } = useTranslation(['nutrition', 'common']);
  const locale = i18n.language as Locale;
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const update = useUpdateConsultation();
  const { consultation } = row;
  const { register, handleSubmit, formState } = useForm<ConsultationInput>({
    values: { age: consultation.age, weight: consultation.weight, height: consultation.height, reason: consultation.reason },
  });

  const onSubmit = (input: ConsultationInput) =>
    update.mutate(
      { id: consultation.id, input },
      {
        onSuccess: () => {
          setSaved(true);
          window.setTimeout(() => setSaved(false), 2500);
        },
      },
    );

  const initials = row.employeeName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

  return (
    <li>
      <Card padded={false} className="overflow-hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full flex-wrap items-center gap-4 p-5 text-left hover:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
        >
          <span className="grid size-11 place-items-center rounded-full bg-section-nutrition/15 font-medium text-section-nutrition">
            {initials}
          </span>
          <span className="min-w-40 flex-1">
            <span className="block font-medium text-ink-strong">{row.employeeName}</span>
            <span className="block text-sm text-ink-muted">{row.email}</span>
          </span>
          <BmiBadge bmi={consultation.bmi} category={consultation.bmiCategory} />
          <span className="flex items-center gap-2 rounded-full bg-surface-subtle px-3 py-1 text-sm text-ink">
            <CalendarDays className="size-4" aria-hidden />
            {formatDate(row.date, locale)} · {formatTime(row.time, locale)}
          </span>
          <ChevronDown className={cx('size-5 text-ink-muted transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
        {open && (
          <form onSubmit={handleSubmit(onSubmit, () => snackbar.show({ tone: 'warning', message: t('common:snackbar.invalid') }))} noValidate className="space-y-5 border-t border-line bg-surface-subtle p-5">
            <ConsultationFields register={register} errors={formState.errors} idPrefix={`patient-${consultation.id}`} />
            <div className="flex items-center justify-end gap-4">
              {saved && (
                <span role="status" className="text-sm font-medium text-status-success dark:text-green-300">
                  {t('nutritionist.saved')}
                </span>
              )}
              {update.isError && <span className="text-sm text-status-error">{t('common:state.error')}</span>}
              <Button type="submit" disabled={update.isPending}>
                {t('form.save')}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </li>
  );
}

/** Adapted from capnutrition-ui NutritionistDashboard. Visible to admins only. */
export function NutritionistPage() {
  const { t } = useTranslation(['nutrition', 'common']);
  const [filter, setFilter] = useState<Filter>('all');
  const rows = useNutritionistAppointments();

  if (rows.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (rows.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => rows.refetch()} />;

  const visible = rows.data.filter((row) => filter === 'all' || BMI_KEY[row.consultation.bmiCategory] === filter);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-medium text-ink-strong">
            <Stethoscope className="size-5 text-section-nutrition" aria-hidden />
            {t('nutritionist.title')}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{t('nutritionist.text', { count: rows.data.length })}</p>
        </div>
        <div role="group" aria-label={t('nutritionist.filter')} className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
              className={cx(
                'rounded-full border px-3 py-1 text-sm',
                filter === option ? 'border-action bg-action text-action-ink' : 'border-line text-ink hover:bg-surface-subtle',
              )}
            >
              {option === 'all' ? t('nutritionist.all') : t(`bmi.${option}`)}
            </button>
          ))}
        </div>
      </div>
      {visible.length === 0 ? (
        <EmptyState title={t('nutritionist.empty')} />
      ) : (
        <ul className="space-y-3">
          {visible.map((row) => (
            <PatientRow key={row.id} row={row} />
          ))}
        </ul>
      )}
    </>
  );
}

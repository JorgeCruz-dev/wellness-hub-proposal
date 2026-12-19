import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock } from 'lucide-react';
import type { AppointmentInput } from '@wellness/contracts';
import { Button, Card, ErrorState, Input, LoadingState, snackbar } from '@wellness/ui';
import { useBookAppointment, useMyNutrition } from '../api';
import { paths } from '../paths';

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Adapted from capnutrition-ui SchedulePage. */
export function BookAppointmentPage() {
  const { t } = useTranslation(['nutrition', 'common']);
  const navigate = useNavigate();
  const me = useMyNutrition();
  const book = useBookAppointment();
  const { register, handleSubmit, formState } = useForm<AppointmentInput>({
    values: me.data?.appointment ? { date: me.data.appointment.date, time: me.data.appointment.time } : undefined,
  });

  if (me.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (!me.data?.consultation) return <Navigate to={paths.consultation} replace />;

  const onSubmit = (input: AppointmentInput) => book.mutate(input, { onSuccess: () => navigate(paths.root) });

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="text-2xl font-medium text-ink-strong">{t('book.title')}</h2>
      <p className="mt-2 text-ink-muted">{t('book.text')}</p>
      <Card className="mt-6 p-8">
        <form onSubmit={handleSubmit(onSubmit, () => snackbar.show({ tone: 'warning', message: t('common:snackbar.invalid') }))} noValidate className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex items-end gap-3">
              <Calendar className="mb-3 size-5 shrink-0 text-section-nutrition" aria-hidden />
              <div className="flex-1">
                <Input
                  id="book-date"
                  type="date"
                  label={t('book.date')}
                  min={localToday()}
                  error={formState.errors.date?.message}
                  {...register('date', { required: t('form.required') })}
                />
              </div>
            </div>
            <div className="flex items-end gap-3">
              <Clock className="mb-3 size-5 shrink-0 text-section-nutrition" aria-hidden />
              <div className="flex-1">
                <Input
                  id="book-time"
                  type="time"
                  label={t('book.time')}
                  min="08:00"
                  max="18:00"
                  step={900}
                  error={formState.errors.time?.message}
                  {...register('time', { required: t('form.required') })}
                />
              </div>
            </div>
          </div>
          <p className="text-xs text-ink-muted">{t('book.hours')}</p>
          {book.isError && <ErrorState title={t('common:state.error')} retryLabel="" />}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-6">
            <Link to={paths.root} className="px-3 text-sm text-ink-muted hover:text-ink">
              {t('form.cancel')}
            </Link>
            <Button type="submit" disabled={book.isPending}>
              {t('book.confirm')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

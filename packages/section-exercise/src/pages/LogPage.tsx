import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Pencil, Trash2 } from 'lucide-react';
import { ActivityType, Intensity, type Locale, type Workout, type WorkoutInput } from '@wellness/contracts';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState, Select, formatDay, isoDay, snackbar } from '@wellness/ui';
import { useDeleteWorkout, useSaveWorkout, useWorkouts } from '../api';
import { ACTIVITY_ICON } from '../activity';

type FormValues = { date: string; activity: ActivityType; minutes: number; intensity: Intensity; notes: string };

const INTENSITY_TONE = { light: 'neutral', moderate: 'info', vigorous: 'warning' } as const;

export function LogPage() {
  const { t, i18n } = useTranslation(['exercise', 'common']);
  const locale = i18n.language as Locale;
  const [params] = useSearchParams();
  const workouts = useWorkouts();
  const save = useSaveWorkout();
  const remove = useDeleteWorkout();
  const [editing, setEditing] = useState<Workout | null>(null);
  const [saved, setSaved] = useState(false);

  const prefillActivity = ActivityType.safeParse(params.get('activity'));
  const prefillMinutes = Number(params.get('minutes'));
  const blank = (): FormValues => ({
    date: isoDay(0),
    activity: prefillActivity.success ? prefillActivity.data : 'walking',
    minutes: prefillMinutes > 0 ? prefillMinutes : 30,
    intensity: 'moderate',
    notes: '',
  });

  const { register, handleSubmit, reset, formState } = useForm<FormValues>({ defaultValues: blank() });

  const startEdit = (workout: Workout) => {
    setEditing(workout);
    setSaved(false);
    reset({ ...workout, notes: workout.notes ?? '' });
  };
  const cancelEdit = () => {
    setEditing(null);
    reset(blank());
  };

  const onSubmit = (values: FormValues) => {
    const input: WorkoutInput = { ...values, minutes: Number(values.minutes), notes: values.notes.trim() || undefined };
    save.mutate(
      { id: editing?.id, input },
      {
        onSuccess: () => {
          setEditing(null);
          setSaved(true);
          reset(blank());
        },
      },
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="h-fit p-6 lg:col-span-2">
        <h2 className="text-lg font-medium text-ink-strong">{editing ? t('log.editTitle') : t('log.addTitle')}</h2>
        <form onSubmit={handleSubmit(onSubmit, () => snackbar.show({ tone: 'warning', message: t('common:snackbar.invalid') }))} noValidate className="mt-5 space-y-4">
          <Input
            type="date"
            label={t('log.date')}
            max={isoDay(0)}
            error={formState.errors.date?.message}
            {...register('date', {
              required: t('log.required'),
              validate: (value) => value <= isoDay(0) || t('log.noFuture'),
            })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select label={t('log.activity')} {...register('activity')}>
              {ActivityType.options.map((activity) => (
                <option key={activity} value={activity}>
                  {t(`activities.${activity}`)}
                </option>
              ))}
            </Select>
            <Input
              type="number"
              label={t('log.minutes')}
              min={5}
              max={300}
              error={formState.errors.minutes?.message}
              {...register('minutes', {
                valueAsNumber: true,
                required: t('log.required'),
                min: { value: 5, message: t('log.minutesRange') },
                max: { value: 300, message: t('log.minutesRange') },
              })}
            />
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-ink">{t('log.intensity')}</legend>
            <div className="flex gap-2">
              {Intensity.options.map((intensity) => (
                <label key={intensity} className="flex-1 cursor-pointer">
                  <input type="radio" value={intensity} className="peer sr-only" {...register('intensity')} />
                  <span className="block rounded-lg border border-line px-3 py-2 text-center text-sm text-ink peer-checked:border-section-exercise peer-checked:bg-section-exercise/10 peer-checked:font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-focus">
                    {t(`intensity.${intensity}`)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <Input label={t('log.notes')} maxLength={200} placeholder={t('log.notesPlaceholder')} {...register('notes')} />
          {save.isError && (
            <p role="alert" className="text-sm text-status-error">
              {t('common:state.error')}
            </p>
          )}
          {saved && !editing && (
            <p role="status" className="text-sm text-status-success">
              {t('log.saved')}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>
              {editing ? t('log.update') : t('log.add')}
            </Button>
            {editing && (
              <Button variant="ghost" onClick={cancelEdit}>
                {t('overview.cancel')}
              </Button>
            )}
          </div>
        </form>
      </Card>

      <section className="lg:col-span-3" aria-labelledby="history">
        <h2 id="history" className="mb-4 text-lg font-medium text-ink-strong">
          {t('log.history')}
        </h2>
        {workouts.isPending && <LoadingState label={t('common:state.loading')} />}
        {workouts.isError && <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => workouts.refetch()} />}
        {workouts.isSuccess && workouts.data.length === 0 && <EmptyState title={t('log.empty')} />}
        {workouts.isSuccess && workouts.data.length > 0 && (
          <Card padded={false}>
            <ul className="divide-y divide-line">
              {workouts.data.map((workout) => {
                const Icon = ACTIVITY_ICON[workout.activity];
                return (
                  <li key={workout.id} className="flex items-center gap-4 px-5 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-section-exercise/15">
                      <Icon className="size-5 text-section-exercise" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink">
                        {t(`activities.${workout.activity}`)} · {t('overview.minutes', { count: workout.minutes })}
                      </p>
                      <p className="truncate text-sm text-ink-muted">
                        {formatDay(workout.date, locale)}
                        {workout.notes ? ` · ${workout.notes}` : ''}
                      </p>
                    </div>
                    <Badge tone={INTENSITY_TONE[workout.intensity]}>{t(`intensity.${workout.intensity}`)}</Badge>
                    <button type="button" onClick={() => startEdit(workout)} aria-label={t('log.edit')} title={t('log.edit')} className="rounded-full p-2 text-ink-muted hover:bg-surface-subtle hover:text-ink">
                      <Pencil className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove.mutate(workout.id)}
                      aria-label={t('log.delete')}
                      title={t('log.delete')}
                      className="rounded-full p-2 text-ink-muted hover:bg-surface-subtle hover:text-status-error"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </section>
    </div>
  );
}

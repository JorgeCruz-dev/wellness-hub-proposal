import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Pencil, PiggyBank, Plus, Trash2 } from 'lucide-react';
import type { Locale, SavingsGoal, SavingsGoalInput } from '@wellness/contracts';
import { Button, Card, EmptyState, ErrorState, Input, LoadingState, ProgressBar, formatDay, isoDay, snackbar } from '@wellness/ui';
import { useDeleteGoal, useGoals, useSaveGoal } from '../api';
import { formatMoney } from '../money';

const monthsUntil = (iso: string) => {
  const [y, m] = iso.split('-').map(Number);
  const now = new Date();
  return Math.max(1, (y! - now.getFullYear()) * 12 + (m! - 1 - now.getMonth()));
};

function GoalForm({ goal, onDone }: { goal: SavingsGoal | null; onDone: () => void }) {
  const { t } = useTranslation(['finance', 'common']);
  const save = useSaveGoal();
  const { register, handleSubmit, formState } = useForm<SavingsGoalInput>({
    defaultValues: goal ?? { name: '', target: 10000, saved: 0, targetDate: isoDay(180) },
  });
  const onSubmit = (input: SavingsGoalInput) =>
    save.mutate({ id: goal?.id, input: { ...input, target: Number(input.target), saved: Number(input.saved) } }, { onSuccess: onDone });

  return (
    <Card className="p-6">
      <h2 className="text-lg font-medium text-ink-strong">{goal ? t('goals.editTitle') : t('goals.newTitle')}</h2>
      <form onSubmit={handleSubmit(onSubmit, () => snackbar.show({ tone: 'warning', message: t('common:snackbar.invalid') }))} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
        <Input label={t('goals.name')} maxLength={60} error={formState.errors.name?.message} {...register('name', { required: t('goals.required'), validate: (v) => v.trim().length > 0 || t('goals.required') })} />
        <Input type="date" label={t('goals.date')} min={isoDay(1)} error={formState.errors.targetDate?.message} {...register('targetDate', { required: t('goals.required') })} />
        <Input
          type="number"
          label={t('goals.target')}
          min={1}
          step={500}
          error={formState.errors.target?.message}
          {...register('target', { valueAsNumber: true, required: t('goals.required'), min: { value: 1, message: t('goals.positive') } })}
        />
        <Input
          type="number"
          label={t('goals.saved')}
          min={0}
          step={500}
          error={formState.errors.saved?.message}
          {...register('saved', { valueAsNumber: true, min: { value: 0, message: t('goals.positive') } })}
        />
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={save.isPending}>
            {goal ? t('goals.update') : t('goals.create')}
          </Button>
          <Button variant="ghost" onClick={onDone}>
            {t('goals.cancel')}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function AddMoney({ goal }: { goal: SavingsGoal }) {
  const { t } = useTranslation('finance');
  const save = useSaveGoal();
  const [amount, setAmount] = useState('');
  const value = Number(amount);
  return (
    <form
      className="mt-4 flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (value > 0) save.mutate({ id: goal.id, input: { ...goal, saved: goal.saved + value } }, { onSuccess: () => setAmount('') });
      }}
    >
      <label className="flex flex-1 flex-col gap-1 text-xs text-ink-muted">
        {t('goals.addMoney')}
        <input type="number" min={1} step={100} value={amount} onChange={(event) => setAmount(event.target.value)} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink" />
      </label>
      <Button size="sm" type="submit" disabled={!(value > 0) || save.isPending}>
        <Plus className="size-4" aria-hidden />
        {t('goals.add')}
      </Button>
    </form>
  );
}

export function GoalsPage() {
  const { t, i18n } = useTranslation(['finance', 'common']);
  const locale = i18n.language as Locale;
  const goals = useGoals(locale);
  const remove = useDeleteGoal();
  const [editing, setEditing] = useState<SavingsGoal | 'new' | null>(null);

  if (goals.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (goals.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => goals.refetch()} />;

  return (
    <div className="space-y-6">
      {editing ? (
        <GoalForm key={editing === 'new' ? 'new' : editing.id} goal={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
      ) : (
        <Button onClick={() => setEditing('new')}>
          <Plus className="size-4" aria-hidden />
          {t('goals.new')}
        </Button>
      )}
      {goals.data.length === 0 && <EmptyState title={t('goals.empty')} />}
      <ul className="grid gap-5 md:grid-cols-2">
        {goals.data.map((goal) => {
          const remaining = Math.max(0, goal.target - goal.saved);
          const monthly = remaining / monthsUntil(goal.targetDate);
          const reached = remaining === 0;
          return (
            <li key={goal.id}>
              <Card className="h-full">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-section-finance/15">
                    <PiggyBank className="size-5 text-section-finance" aria-hidden />
                  </span>
                  <div className="flex-1">
                    <h2 className="font-medium text-ink-strong">{goal.name}</h2>
                    <p className="flex items-center gap-1 text-sm text-ink-muted">
                      <CalendarDays className="size-3.5" aria-hidden />
                      {t('goals.by', { date: formatDay(goal.targetDate, locale, { month: 'long', year: 'numeric' }) })}
                    </p>
                  </div>
                  <button type="button" onClick={() => setEditing(goal)} aria-label={t('goals.edit')} title={t('goals.edit')} className="rounded-full p-2 text-ink-muted hover:bg-surface-subtle hover:text-ink">
                    <Pencil className="size-4" aria-hidden />
                  </button>
                  <button type="button" onClick={() => remove.mutate(goal.id)} aria-label={t('goals.delete')} title={t('goals.delete')} className="rounded-full p-2 text-ink-muted hover:bg-surface-subtle hover:text-status-error">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                <p className="mt-4 text-2xl font-medium text-ink-strong">
                  {formatMoney(goal.saved, locale)}
                  <span className="text-base font-normal text-ink-muted"> / {formatMoney(goal.target, locale)}</span>
                </p>
                <div className="mt-2">
                  <ProgressBar value={(goal.saved / goal.target) * 100} color="var(--color-section-finance)" label={goal.name} />
                </div>
                <p className="mt-2 text-sm text-ink-muted">{reached ? t('goals.reached') : t('goals.monthly', { amount: formatMoney(Math.ceil(monthly), locale) })}</p>
                {!reached && <AddMoney goal={goal} />}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

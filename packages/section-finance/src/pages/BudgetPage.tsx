import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2 } from 'lucide-react';
import { BudgetKind, type Budget, type BudgetLine, type Locale } from '@wellness/contracts';
import { Button, Card, ErrorState, LoadingState, cx } from '@wellness/ui';
import { useBudget, useSaveBudget } from '../api';
import { formatMoney, formatPercent } from '../money';

/** The 50/30/20 guideline used for the comparison. */
const TARGET: Record<BudgetKind, number> = { needs: 0.5, wants: 0.3, savings: 0.2 };

const field = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink';

export function BudgetPage() {
  const { t, i18n } = useTranslation(['finance', 'common']);
  const locale = i18n.language as Locale;
  const budget = useBudget(locale);
  const save = useSaveBudget();
  const [draft, setDraft] = useState<Budget | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (budget.data) setDraft(budget.data);
  }, [budget.data]);

  if (budget.isPending || !draft) return <LoadingState label={t('common:state.loading')} />;
  if (budget.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => budget.refetch()} />;

  const income = draft.monthlyIncome;
  const totals = Object.fromEntries(BudgetKind.options.map((kind) => [kind, draft.lines.filter((l) => l.kind === kind).reduce((s, l) => s + l.amount, 0)])) as Record<BudgetKind, number>;
  const planned = totals.needs + totals.wants + totals.savings;
  const left = income - planned;
  const valid = income > 0 && draft.lines.every((l) => l.name.trim() && l.amount >= 0);
  const dirty = JSON.stringify(draft) !== JSON.stringify(budget.data);

  const update = (next: Budget) => {
    setDraft(next);
    setSaved(false);
  };
  const updateLine = (id: string, patch: Partial<BudgetLine>) => update({ ...draft, lines: draft.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="p-6 lg:col-span-3">
        <h2 className="text-lg font-medium text-ink-strong">{t('budget.title')}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t('budget.text')}</p>
        <label className="mt-5 flex max-w-xs flex-col gap-1.5 text-sm font-medium text-ink">
          {t('budget.income')}
          <input
            type="number"
            min={0}
            step={500}
            value={income}
            onChange={(event) => update({ ...draft, monthlyIncome: Math.max(0, Number(event.target.value)) })}
            className={field}
          />
        </label>
        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-ink-muted">
              <th className="pb-2 font-medium">{t('budget.columns.name')}</th>
              <th className="pb-2 font-medium">{t('budget.columns.kind')}</th>
              <th className="pb-2 text-right font-medium">{t('budget.columns.amount')}</th>
              <th className="pb-2">
                <span className="sr-only">{t('budget.remove')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {draft.lines.map((line) => (
              <tr key={line.id} className="border-t border-line">
                <td className="py-2 pr-2">
                  <input aria-label={t('budget.columns.name')} value={line.name} maxLength={60} onChange={(event) => updateLine(line.id, { name: event.target.value })} className={cx(field, !line.name.trim() && 'border-status-error')} />
                </td>
                <td className="py-2 pr-2">
                  <select aria-label={t('budget.columns.kind')} value={line.kind} onChange={(event) => updateLine(line.id, { kind: BudgetKind.parse(event.target.value) })} className={field}>
                    {BudgetKind.options.map((kind) => (
                      <option key={kind} value={kind}>
                        {t(`kinds.${kind}`)}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2 pr-2">
                  <input
                    aria-label={t('budget.columns.amount')}
                    type="number"
                    min={0}
                    step={100}
                    value={line.amount}
                    onChange={(event) => updateLine(line.id, { amount: Math.max(0, Number(event.target.value)) })}
                    className={cx(field, 'text-right')}
                  />
                </td>
                <td className="py-2 text-right">
                  <button
                    type="button"
                    onClick={() => update({ ...draft, lines: draft.lines.filter((l) => l.id !== line.id) })}
                    aria-label={t('budget.remove')}
                    title={t('budget.remove')}
                    className="rounded-full p-2 text-ink-muted hover:bg-surface-subtle hover:text-status-error"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => update({ ...draft, lines: [...draft.lines, { id: crypto.randomUUID(), name: '', kind: 'wants', amount: 0 }] })}
          >
            <Plus className="size-4" aria-hidden />
            {t('budget.add')}
          </Button>
          <span className="flex-1" />
          {saved && !dirty && (
            <span role="status" className="text-sm text-status-success">
              {t('budget.saved')}
            </span>
          )}
          {save.isError && (
            <span role="alert" className="text-sm text-status-error">
              {t('common:state.error')}
            </span>
          )}
          <Button disabled={!valid || !dirty || save.isPending} onClick={() => save.mutate(draft, { onSuccess: () => setSaved(true) })}>
            {t('budget.save')}
          </Button>
        </div>
      </Card>

      <div className="space-y-6 lg:col-span-2">
        <Card>
          <h2 className="text-lg font-medium text-ink-strong">{t('budget.summary')}</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-muted">{t('budget.income')}</dt>
              <dd className="font-medium text-ink">{formatMoney(income, locale)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">{t('budget.planned')}</dt>
              <dd className="font-medium text-ink">{formatMoney(planned, locale)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <dt className="font-medium text-ink">{left >= 0 ? t('budget.left') : t('budget.over')}</dt>
              <dd className={cx('font-medium', left >= 0 ? 'text-status-success' : 'text-status-error')}>{formatMoney(Math.abs(left), locale)}</dd>
            </div>
          </dl>
        </Card>
        <Card>
          <h2 className="text-lg font-medium text-ink-strong">{t('budget.rule')}</h2>
          <p className="mb-5 text-sm text-ink-muted">{t('budget.ruleText')}</p>
          <ul className="space-y-5">
            {BudgetKind.options.map((kind) => {
              const share = income > 0 ? totals[kind] / income : 0;
              const target = TARGET[kind];
              const ok = kind === 'savings' ? share >= target : share <= target;
              return (
                <li key={kind}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-ink">{t(`kinds.${kind}`)}</span>
                    <span className="text-ink-muted">
                      {formatPercent(share, locale)} · {t('budget.target', { value: formatPercent(target, locale) })}
                    </span>
                  </div>
                  <div className="relative h-2 rounded-full bg-surface-subtle" role="img" aria-label={`${t(`kinds.${kind}`)}: ${formatPercent(share, locale)}, ${t('budget.target', { value: formatPercent(target, locale) })}`}>
                    <div className="h-full rounded-full bg-section-finance" style={{ width: `${Math.min(100, share * 100)}%` }} />
                    <div className="absolute -top-1 h-4 w-0.5 bg-ink" style={{ left: `${target * 100}%` }} />
                  </div>
                  <p className={cx('mt-1 text-xs', ok ? 'text-status-success' : 'text-ink-muted')}>{t(`budget.hint.${kind}.${ok ? 'ok' : 'off'}`)}</p>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}

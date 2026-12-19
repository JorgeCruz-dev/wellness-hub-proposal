import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CalendarCheck, HeartHandshake, Lock, Pencil, Trash2, TrendingUp } from 'lucide-react';
import { MoodTag, type Locale, type MoodEntry } from '@wellness/contracts';
import { Button, Card, ErrorState, LoadingState, StatTile, cx, formatDay, isoDay } from '@wellness/ui';
import { useDeleteMood, useMentalOverview, useMoodHistory, useSaveMood } from '../api';
import { MoodTrend } from '../components/MoodTrend';
import { MOODS, moodIcon } from '../mood';
import { paths } from '../paths';

const ACCENT = 'var(--color-section-mental-health)';

function CheckInForm({ today, onSaved }: { today: MoodEntry | null; onSaved: () => void }) {
  const { t } = useTranslation('mental-health');
  const save = useSaveMood();
  const [mood, setMood] = useState<number | null>(today?.mood ?? null);
  const [tags, setTags] = useState<MoodTag[]>(today?.tags ?? []);
  const [note, setNote] = useState(today?.note ?? '');

  useEffect(() => {
    setMood(today?.mood ?? null);
    setTags(today?.tags ?? []);
    setNote(today?.note ?? '');
  }, [today]);

  const toggleTag = (tag: MoodTag) => setTags((current) => (current.includes(tag) ? current.filter((x) => x !== tag) : [...current, tag]));

  const submit = () => {
    if (mood === null) return;
    save.mutate(
      { id: today?.id, input: { date: isoDay(0), mood, tags, note: note.trim() || undefined } },
      { onSuccess: onSaved },
    );
  };

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-3 text-sm font-medium text-ink">{t('checkIn.question')}</legend>
        <div className="grid grid-cols-5 gap-2">
          {MOODS.map(({ value, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={mood === value}
              onClick={() => setMood(value)}
              className={cx(
                'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs transition-colors',
                mood === value ? 'border-section-mental-health bg-section-mental-health/10 font-medium text-ink-strong' : 'border-line text-ink-muted hover:bg-surface-subtle',
              )}
            >
              <Icon className="size-7" style={{ color: mood === value ? ACCENT : undefined }} aria-hidden />
              {t(`moods.${value}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink">{t('checkIn.tags')}</legend>
        <div className="flex flex-wrap gap-2">
          {MoodTag.options.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={tags.includes(tag)}
              onClick={() => toggleTag(tag)}
              className={cx(
                'rounded-full border px-3 py-1 text-sm',
                tags.includes(tag) ? 'border-section-mental-health bg-section-mental-health/10 text-ink-strong' : 'border-line text-ink-muted hover:bg-surface-subtle',
              )}
            >
              {t(`tags.${tag}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
        {t('checkIn.note')}
        <textarea
          value={note}
          maxLength={280}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t('checkIn.notePlaceholder')}
          className="min-h-20 rounded-lg border border-line bg-surface px-3 py-2 font-normal text-ink placeholder:text-ink-muted/70"
        />
      </label>
      {save.isError && (
        <p role="alert" className="text-sm text-status-error">
          {t('common:state.error')}
        </p>
      )}
      <Button onClick={submit} disabled={mood === null || save.isPending}>
        {today ? t('checkIn.update') : t('checkIn.save')}
      </Button>
    </div>
  );
}

export function CheckInPage() {
  const { t, i18n } = useTranslation(['mental-health', 'common']);
  const locale = i18n.language as Locale;
  const overview = useMentalOverview();
  const history = useMoodHistory();
  const remove = useDeleteMood();
  const [editing, setEditing] = useState(false);

  if (overview.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (overview.isError)
    return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => overview.refetch()} />;

  const { today, days, average7, checkInsThisWeek, topTags } = overview.data;
  const showForm = !today || editing;
  const lowMood = today !== null && today.mood <= 2;
  const TodayIcon = today ? moodIcon(today.mood) : null;

  return (
    <div className="space-y-6">
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <Lock className="size-4" aria-hidden />
        {t('privacy')}
      </p>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-4 text-lg font-medium text-ink-strong">{t('checkIn.title')}</h2>
          {showForm ? (
            <CheckInForm today={today} onSaved={() => setEditing(false)} />
          ) : (
            <div role="status">
              <div className="flex items-center gap-3">
                {TodayIcon && <TodayIcon className="size-10" style={{ color: ACCENT }} aria-hidden />}
                <div>
                  <p className="font-medium text-ink-strong">{t('checkIn.done', { mood: t(`moods.${today!.mood}`) })}</p>
                  {today!.tags.length > 0 && <p className="text-sm text-ink-muted">{today!.tags.map((tag) => t(`tags.${tag}`)).join(' · ')}</p>}
                </div>
              </div>
              {today!.note && <p className="mt-3 rounded-lg bg-surface-subtle p-3 text-sm text-ink">{today!.note}</p>}
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setEditing(true)}>
                <Pencil className="size-3.5" aria-hidden />
                {t('checkIn.edit')}
              </Button>
            </div>
          )}
          {lowMood && !editing && (
            <div className="mt-5 rounded-lg border border-section-mental-health/40 bg-section-mental-health/10 p-4">
              <p className="flex items-center gap-2 font-medium text-ink-strong">
                <HeartHandshake className="size-4" style={{ color: ACCENT }} aria-hidden />
                {t('lowMood.title')}
              </p>
              <p className="mt-1 text-sm text-ink">{t('lowMood.text')}</p>
              <Link to={paths.support} className="mt-3 inline-block text-sm font-medium text-link hover:underline">
                {t('lowMood.cta')}
              </Link>
            </div>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-3">
          <div className="grid gap-4 sm:grid-cols-2">
            <StatTile icon={CalendarCheck} color={ACCENT} label={t('stats.checkIns')} value={`${checkInsThisWeek} / 7`} hint={t('stats.last7')} />
            <StatTile
              icon={TrendingUp}
              color={ACCENT}
              label={t('stats.average')}
              value={average7 === null ? '–' : t(`moods.${Math.round(average7)}`)}
              hint={topTags.length ? t('stats.topTags', { tags: topTags.map((tag) => t(`tags.${tag}`)).join(', ') }) : t('stats.last7')}
            />
          </div>
          <Card>
            <h2 className="text-lg font-medium text-ink-strong">{t('trend.title')}</h2>
            <p className="mb-4 text-sm text-ink-muted">{t('trend.text')}</p>
            <MoodTrend days={days} locale={locale} />
          </Card>
        </div>
      </div>

      {history.isSuccess && history.data.length > 0 && (
        <section aria-labelledby="history">
          <h2 id="history" className="mb-4 text-lg font-medium text-ink-strong">
            {t('history.title')}
          </h2>
          <Card padded={false}>
            <ul className="divide-y divide-line">
              {history.data.slice(0, 7).map((entry) => {
                const Icon = moodIcon(entry.mood);
                return (
                  <li key={entry.id} className="flex items-center gap-4 px-5 py-3">
                    <Icon className="size-6 shrink-0" style={{ color: ACCENT }} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink">{t(`moods.${entry.mood}`)}</p>
                      <p className="truncate text-sm text-ink-muted">
                        {formatDay(entry.date, locale)}
                        {entry.tags.length ? ` · ${entry.tags.map((tag) => t(`tags.${tag}`)).join(', ')}` : ''}
                        {entry.note ? ` · ${entry.note}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove.mutate(entry.id)}
                      aria-label={t('history.delete')}
                      title={t('history.delete')}
                      className="rounded-full p-2 text-ink-muted hover:bg-surface-subtle hover:text-status-error"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </section>
      )}
    </div>
  );
}

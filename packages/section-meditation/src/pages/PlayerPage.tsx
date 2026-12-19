import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle2, Flame, Pause, Play, RotateCcw, Square } from 'lucide-react';
import type { BreathPattern, Locale } from '@wellness/contracts';
import { Button, Card, ErrorState, LoadingState, cx } from '@wellness/ui';
import { useCompleteSession, useMeditationStats, useSession } from '../api';
import { paths } from '../paths';

type Status = 'idle' | 'running' | 'paused' | 'done';
type Phase = 'inhale' | 'hold' | 'exhale';

/** Which breathing phase we are in, and how long it lasts, at a given second. */
const breathAt = (seconds: number, breath: BreathPattern): { phase: Phase; duration: number } => {
  const cycle = breath.inhale + breath.hold + breath.exhale;
  const t = seconds % cycle;
  if (t < breath.inhale) return { phase: 'inhale', duration: breath.inhale };
  if (t < breath.inhale + breath.hold) return { phase: 'hold', duration: breath.hold };
  return { phase: 'exhale', duration: breath.exhale };
};

const clock = (totalSeconds: number) => {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Guided player: a timer, a breathing circle that follows the session's rhythm, and guidance lines. */
export function PlayerPage() {
  const { id = '' } = useParams();
  const { t, i18n } = useTranslation(['meditation', 'common']);
  const locale = i18n.language as Locale;
  const session = useSession(id, locale);
  const stats = useMeditationStats(locale);
  const complete = useCompleteSession();

  const [status, setStatus] = useState<Status>('idle');
  const [elapsed, setElapsed] = useState(0);
  /** Demo only: runs the session ten times faster so it can be shown in a meeting. */
  const [fast, setFast] = useState(false);
  const last = useRef<number | null>(null);

  const total = (session.data?.minutes ?? 0) * 60;

  useEffect(() => {
    if (status !== 'running') {
      last.current = null;
      return;
    }
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = last.current === null ? 0 : (now - last.current) / 1000;
      last.current = now;
      setElapsed((value) => Math.min(total, value + delta * (fast ? 10 : 1)));
    }, 200);
    return () => window.clearInterval(timer);
  }, [status, fast, total]);

  const finish = (practicedSeconds: number) => {
    setStatus('done');
    complete.mutate({ sessionId: id, minutes: Math.max(1, Math.round(practicedSeconds / 60)) });
  };

  useEffect(() => {
    if (status === 'running' && total > 0 && elapsed >= total) finish(total);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, total, status]);

  if (session.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (session.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => session.refetch()} />;

  const { title, description, guidance, breath } = session.data;
  const { phase, duration } = breathAt(elapsed, breath);
  const active = status === 'running' || status === 'paused';
  const line = guidance[Math.min(guidance.length - 1, Math.floor((elapsed / Math.max(total, 1)) * guidance.length))]!;
  const expanded = active && phase !== 'exhale';
  const phaseSeconds = (fast ? duration / 10 : duration).toFixed(2);

  const restart = () => {
    complete.reset();
    setElapsed(0);
    setStatus('idle');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link to={paths.root} className="mb-4 inline-flex items-center gap-1 text-sm text-link hover:underline">
        <ArrowLeft className="size-4" aria-hidden />
        {t('player.back')}
      </Link>
      <Card padded={false} className="overflow-hidden">
        <div className="bg-brand-navy px-8 py-10 text-center text-white dark:bg-surface-subtle dark:text-ink">
          <h2 className="text-2xl font-medium">{title}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/75 dark:text-ink-muted">{description}</p>

          {status === 'done' ? (
            <div className="py-10" role="status">
              <CheckCircle2 className="mx-auto size-16 text-brand-turquoise" aria-hidden />
              <p className="mt-4 text-xl font-medium">{t('player.doneTitle')}</p>
              {complete.isPending && <p className="mt-2 text-sm text-white/75">{t('player.saving')}</p>}
              {complete.isError && <p className="mt-2 text-sm text-red-200">{t('common:state.error')}</p>}
              {complete.isSuccess && stats.data && (
                <p className="mt-2 flex items-center justify-center gap-2 text-sm text-white/85 dark:text-ink-muted">
                  <Flame className="size-4 text-brand-turquoise" aria-hidden />
                  {t('player.streak', { count: stats.data.streakDays })}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="relative mx-auto my-10 grid size-64 place-items-center">
                <div
                  aria-hidden
                  className={cx('absolute inset-0 rounded-full bg-brand-turquoise/20 ease-in-out motion-safe:transition-transform', expanded ? 'scale-100' : 'scale-50')}
                  style={{ transitionDuration: `${phaseSeconds}s` }}
                />
                <div
                  aria-hidden
                  className={cx('absolute inset-8 rounded-full bg-brand-turquoise/40 ease-in-out motion-safe:transition-transform', expanded ? 'scale-100' : 'scale-60')}
                  style={{ transitionDuration: `${phaseSeconds}s` }}
                />
                <div className="relative">
                  <p className="text-4xl font-medium tabular-nums" aria-label={t('player.remaining')}>
                    {clock(total - elapsed)}
                  </p>
                  <p className="mt-1 text-sm uppercase tracking-widest text-white/80 dark:text-ink-muted" aria-live="polite">
                    {active ? t(`player.phase.${phase}`) : t('player.ready')}
                  </p>
                </div>
              </div>
              <p className="mx-auto min-h-12 max-w-md text-lg" aria-live="polite">
                {active ? line : t('player.intro', { inhale: breath.inhale, hold: breath.hold, exhale: breath.exhale })}
              </p>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex gap-2">
            {status === 'idle' && (
              <Button onClick={() => setStatus('running')}>
                <Play className="size-4" aria-hidden />
                {t('player.start')}
              </Button>
            )}
            {status === 'running' && (
              <Button onClick={() => setStatus('paused')}>
                <Pause className="size-4" aria-hidden />
                {t('player.pause')}
              </Button>
            )}
            {status === 'paused' && (
              <Button onClick={() => setStatus('running')}>
                <Play className="size-4" aria-hidden />
                {t('player.resume')}
              </Button>
            )}
            {active && (
              <Button variant="secondary" onClick={() => finish(elapsed)} disabled={elapsed < 30}>
                <Square className="size-4" aria-hidden />
                {t('player.end')}
              </Button>
            )}
            {status === 'done' && (
              <>
                <Button variant="secondary" onClick={restart}>
                  <RotateCcw className="size-4" aria-hidden />
                  {t('player.again')}
                </Button>
                <Link to={paths.root} className="inline-flex items-center rounded-full bg-action px-5 py-2.5 text-sm font-medium text-action-ink hover:bg-action-hover">
                  {t('player.more')}
                </Link>
              </>
            )}
          </div>
          {status !== 'done' && (
            <label className="flex items-center gap-2 text-xs text-ink-muted">
              <input type="checkbox" checked={fast} onChange={(event) => setFast(event.target.checked)} />
              {t('player.fast')}
            </label>
          )}
        </div>
      </Card>
    </div>
  );
}

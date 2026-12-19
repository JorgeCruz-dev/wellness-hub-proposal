import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, GraduationCap } from 'lucide-react';
import type { Locale } from '@wellness/contracts';
import { Badge, Card, ErrorState, LoadingState, ProgressBar } from '@wellness/ui';
import { useLessons } from '../api';
import { paths } from '../paths';

export function LessonsPage() {
  const { t, i18n } = useTranslation(['finance', 'common']);
  const lessons = useLessons(i18n.language as Locale);

  if (lessons.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (lessons.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => lessons.refetch()} />;

  const done = lessons.data.filter((l) => l.completed).length;
  const next = lessons.data.find((l) => !l.completed);

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-section-finance/15">
          <GraduationCap className="size-6 text-section-finance" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="font-medium text-ink-strong">{t('lessons.progress', { done, total: lessons.data.length })}</p>
          <div className="mt-2 max-w-md">
            <ProgressBar value={(done / lessons.data.length) * 100} color="var(--color-section-finance)" label={t('lessons.progressLabel')} />
          </div>
        </div>
        {next && (
          <Link to={paths.lesson(next.id)} className="inline-flex items-center justify-center rounded-full bg-action px-5 py-2.5 text-sm font-medium text-action-ink hover:bg-action-hover">
            {t('lessons.continue')}
          </Link>
        )}
      </Card>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.data.map((lesson) => (
          <li key={lesson.id}>
            <Link to={paths.lesson(lesson.id)} className="group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-focus">
              <Card className="flex h-full flex-col border-t-4 transition-shadow group-hover:shadow-md" style={{ borderTopColor: 'var(--color-section-finance)' }}>
                <div className="flex items-center justify-between">
                  <Badge>{t(`topics.${lesson.topic}`)}</Badge>
                  {lesson.completed && (
                    <span className="flex items-center gap-1 text-xs font-medium text-status-success">
                      <CheckCircle2 className="size-4" aria-hidden />
                      {t('lessons.done', { score: lesson.score })}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-medium text-ink-strong">{lesson.title}</h2>
                <p className="mt-1 flex-1 text-sm text-ink-muted">{lesson.summary}</p>
                <p className="mt-4 flex items-center gap-1.5 text-sm text-ink-muted">
                  <Clock className="size-4" aria-hidden />
                  {t('lessons.minutes', { count: lesson.minutes })}
                </p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-muted">{t('lessons.disclaimer')}</p>
    </div>
  );
}

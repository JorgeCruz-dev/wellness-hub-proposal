import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import type { Locale } from '@wellness/contracts';
import { Button, Card, ErrorState, LoadingState, cx } from '@wellness/ui';
import { useCompleteLesson, useLesson, useLessons } from '../api';
import { paths } from '../paths';

export function LessonPage() {
  const { id = '' } = useParams();
  const { t, i18n } = useTranslation(['finance', 'common']);
  const locale = i18n.language as Locale;
  const lesson = useLesson(id, locale);
  const lessons = useLessons(locale);
  const complete = useCompleteLesson();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);

  if (lesson.isPending) return <LoadingState label={t('common:state.loading')} />;
  if (lesson.isError) return <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => lesson.refetch()} />;

  const { title, summary, body, quiz, minutes } = lesson.data;
  const allAnswered = quiz.every((_, i) => answers[i] !== undefined);
  const correct = quiz.filter((q, i) => answers[i] === q.answer).length;
  const score = Math.round((correct / quiz.length) * 100);
  const index = lessons.data?.findIndex((l) => l.id === id) ?? -1;
  const next = index >= 0 ? lessons.data?.[index + 1] : undefined;

  const check = () => {
    setChecked(true);
    complete.mutate({ id, score });
  };
  const retry = () => {
    setAnswers({});
    setChecked(false);
    complete.reset();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to={paths.root} className="inline-flex items-center gap-1 text-sm text-link hover:underline">
        <ArrowLeft className="size-4" aria-hidden />
        {t('lesson.back')}
      </Link>
      <Card className="p-8">
        <p className="text-sm text-ink-muted">{t('lessons.minutes', { count: minutes })}</p>
        <h2 className="mt-1 text-2xl font-medium text-ink-strong">{title}</h2>
        <p className="mt-2 text-ink-muted">{summary}</p>
        <div className="mt-6 space-y-4 text-ink">
          {body.map((paragraph) => (
            <p key={paragraph} className="leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>
      </Card>

      <Card className="p-8">
        <h2 className="text-lg font-medium text-ink-strong">{t('lesson.quiz')}</h2>
        <ol className="mt-5 space-y-6">
          {quiz.map((q, qi) => (
            <li key={q.question}>
              <fieldset>
                <legend className="font-medium text-ink">
                  {qi + 1}. {q.question}
                </legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((option, oi) => {
                    const selected = answers[qi] === oi;
                    const isRight = checked && oi === q.answer;
                    const isWrong = checked && selected && oi !== q.answer;
                    return (
                      <label
                        key={option}
                        className={cx(
                          'flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 text-sm',
                          isRight ? 'border-status-success bg-status-success/10' : isWrong ? 'border-status-error bg-status-error/10' : selected ? 'border-section-finance bg-section-finance/10' : 'border-line hover:bg-surface-subtle',
                          checked && 'cursor-default',
                        )}
                      >
                        <input
                          type="radio"
                          name={`q${qi}`}
                          checked={selected}
                          disabled={checked}
                          onChange={() => setAnswers((current) => ({ ...current, [qi]: oi }))}
                        />
                        <span className="flex-1 text-ink">{option}</span>
                        {isRight && <CheckCircle2 className="size-4 text-status-success" aria-label={t('lesson.correct')} />}
                        {isWrong && <XCircle className="size-4 text-status-error" aria-label={t('lesson.incorrect')} />}
                      </label>
                    );
                  })}
                </div>
                {checked && <p className="mt-2 text-sm text-ink-muted">{q.explanation}</p>}
              </fieldset>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!checked ? (
            <Button onClick={check} disabled={!allAnswered}>
              {t('lesson.check')}
            </Button>
          ) : (
            <>
              <p role="status" className="font-medium text-ink-strong">
                {t('lesson.result', { correct, total: quiz.length })}
              </p>
              <Button variant="secondary" onClick={retry}>
                {t('lesson.retry')}
              </Button>
              {next && (
                <Link to={paths.lesson(next.id)} onClick={retry} className="inline-flex items-center rounded-full bg-action px-5 py-2.5 text-sm font-medium text-action-ink hover:bg-action-hover">
                  {t('lesson.next')}
                </Link>
              )}
            </>
          )}
        </div>
      </Card>
    </div>
  );
}

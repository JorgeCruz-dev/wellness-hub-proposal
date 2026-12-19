import { useTranslation } from 'react-i18next';
import { usePublishedContent } from '@wellness/api-client';
import type { Locale } from '@wellness/contracts';
import { Badge, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '@wellness/ui';

/** Week 1 placeholder: shows the section's published content through the mock API. Full screens come in week 5. */
export default function MentalHealthPage() {
  const { t, i18n } = useTranslation(['mental-health', 'common']);
  const content = usePublishedContent('mental-health', i18n.language as Locale);
  const planned = t('planned', { returnObjects: true }) as string[];

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2" aria-labelledby="mental-health-content">
          <h2 id="mental-health-content" className="mb-4 text-lg font-medium text-ink-strong">
            {t('common:section.published')}
          </h2>
          {content.isPending && <LoadingState label={t('common:state.loading')} />}
          {content.isError && (
            <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => content.refetch()} />
          )}
          {content.isSuccess && content.data.items.length === 0 && <EmptyState title={t('common:section.empty')} />}
          {content.isSuccess && content.data.items.length > 0 && (
            <ul className="grid gap-4 sm:grid-cols-2">
              {content.data.items.map((item) => (
                <li key={item.id}>
                  <Card className="h-full border-t-4" style={{ borderTopColor: 'var(--color-section-mental-health)' }}>
                    <Badge>{t(`common:contentType.${item.type}`)}</Badge>
                    <h3 className="mt-3 font-medium text-ink-strong">{item.title}</h3>
                    <p className="mt-1 text-sm text-ink-muted">{item.summary}</p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
        <aside>
          <Card tone="subtle">
            <h2 className="font-medium text-ink-strong">{t('common:section.comingTitle', { week: 5 })}</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-muted">
              {planned.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </>
  );
}

import { useTranslation } from 'react-i18next';
import { usePublishedContent } from '@wellness/api-client';
import type { Locale } from '@wellness/contracts';
import { Badge, Card, EmptyState, ErrorState, LoadingState } from '@wellness/ui';

/** Self-help guides: content the wellness team published for this area (see Content review). */
export function GuidesPage() {
  const { t, i18n } = useTranslation(['mental-health', 'common']);
  const content = usePublishedContent('mental-health', i18n.language as Locale);

  return (
    <section aria-labelledby="guides">
      <h2 id="guides" className="text-lg font-medium text-ink-strong">
        {t('guides.title')}
      </h2>
      <p className="mb-5 text-sm text-ink-muted">{t('guides.text')}</p>
      {content.isPending && <LoadingState label={t('common:state.loading')} />}
      {content.isError && <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => content.refetch()} />}
      {content.isSuccess && content.data.items.length === 0 && <EmptyState title={t('common:section.empty')} />}
      {content.isSuccess && content.data.items.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
  );
}

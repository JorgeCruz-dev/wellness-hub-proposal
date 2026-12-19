import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAdminContent, useChangeContentStatus, useDeleteContent } from '@wellness/api-client';
import { ContentStatus, type ContentItem } from '@wellness/contracts';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, PageHeader, cx } from '@wellness/ui';
import { useSession } from '../session/SessionContext';
import { sections } from '../sections';

type Filter = ContentStatus | 'all';
const FILTERS: Filter[] = ['all', ...ContentStatus.options];

const STATUS_TONE = { draft: 'neutral', in_review: 'warning', published: 'success' } as const;

function Actions({ item }: { item: ContentItem }) {
  const { t } = useTranslation();
  const changeStatus = useChangeContentStatus();
  const remove = useDeleteContent();
  const busy = changeStatus.isPending || remove.isPending;
  const set = (status: ContentStatus) => changeStatus.mutate({ id: item.id, status });

  return (
    <div className="flex flex-wrap justify-end gap-2">
      {item.status === 'draft' && (
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => set('in_review')}>
          {t('admin.submit')}
        </Button>
      )}
      {item.status === 'in_review' && (
        <Button size="sm" disabled={busy} onClick={() => set('published')}>
          {t('admin.approve')}
        </Button>
      )}
      {item.status === 'published' && (
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => set('draft')}>
          {t('admin.unpublish')}
        </Button>
      )}
      <Button size="sm" variant="ghost" disabled={busy} onClick={() => remove.mutate(item.id)}>
        {t('admin.delete')}
      </Button>
    </div>
  );
}

export function AdminContentPage() {
  const { t } = useTranslation();
  const { locale } = useSession();
  const [filter, setFilter] = useState<Filter>('all');
  const content = useAdminContent(filter);
  const sectionByKey = new Map(sections.map((section) => [section.key, section]));

  return (
    <>
      <PageHeader title={t('admin.title')} description={t('admin.description')} />

      <div role="group" aria-label={t('admin.filter')} className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={cx(
              'rounded-full border px-4 py-1.5 text-sm',
              filter === option ? 'border-action bg-action text-action-ink' : 'border-line text-ink hover:bg-surface-subtle',
            )}
          >
            {option === 'all' ? t('admin.all') : t(`status.${option}`)}
          </button>
        ))}
      </div>

      {content.isPending && <LoadingState label={t('state.loading')} />}
      {content.isError && <ErrorState title={t('state.error')} retryLabel={t('state.retry')} onRetry={() => content.refetch()} />}
      {content.isSuccess && content.data.items.length === 0 && <EmptyState title={t('admin.empty')} />}
      {content.isSuccess && content.data.items.length > 0 && (
        <Card padded={false} className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-subtle text-ink-muted">
              <tr>
                <th className="px-5 py-3 font-medium">{t('admin.columns.title')}</th>
                <th className="px-5 py-3 font-medium">{t('admin.columns.area')}</th>
                <th className="px-5 py-3 font-medium">{t('admin.columns.type')}</th>
                <th className="px-5 py-3 font-medium">{t('admin.columns.status')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('admin.columns.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {content.data.items.map((item) => {
                const section = sectionByKey.get(item.section);
                return (
                  <tr key={item.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">{item.title[locale]}</p>
                      <p className="text-ink-muted">{item.summary[locale]}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <span className="size-2.5 rounded-full" style={{ backgroundColor: section?.accent }} aria-hidden />
                        {section ? t('title', { ns: section.namespace }) : item.section}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">{t(`contentType.${item.type}`)}</td>
                    <td className="px-5 py-4">
                      <Badge tone={STATUS_TONE[item.status]}>{t(`status.${item.status}`)}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Actions item={item} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

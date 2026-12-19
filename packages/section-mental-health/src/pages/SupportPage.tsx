import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarClock, Clock, LifeBuoy, Phone, ShieldAlert, Users, X } from 'lucide-react';
import { SessionMode, type Locale, type SupportKind } from '@wellness/contracts';
import { Badge, Button, Card, ErrorState, Input, LoadingState, Select, cx, formatDay, isoDay } from '@wellness/ui';
import { useCancelSession, useRequestSession, useSessionRequests, useSupportContacts } from '../api';

const KIND_ICON: Record<SupportKind, typeof Phone> = { emergency: ShieldAlert, eap: Phone, counseling: CalendarClock, peer: Users };

function RequestForm() {
  const { t } = useTranslation(['mental-health', 'common']);
  const request = useRequestSession();
  const [date, setDate] = useState(isoDay(1));
  const [mode, setMode] = useState<SessionMode>('video');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const valid = date >= isoDay(0);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        request.mutate(
          { preferredDate: date, mode, note: note.trim() || undefined },
          {
            onSuccess: () => {
              setSent(true);
              setNote('');
            },
          },
        );
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          type="date"
          label={t('request.date')}
          min={isoDay(0)}
          value={date}
          onChange={(event) => {
            setDate(event.target.value);
            setSent(false);
          }}
          error={valid ? undefined : t('request.dateError')}
        />
        <Select label={t('request.mode')} value={mode} onChange={(event) => setMode(SessionMode.parse(event.target.value))}>
          {SessionMode.options.map((option) => (
            <option key={option} value={option}>
              {t(`modes.${option}`)}
            </option>
          ))}
        </Select>
      </div>
      <Input label={t('request.note')} maxLength={280} value={note} onChange={(event) => setNote(event.target.value)} placeholder={t('request.notePlaceholder')} />
      {sent && (
        <p role="status" className="text-sm text-status-success">
          {t('request.sent')}
        </p>
      )}
      {request.isError && (
        <p role="alert" className="text-sm text-status-error">
          {t('common:state.error')}
        </p>
      )}
      <Button type="submit" disabled={!valid || request.isPending}>
        {t('request.submit')}
      </Button>
    </form>
  );
}

export function SupportPage() {
  const { t, i18n } = useTranslation(['mental-health', 'common']);
  const locale = i18n.language as Locale;
  const contacts = useSupportContacts(locale);
  const requests = useSessionRequests();
  const cancel = useCancelSession();

  return (
    <div className="space-y-8">
      <section aria-labelledby="contacts">
        <h2 id="contacts" className="mb-4 text-lg font-medium text-ink-strong">
          {t('support.title')}
        </h2>
        {contacts.isPending && <LoadingState label={t('common:state.loading')} />}
        {contacts.isError && <ErrorState title={t('common:state.error')} retryLabel={t('common:state.retry')} onRetry={() => contacts.refetch()} />}
        {contacts.isSuccess && (
          <ul className="grid gap-4 md:grid-cols-2">
            {contacts.data.map((contact) => {
              const Icon = KIND_ICON[contact.kind];
              const urgent = contact.kind === 'emergency';
              return (
                <li key={contact.id}>
                  <Card className={cx('h-full', urgent && 'border-status-error/50 bg-status-error/5')}>
                    <div className="flex items-start gap-3">
                      <span className={cx('grid size-10 shrink-0 place-items-center rounded-full', urgent ? 'bg-status-error/15' : 'bg-section-mental-health/15')}>
                        <Icon className={cx('size-5', urgent ? 'text-status-error' : 'text-section-mental-health')} aria-hidden />
                      </span>
                      <div className="flex-1">
                        <h3 className="font-medium text-ink-strong">{contact.name}</h3>
                        <p className="mt-1 text-sm text-ink-muted">{contact.description}</p>
                        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                          {contact.phone && (
                            <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 font-medium text-link hover:underline">
                              <Phone className="size-4" aria-hidden />
                              {contact.phone}
                            </a>
                          )}
                          <span className="flex items-center gap-1.5 text-ink-muted">
                            <Clock className="size-4" aria-hidden />
                            {contact.hours}
                          </span>
                        </p>
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3">
          <h2 className="flex items-center gap-2 text-lg font-medium text-ink-strong">
            <LifeBuoy className="size-5 text-section-mental-health" aria-hidden />
            {t('request.title')}
          </h2>
          <p className="mb-5 mt-1 text-sm text-ink-muted">{t('request.text')}</p>
          <RequestForm />
        </Card>
        <section className="lg:col-span-2" aria-labelledby="my-requests">
          <h2 id="my-requests" className="mb-4 text-lg font-medium text-ink-strong">
            {t('request.mine')}
          </h2>
          {requests.isSuccess && requests.data.length === 0 && <p className="text-sm text-ink-muted">{t('request.none')}</p>}
          {requests.isSuccess && requests.data.length > 0 && (
            <ul className="space-y-3">
              {requests.data.map((item) => (
                <li key={item.id}>
                  <Card className="flex items-center gap-3">
                    <CalendarClock className="size-5 shrink-0 text-section-mental-health" aria-hidden />
                    <div className="flex-1">
                      <p className="font-medium text-ink">{formatDay(item.preferredDate, locale, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                      <p className="text-sm text-ink-muted">{t(`modes.${item.mode}`)}</p>
                    </div>
                    <Badge tone="info">{t(`request.status.${item.status}`)}</Badge>
                    <button
                      type="button"
                      onClick={() => cancel.mutate(item.id)}
                      aria-label={t('request.cancel')}
                      title={t('request.cancel')}
                      className="rounded-full p-2 text-ink-muted hover:bg-surface-subtle hover:text-status-error"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ShieldAlert } from 'lucide-react';
import { Card } from '@wellness/ui';

export function ForbiddenPage() {
  const { t } = useTranslation();
  return (
    <Card className="mx-auto max-w-lg text-center">
      <ShieldAlert className="mx-auto size-10 text-brand-blue" aria-hidden />
      <h1 className="mt-3 text-xl font-medium text-ink-strong">{t('errors.forbiddenTitle')}</h1>
      <p className="mt-2 text-ink-muted">{t('errors.forbiddenText')}</p>
    </Card>
  );
}

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <Card className="mx-auto max-w-lg text-center">
      <h1 className="text-xl font-medium text-ink-strong">{t('errors.notFoundTitle')}</h1>
      <Link to="/" className="mt-3 inline-block text-link underline underline-offset-4">
        {t('errors.backHome')}
      </Link>
    </Card>
  );
}

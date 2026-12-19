import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Building2, CheckCircle2, FlaskConical, LifeBuoy, ShieldCheck } from 'lucide-react';
import { Card } from '@wellness/ui';
import { PublicLayout } from '../layout/PublicLayout';
import { useSession } from '../session/SessionContext';
import { isMockSso, safeReturnTo, startSso } from '../auth/sso';

/**
 * Sign-in page. There is no username or password form: employees sign in with their corporate (Windows)
 * account through the company's identity provider, over SAML 2.0.
 */
export function LoginPage() {
  const { t } = useTranslation();
  const { auth } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const signedOut = params.get('signedOut') === '1';

  // While signing out, the page shows before the session is cleared.
  if (auth && !signedOut) return <Navigate to={returnTo} replace />;

  const start = () => startSso(returnTo, navigate);

  return (
    <PublicLayout action={<span />}>
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-16 lg:grid-cols-2">
        <div>
          <h1 className="text-3xl font-medium text-ink-strong">{t('auth.title')}</h1>
          <p className="mt-3 text-ink-muted">{t('auth.subtitle')}</p>
          <ul className="mt-6 space-y-3 text-sm text-ink">
            {(['noPassword', 'sameAccount', 'private'] as const).map((key) => (
              <li key={key} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-blue dark:text-brand-turquoise" aria-hidden />
                {t(`auth.points.${key}`)}
              </li>
            ))}
          </ul>
        </div>

        <Card className="p-8">
          {signedOut && !auth && (
            <p role="status" className="mb-5 rounded-lg bg-status-success/10 px-3 py-2 text-sm text-ink">
              {t('auth.signedOut')}
            </p>
          )}
          <span className="grid size-12 place-items-center rounded-full bg-brand-navy/10 dark:bg-white/10">
            <Building2 className="size-6 text-brand-navy dark:text-brand-turquoise" aria-hidden />
          </span>
          <h2 className="mt-4 text-xl font-medium text-ink-strong">{t('auth.cardTitle')}</h2>
          <p className="mt-2 text-sm text-ink-muted">{t('auth.cardText')}</p>
          <button
            type="button"
            onClick={start}
            disabled={auth !== null}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-action px-5 py-3 text-sm font-medium text-action-ink transition-colors hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50"
          >
            <ShieldCheck className="size-4" aria-hidden />
            {t('auth.ssoButton')}
          </button>
          <p className="mt-4 flex items-start gap-2 text-xs text-ink-muted">
            <LifeBuoy className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            {t('auth.help')}
          </p>
          {isMockSso && (
            <p className="mt-5 flex items-start gap-2 rounded-lg border border-dashed border-line bg-surface-subtle px-3 py-2 text-xs text-ink-muted">
              <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              {t('auth.demoNote')}
            </p>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
}

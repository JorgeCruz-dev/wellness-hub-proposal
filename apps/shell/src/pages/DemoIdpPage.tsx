import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { ArrowLeft, Code2, FlaskConical, Loader2, UserRound } from 'lucide-react';
import { api } from '@wellness/api-client';
import { AuthSession, DemoIdpAccount, ROLE_GROUPS } from '@wellness/contracts';
import { ErrorState, LoadingState, cx } from '@wellness/ui';
import { useSession } from '../session/SessionContext';
import { LanguageToggle } from '../layout/HeaderControls';
import { isMockSso, safeReturnTo } from '../auth/sso';

/**
 * Simulated corporate identity provider, mock mode only.
 * It stands in for the company's own sign-in page (where employees type their Windows credentials).
 * It is styled neutrally on purpose so it does not look like the app or like any real product.
 */
export function DemoIdpPage() {
  const { t } = useTranslation();
  const session = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnTo = safeReturnTo(params.get('returnTo'));
  const [selected, setSelected] = useState<string | null>(null);
  const [showAssertion, setShowAssertion] = useState(false);

  const accounts = useQuery({
    queryKey: ['demo-idp', 'accounts'],
    queryFn: () => api.get('/api/auth/demo-idp/accounts', z.array(DemoIdpAccount)),
    enabled: isMockSso,
  });

  const acs = useMutation({ meta: { success: 'snackbar.auth.signedIn' },
    mutationFn: (accountId: string) => api.post('/api/auth/saml/acs', AuthSession, { accountId }),
    onSuccess: (auth) => {
      session.signIn(auth);
      navigate(returnTo, { replace: true });
    },
  });

  if (!isMockSso) return <Navigate to="/login" replace />;
  if (session.auth) return <Navigate to={returnTo} replace />;

  const account = accounts.data?.find((candidate) => candidate.id === selected);

  return (
    <div className="flex min-h-screen flex-col items-center bg-neutral-100 px-4 py-10 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
      <div className="mb-4 flex w-full max-w-md items-center justify-between rounded-full bg-amber-100 px-4 py-2 text-xs text-amber-900">
        <span className="flex items-center gap-2">
          <FlaskConical className="size-3.5" aria-hidden />
          {t('idp.banner')}
        </span>
        <span className="rounded-full bg-neutral-700 p-0.5">
          <LanguageToggle />
        </span>
      </div>

      <main className="w-full max-w-md rounded-md bg-white p-8 shadow-md dark:bg-neutral-800">
        <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{t('idp.org')}</p>
        <h1 className="mt-2 text-2xl font-medium">{t('idp.title')}</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">{t('idp.text')}</p>

        {accounts.isPending && <LoadingState label={t('state.loading')} />}
        {accounts.isError && <ErrorState title={t('state.error')} retryLabel={t('state.retry')} onRetry={() => accounts.refetch()} />}

        {accounts.isSuccess && (
          <fieldset className="mt-6">
            <legend className="mb-2 text-sm font-medium">{t('idp.pick')}</legend>
            <div className="space-y-2">
              {accounts.data.map((candidate) => (
                <label
                  key={candidate.id}
                  className={cx(
                    'flex cursor-pointer items-center gap-3 rounded-md border p-3 transition-colors',
                    selected === candidate.id
                      ? 'border-neutral-900 bg-neutral-50 dark:border-white dark:bg-neutral-700'
                      : 'border-neutral-300 hover:bg-neutral-50 dark:border-neutral-600 dark:hover:bg-neutral-700',
                  )}
                >
                  <input
                    type="radio"
                    name="account"
                    value={candidate.id}
                    checked={selected === candidate.id}
                    onChange={() => setSelected(candidate.id)}
                    className="sr-only"
                  />
                  <span className="grid size-10 place-items-center rounded-full bg-neutral-200 dark:bg-neutral-600">
                    <UserRound className="size-5" aria-hidden />
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium">{candidate.attributes.displayName}</span>
                    <span className="block text-sm text-neutral-500 dark:text-neutral-400">{candidate.attributes.email}</span>
                  </span>
                  <span className="rounded bg-neutral-200 px-2 py-0.5 text-xs dark:bg-neutral-600">{t(`controls.roles.${candidate.role}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {account && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowAssertion((value) => !value)}
              aria-expanded={showAssertion}
              className="flex items-center gap-1.5 text-sm text-neutral-600 underline-offset-4 hover:underline dark:text-neutral-300"
            >
              <Code2 className="size-4" aria-hidden />
              {showAssertion ? t('idp.hideAssertion') : t('idp.showAssertion')}
            </button>
            {showAssertion && (
              <div className="mt-2 rounded-md bg-neutral-900 p-3 font-mono text-xs text-neutral-100">
                <p className="mb-2 text-neutral-400">{t('idp.assertionHint')}</p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <dt className="text-neutral-400">NameID</dt>
                  <dd className="break-all">{account.attributes.nameId}</dd>
                  <dt className="text-neutral-400">displayName</dt>
                  <dd>{account.attributes.displayName}</dd>
                  <dt className="text-neutral-400">department</dt>
                  <dd>{account.attributes.department}</dd>
                  <dt className="text-neutral-400">title</dt>
                  <dd>{account.attributes.jobTitle}</dd>
                  <dt className="text-neutral-400">groups</dt>
                  <dd>{account.attributes.groups.join(', ')}</dd>
                </dl>
                <p className="mt-2 text-teal-300">
                  {t('idp.mapping', { group: ROLE_GROUPS[account.role], role: t(`controls.roles.${account.role}`) })}
                </p>
              </div>
            )}
          </div>
        )}

        {acs.isError && (
          <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">
            {t('idp.failed')}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`)}
            className="flex items-center gap-1 text-sm text-neutral-600 hover:underline dark:text-neutral-300"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {t('idp.cancel')}
          </button>
          <button
            type="button"
            disabled={!selected || acs.isPending}
            onClick={() => selected && acs.mutate(selected)}
            className="flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900"
          >
            {acs.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {acs.isPending ? t('idp.signingIn') : t('idp.continue')}
          </button>
        </div>
      </main>
      <p className="mt-6 max-w-md text-center text-xs text-neutral-500">{t('idp.footer')}</p>
    </div>
  );
}

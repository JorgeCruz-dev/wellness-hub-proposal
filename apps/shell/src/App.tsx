import { Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ApiError, createQueryClient, type MutationNotifier } from '@wellness/api-client';
import { LoadingState, SnackbarHost, snackbar } from '@wellness/ui';
import { i18n } from './i18n';
import { SessionProvider } from './session/SessionContext';
import { RequirePermission } from './session/RequirePermission';
import { RequireAuth } from './session/RequireAuth';
import { AppLayout } from './layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { AdminContentPage } from './pages/AdminContentPage';
import { NotFoundPage } from './pages/ErrorPages';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DemoIdpPage } from './pages/DemoIdpPage';
import { sections } from './sections';

function SectionFallback() {
  const { t } = useTranslation();
  return <LoadingState label={t('state.loading')} />;
}

/** Every save shows a snackbar at the bottom of the page. */
const notify: MutationNotifier = {
  success: ({ success }) => snackbar.show({ message: i18n.t(success ?? 'snackbar.saved') }),
  error: ({ error: key }, error) => {
    const detail = error instanceof ApiError && error.status < 500 ? error.problem?.detail : undefined;
    snackbar.show({ tone: 'error', message: detail ?? i18n.t(key ?? 'snackbar.error') });
  },
};

export function App() {
  const [queryClient] = useState(() => createQueryClient(notify));
  const { t } = useTranslation();
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Public pages */}
            <Route path="welcome" element={<LandingPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="login/sso" element={<DemoIdpPage />} />

            {/* Signed-in app. Signed out, "/" shows the landing page and the rest asks to sign in. */}
            <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              {sections.map(({ key, path, Page }) => (
                <Route
                  key={key}
                  path={`${path}/*`}
                  element={
                    <Suspense fallback={<SectionFallback />}>
                      <Page />
                    </Suspense>
                  }
                />
              ))}
              <Route
                path="admin/content"
                element={
                  <RequirePermission permission="content:review">
                    <AdminContentPage />
                  </RequirePermission>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </SessionProvider>
      <SnackbarHost closeLabel={t('snackbar.close')} />
    </QueryClientProvider>
  );
}

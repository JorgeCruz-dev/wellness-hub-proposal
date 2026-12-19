import { Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { createQueryClient } from '@wellness/api-client';
import { LoadingState } from '@wellness/ui';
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

export function App() {
  const [queryClient] = useState(createQueryClient);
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
    </QueryClientProvider>
  );
}

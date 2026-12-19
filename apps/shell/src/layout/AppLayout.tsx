import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { Heart, Home, Moon, RotateCcw, ShieldCheck, Sun } from 'lucide-react';
import { Locale, Role } from '@wellness/contracts';
import { resetDemoData } from '@wellness/mocks/store';
import { cx } from '@wellness/ui';
import { useSession } from '../session/SessionContext';
import { useProfile } from '../session/useProfile';
import { sections } from '../sections';

const navClass = ({ isActive }: { isActive: boolean }) =>
  cx(
    'flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm transition-colors',
    isActive ? 'bg-white/15 font-medium text-white' : 'text-white/80 hover:bg-white/10 hover:text-white',
  );

export function AppLayout() {
  const { t } = useTranslation();
  const session = useSession();
  const profile = useProfile();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);

  const reset = () => {
    resetDemoData();
    void queryClient.resetQueries();
    setNotice(t('controls.resetDone'));
    window.setTimeout(() => setNotice(null), 2500);
  };

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:p-2">
        {t('app.skipToContent')}
      </a>

      <header className="bg-brand-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <NavLink to="/" className="flex items-center gap-2 text-lg font-medium">
            <span className="grid size-8 place-items-center rounded-lg bg-brand-turquoise/20">
              <Heart className="size-5 text-brand-turquoise" aria-hidden />
            </span>
            {t('app.name')}
            <span className="rounded-full border border-brand-turquoise/60 px-2 py-0.5 text-xs font-normal text-brand-turquoise">
              {t('app.proposal')}
            </span>
          </NavLink>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              <span className="text-white/70">{t('controls.role')}</span>
              <select
                value={session.role}
                onChange={(event) => session.setRole(Role.parse(event.target.value))}
                className="rounded-full border border-white/30 bg-brand-navy px-3 py-1.5 text-white"
              >
                {Role.options.map((role) => (
                  <option key={role} value={role}>
                    {t(`controls.roles.${role}`)}
                  </option>
                ))}
              </select>
            </label>

            <div role="group" aria-label={t('controls.language')} className="flex rounded-full border border-white/30 p-0.5">
              {Locale.options.map((locale) => (
                <button
                  key={locale}
                  type="button"
                  aria-pressed={session.locale === locale}
                  onClick={() => session.setLocale(locale)}
                  className={cx(
                    'rounded-full px-3 py-1 text-xs font-medium uppercase',
                    session.locale === locale ? 'bg-white text-brand-navy' : 'text-white/80 hover:text-white',
                  )}
                >
                  {locale}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={session.toggleTheme}
              aria-label={t('controls.theme')}
              title={t('controls.theme')}
              className="grid size-9 place-items-center rounded-full border border-white/30 hover:bg-white/10"
            >
              {session.theme === 'dark' ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
            </button>

            {profile.data && (
              <span className="flex items-center gap-2" title={`${profile.data.displayName}, ${profile.data.jobTitle}`}>
                <span className="grid size-9 place-items-center rounded-full bg-brand-turquoise font-medium text-brand-ink">
                  {profile.data.avatarInitials}
                </span>
              </span>
            )}
          </div>
        </div>

        <nav aria-label={t('nav.menu')} className="mx-auto max-w-7xl overflow-x-auto px-6 pb-3">
          <ul className="flex gap-1">
            <li>
              <NavLink to="/" end className={navClass}>
                <Home className="size-4" aria-hidden />
                {t('nav.home')}
              </NavLink>
            </li>
            {sections.map(({ key, path, icon: Icon, namespace }) => (
              <li key={key}>
                <NavLink to={`/${path}`} className={navClass}>
                  <Icon className="size-4" aria-hidden />
                  {t('title', { ns: namespace })}
                </NavLink>
              </li>
            ))}
            {session.can('content:review') && (
              <li>
                <NavLink to="/admin/content" className={navClass}>
                  <ShieldCheck className="size-4" aria-hidden />
                  {t('nav.admin')}
                </NavLink>
              </li>
            )}
          </ul>
        </nav>
      </header>

      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface-subtle">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4 text-xs text-ink-muted">
          <p>{t('app.disclaimer')}</p>
          <div className="flex items-center gap-3">
            {notice && <span role="status">{notice}</span>}
            <button type="button" onClick={reset} className="flex items-center gap-1.5 rounded-full px-2 py-1 hover:bg-surface hover:text-ink">
              <RotateCcw className="size-3.5" aria-hidden />
              {t('controls.reset')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

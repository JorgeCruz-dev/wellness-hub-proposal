import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Heart } from 'lucide-react';
import { useSession } from '../session/SessionContext';
import { LanguageToggle, ThemeToggle } from './HeaderControls';

/** Header and footer for pages visible before sign-in: landing and sign-in. */
export function PublicLayout({ children, action }: { children: ReactNode; action?: ReactNode }) {
  const { t } = useTranslation();
  const { auth } = useSession();
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:p-2">
        {t('app.skipToContent')}
      </a>
      <header className="bg-brand-navy text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-medium">
            <span className="grid size-8 place-items-center rounded-lg bg-brand-turquoise/20">
              <Heart className="size-5 text-brand-turquoise" aria-hidden />
            </span>
            {t('app.name')}
            <span className="rounded-full border border-brand-turquoise/60 px-2 py-0.5 text-xs font-normal text-brand-turquoise">
              {t('app.proposal')}
            </span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <LanguageToggle />
            <ThemeToggle />
            {action ??
              (auth ? (
                <Link to="/" className="rounded-full bg-white px-4 py-2 font-medium text-brand-navy hover:bg-white/90">
                  {t('landing.openApp')}
                </Link>
              ) : null)}
          </div>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-line bg-surface-subtle">
        <div className="mx-auto max-w-7xl px-6 py-4 text-xs text-ink-muted">{t('app.disclaimer')}</div>
      </footer>
    </div>
  );
}

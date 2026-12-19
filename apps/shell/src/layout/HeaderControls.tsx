import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ChevronDown, LogOut, Moon, Sun } from 'lucide-react';
import { Locale } from '@wellness/contracts';
import { cx } from '@wellness/ui';
import { useSession } from '../session/SessionContext';
import { useProfile } from '../session/useProfile';

export function LanguageToggle() {
  const { t } = useTranslation();
  const session = useSession();
  return (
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
  );
}

export function ThemeToggle() {
  const { t } = useTranslation();
  const session = useSession();
  return (
    <button
      type="button"
      onClick={session.toggleTheme}
      aria-label={t('controls.theme')}
      title={t('controls.theme')}
      className="grid size-9 place-items-center rounded-full border border-white/30 hover:bg-white/10"
    >
      {session.theme === 'dark' ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
    </button>
  );
}

/** Avatar with the signed-in user's name, role and sign-out. */
export function UserMenu() {
  const { t } = useTranslation();
  const session = useSession();
  const profile = useProfile();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const user = profile.data ?? session.auth?.profile;
  if (!user) return null;

  const signOut = async () => {
    setBusy(true);
    // Leave the protected page first, so its sign-in guard does not redirect on the way out.
    navigate('/login?signedOut=1', { replace: true });
    await session.signOut();
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full py-0.5 pl-0.5 pr-2 hover:bg-white/10"
      >
        <span className="grid size-9 place-items-center rounded-full bg-brand-turquoise font-medium text-brand-ink">{user.avatarInitials}</span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block font-medium">{user.displayName}</span>
          <span className="block text-xs text-white/70">{t(`controls.roles.${user.role}`)}</span>
        </span>
        <ChevronDown className="size-4 text-white/70" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-72 rounded-card border border-line bg-surface p-4 text-ink shadow-lg">
          <p className="font-medium text-ink-strong">{user.displayName}</p>
          <p className="text-sm text-ink-muted">{user.jobTitle}</p>
          <p className="text-sm text-ink-muted">{user.department}</p>
          <p className="mt-3 rounded-lg bg-surface-subtle px-3 py-2 text-xs text-ink-muted">
            {t('auth.signedInWith', { role: t(`controls.roles.${user.role}`) })}
          </p>
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={signOut}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium hover:bg-surface-subtle disabled:opacity-50"
          >
            <LogOut className="size-4" aria-hidden />
            {busy ? t('auth.signingOut') : t('auth.signOut')}
          </button>
        </div>
      )}
    </div>
  );
}

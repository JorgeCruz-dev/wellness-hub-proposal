import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { configureApiClient } from '@wellness/api-client';
import { Locale, Role, can, type Permission } from '@wellness/contracts';
import { PermissionProvider } from '@wellness/ui';
import { saveLocale } from '../i18n';

const ROLE_KEY = 'wellness:session';
const THEME_KEY = 'wellness:theme';

type Theme = 'light' | 'dark';

type Session = {
  role: Role;
  setRole: (role: Role) => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  toggleTheme: () => void;
  can: (permission: Permission) => boolean;
};

const SessionContext = createContext<Session | null>(null);

const initialRole = (): Role => {
  const parsed = Role.safeParse(sessionStorage.getItem(ROLE_KEY));
  return parsed.success ? parsed.data : 'user';
};

const initialTheme = (): Theme => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

/**
 * Demo session: which fictional account is "signed in", the UI language and the theme.
 * A real sign-in replaces the role part only; screens keep using `can(...)`.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [role, setRoleState] = useState<Role>(initialRole);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const locale = Locale.catch('en').parse(i18n.language);

  // The API client reads the current role and language on every request.
  configureApiClient({ role: () => role, locale: () => Locale.catch('en').parse(i18n.language) });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const setRole = useCallback(
    (next: Role) => {
      sessionStorage.setItem(ROLE_KEY, next);
      configureApiClient({ role: () => next });
      setRoleState(next);
      void queryClient.resetQueries();
    },
    [queryClient],
  );

  const setLocale = useCallback(
    (next: Locale) => {
      saveLocale(next);
      void i18n.changeLanguage(next).then(() => queryClient.resetQueries());
    },
    [i18n, queryClient],
  );

  const value = useMemo<Session>(
    () => ({
      role,
      setRole,
      locale,
      setLocale,
      theme,
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      can: (permission) => can(role, permission),
    }),
    [role, setRole, locale, setLocale, theme],
  );

  return (
    <SessionContext.Provider value={value}>
      <PermissionProvider can={value.can}>{children}</PermissionProvider>
    </SessionContext.Provider>
  );
}

export const useSession = () => {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession must be used inside SessionProvider');
  return session;
};

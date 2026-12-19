import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { api, configureApiClient } from '@wellness/api-client';
import { AuthSession, Locale, type Permission, type Role, can } from '@wellness/contracts';
import { PermissionProvider } from '@wellness/ui';
import { saveLocale } from '../i18n';
import { isMockSso, ssoLogoutUrl } from '../auth/sso';

const SESSION_KEY = 'wellness:session';
const THEME_KEY = 'wellness:theme';

type Theme = 'light' | 'dark';

type Session = {
  /** The signed-in user, or null when signed out. */
  auth: AuthSession | null;
  /** Role used for permission checks. Signed-out visitors only see public pages. */
  role: Role;
  signIn: (session: AuthSession) => void;
  signOut: () => Promise<void>;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  toggleTheme: () => void;
  can: (permission: Permission) => boolean;
};

const SessionContext = createContext<Session | null>(null);

/** The demo keeps the session per browser tab (sessionStorage), like a session cookie that ends with the tab. */
const readSession = (): AuthSession | null => {
  try {
    const parsed = AuthSession.safeParse(JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null'));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};

const initialTheme = (): Theme => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

/**
 * Sign-in state, UI language and theme.
 * Screens only use `can(...)` and `auth`, so moving from the mocked sign-in to the real SAML flow changes nothing in them.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [auth, setAuth] = useState<AuthSession | null>(readSession);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const locale = Locale.catch('en').parse(i18n.language);
  const role: Role = auth?.profile.role ?? 'user';

  // The API client reads the current role and language on every request.
  // With the real BFF the session cookie identifies the user; X-Demo-Role is only read by the mocks.
  configureApiClient({
    role: () => auth?.profile.role ?? null,
    locale: () => Locale.catch('en').parse(i18n.language),
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const signIn = useCallback(
    (next: AuthSession) => {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      configureApiClient({ role: () => next.profile.role });
      queryClient.clear();
      setAuth(next);
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    await api.post('/api/auth/logout', null, {}).catch(() => undefined);
    sessionStorage.removeItem(SESSION_KEY);
    configureApiClient({ role: () => null });
    queryClient.clear();
    setAuth(null);
    if (!isMockSso) window.location.assign(ssoLogoutUrl());
  }, [queryClient]);

  const setLocale = useCallback(
    (next: Locale) => {
      saveLocale(next);
      void i18n.changeLanguage(next).then(() => queryClient.resetQueries());
    },
    [i18n, queryClient],
  );

  const value = useMemo<Session>(
    () => ({
      auth,
      role,
      signIn,
      signOut,
      locale,
      setLocale,
      theme,
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      can: (permission) => auth !== null && can(role, permission),
    }),
    [auth, role, signIn, signOut, locale, setLocale, theme],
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

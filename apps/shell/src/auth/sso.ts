/**
 * Corporate single sign-on adapter.
 *
 * Mock mode (default): "Sign in" opens the demo identity provider page inside the app (/login/sso),
 * which posts the chosen fictional account to the mocked assertion consumer service.
 *
 * Real mode (VITE_USE_MOCKS=false): the browser goes to the Spring Boot BFF, which runs the SAML 2.0 flow
 * with the company's identity provider (Windows / Active Directory credentials), sets an HTTP-only session
 * cookie and redirects back. The app then reads the user from GET /api/me. No passwords ever reach the app.
 */
const useMocks = import.meta.env.VITE_USE_MOCKS !== 'false';
const baseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
/** Spring Security SAML2 registration id configured in the BFF. */
const REGISTRATION_ID = (import.meta.env.VITE_SAML_REGISTRATION_ID as string | undefined) ?? 'corporate';

/** Only same-app paths are accepted as a return address, never another site. */
export const safeReturnTo = (value: string | null | undefined) =>
  value && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/login') ? value : '/';

export const isMockSso = useMocks;

/**
 * Starts "Sign in with your corporate account".
 * Mock mode stays inside the app (an in-app route); real mode leaves for the BFF and the identity provider.
 */
export const startSso = (returnTo: string, navigate: (to: string) => void) => {
  const target = encodeURIComponent(safeReturnTo(returnTo));
  if (useMocks) navigate(`/login/sso?returnTo=${target}`);
  else window.location.assign(`${baseUrl}/saml2/authenticate/${REGISTRATION_ID}?RelayState=${target}`);
};

/** Real mode: Spring Security's logout, which also triggers SAML single logout at the identity provider. */
export const ssoLogoutUrl = () => `${baseUrl}/logout`;

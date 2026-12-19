import { http, HttpResponse } from 'msw';
import { DemoAcsRequest, type AuthSession, type DemoIdpAccount, type Profile } from '@wellness/contracts';
import profiles from '../seed/profiles.json';
import { latency, localeOf, problem, roleOf } from '../http';

type SeedAccount = Profile & { email: string; groups: string[] };
const accounts = profiles as SeedAccount[];

const toProfile = ({ email: _email, groups: _groups, ...profile }: SeedAccount, request: Request): Profile => ({
  ...profile,
  locale: localeOf(request),
});

export const sessionHandlers = [
  /**
   * Demo identity provider: the accounts it offers and the SAML attributes it would assert.
   * There is no equivalent on the real BFF; the company's identity provider owns this step.
   */
  http.get('/api/auth/demo-idp/accounts', async () => {
    await latency();
    const list: DemoIdpAccount[] = accounts.map((account) => ({
      id: account.id,
      role: account.role,
      attributes: {
        nameId: account.email,
        email: account.email,
        displayName: account.displayName,
        department: account.department,
        jobTitle: account.jobTitle,
        groups: account.groups,
      },
    }));
    return HttpResponse.json(list);
  }),

  /**
   * Stands in for the BFF's assertion consumer service (Spring Security: POST /login/saml2/sso/{registrationId}).
   * The real one receives a signed SAMLResponse; the mock receives the chosen demo account.
   */
  http.post('/api/auth/saml/acs', async ({ request }) => {
    await latency();
    const body = DemoAcsRequest.safeParse(await request.json().catch(() => null));
    if (!body.success) return problem(400, 'Bad Request', 'accountId is required');
    const account = accounts.find((candidate) => candidate.id === body.data.accountId);
    if (!account) return problem(401, 'Unauthorized', 'Unknown account');
    const session: AuthSession = { profile: toProfile(account, request), provider: 'saml', signedInAt: new Date().toISOString() };
    return HttpResponse.json(session);
  }),

  /** Stands in for the BFF's logout, which also ends the identity provider session (SAML single logout). */
  http.post('/api/auth/logout', async () => {
    await latency();
    return new HttpResponse(null, { status: 204 });
  }),

  /** The signed-in user. Without a session the BFF answers 401 and the app shows the sign-in page. */
  http.get('/api/me', async ({ request }) => {
    await latency();
    if (!request.headers.get('X-Demo-Role')) return problem(401, 'Unauthorized', 'Sign in required');
    const role = roleOf(request);
    const account = accounts.find((profile) => profile.role === role) ?? accounts[0]!;
    return HttpResponse.json(toProfile(account, request));
  }),
];

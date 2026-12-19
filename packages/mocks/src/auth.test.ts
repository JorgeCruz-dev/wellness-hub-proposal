import { setupServer } from 'msw/node';
import { AuthSession, DemoIdpAccount, ROLE_GROUPS } from '@wellness/contracts';
import { z } from 'zod';
import { handlers } from './handlers';

const server = setupServer(...handlers);
const BASE = location.origin;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());

const post = (path: string, body?: unknown) =>
  fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });

describe('mocked corporate sign-in (SAML)', () => {
  it('offers demo accounts whose directory groups match their role', async () => {
    const accounts = z.array(DemoIdpAccount).parse(await (await fetch(BASE + '/api/auth/demo-idp/accounts')).json());
    expect(accounts).toHaveLength(2);
    for (const account of accounts) expect(account.attributes.groups).toContain(ROLE_GROUPS[account.role]);
  });

  it('opens a session for a known account and rejects unknown ones', async () => {
    const ok = await post('/api/auth/saml/acs', { accountId: 'demo-admin' });
    expect(ok.status).toBe(200);
    expect(AuthSession.parse(await ok.json()).profile.role).toBe('admin');
    expect((await post('/api/auth/saml/acs', { accountId: 'nobody' })).status).toBe(401);
    expect((await post('/api/auth/saml/acs', {})).status).toBe(400);
  });

  it('answers 401 on /api/me without a session, and 204 on logout', async () => {
    expect((await fetch(BASE + '/api/me')).status).toBe(401);
    expect((await post('/api/auth/logout')).status).toBe(204);
  });
});

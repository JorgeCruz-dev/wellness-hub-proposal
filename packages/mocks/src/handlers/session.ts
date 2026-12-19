import { http, HttpResponse } from 'msw';
import type { Profile } from '@wellness/contracts';
import profiles from '../seed/profiles.json';
import { latency, localeOf, roleOf } from '../http';

const accounts = profiles as Profile[];

export const sessionHandlers = [
  // The demo has no sign-in: the role switcher picks which fictional account is "signed in".
  http.get('/api/me', async ({ request }) => {
    await latency();
    const role = roleOf(request);
    const account = accounts.find((profile) => profile.role === role) ?? accounts[0]!;
    return HttpResponse.json({ ...account, locale: localeOf(request) });
  }),
];

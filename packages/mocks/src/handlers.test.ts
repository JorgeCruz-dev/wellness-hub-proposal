import { setupServer } from 'msw/node';
import { handlers } from './handlers';
import { resetDemoData } from './store';

const server = setupServer(...handlers);
// Handlers use relative paths, which resolve against the page origin.
const BASE = location.origin;

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());
beforeEach(() => {
  resetDemoData();
  sessionStorage.clear();
});

const call = (path: string, init: RequestInit & { role?: 'user' | 'admin'; lang?: 'en' | 'es' } = {}) =>
  fetch(BASE + path, {
    ...init,
    headers: {
      'X-Demo-Role': init.role ?? 'user',
      'Accept-Language': init.lang ?? 'en',
      'Content-Type': 'application/json',
    },
  });

describe('mock API', () => {
  it('returns only published content to users, in the requested language', async () => {
    const response = await call('/api/content?section=mental-health', { lang: 'es' });
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.items).toHaveLength(3);
    expect(body.items[0].title).toBe('Cómo reconocer las señales del agotamiento');
  });

  it('blocks users from admin endpoints', async () => {
    const response = await call('/api/admin/content');
    expect(response.status).toBe(403);
  });

  it('lets admins create, publish and delete content', async () => {
    const created = await call('/api/admin/content', {
      role: 'admin',
      method: 'POST',
      body: JSON.stringify({
        section: 'finance',
        type: 'lesson',
        title: { en: 'Budget basics', es: 'Presupuesto básico' },
        summary: { en: 'Start here', es: 'Empieza aquí' },
      }),
    });
    expect(created.status).toBe(201);
    const item = await created.json();
    expect(item.status).toBe('draft');

    const published = await call(`/api/admin/content/${item.id}/status`, {
      role: 'admin',
      method: 'PUT',
      body: JSON.stringify({ status: 'published' }),
    });
    expect((await published.json()).status).toBe('published');

    const visible = await (await call('/api/content?section=finance')).json();
    expect(visible.items.map((i: { id: string }) => i.id)).toContain(item.id);

    expect((await call(`/api/admin/content/${item.id}`, { role: 'admin', method: 'DELETE' })).status).toBe(204);
    expect((await call(`/api/admin/content/${item.id}`, { role: 'admin' })).status).toBe(404);
  });

  it('rejects invalid input with 400', async () => {
    const response = await call('/api/admin/content', { role: 'admin', method: 'POST', body: JSON.stringify({ section: 'x' }) });
    expect(response.status).toBe(400);
  });

  it('returns the demo profile for the chosen role', async () => {
    const admin = await (await call('/api/me', { role: 'admin' })).json();
    expect(admin.role).toBe('admin');
  });
});

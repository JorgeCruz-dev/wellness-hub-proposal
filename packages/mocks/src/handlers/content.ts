import { http, HttpResponse } from 'msw';
import { ContentItemInput, ContentStatusChange, SectionKey, type ContentItem } from '@wellness/contracts';
import seed from '../seed/content.json';
import { collection, now } from '../store';
import { crudHandlers } from '../crud';
import { forbidUnless, latency, localeOf, paginate, problem, t } from '../http';

export const contentStore = collection<ContentItem>('content', () => seed as ContentItem[]);

const ADMIN_AUTHOR = 'Luis Ramírez';

export const contentHandlers = [
  // Users: published content only, in the requested language.
  http.get('/api/content', async ({ request }) => {
    await latency();
    const url = new URL(request.url);
    const locale = localeOf(request);
    const section = SectionKey.safeParse(url.searchParams.get('section'));
    const items = contentStore
      .all()
      .filter((item) => item.status === 'published' && (!section.success || item.section === section.data))
      .map((item) => ({
        id: item.id,
        section: item.section,
        type: item.type,
        title: t(item.title, locale),
        summary: t(item.summary, locale),
      }));
    return HttpResponse.json(paginate(items, url));
  }),

  // Admins: move content through draft → in review → published.
  http.put('/api/admin/content/:id/status', async ({ request, params }) => {
    await latency();
    const denied = forbidUnless(request, 'content:publish');
    if (denied) return denied;
    const existing = contentStore.find(String(params.id));
    if (!existing) return problem(404, 'Not found');
    const parsed = ContentStatusChange.safeParse(await request.json());
    if (!parsed.success) return problem(400, 'Invalid request', parsed.error.message);
    return HttpResponse.json(
      contentStore.replace(existing.id, { ...existing, status: parsed.data.status, updatedAt: now() }),
    );
  }),

  // Admins: full CRUD over every item, both languages, any status.
  ...crudHandlers({
    path: '/api/admin/content',
    store: contentStore,
    input: ContentItemInput,
    permission: { read: 'content:review', write: 'content:review' },
    filter: (item, url) => {
      const status = url.searchParams.get('status');
      const section = url.searchParams.get('section');
      return (!status || item.status === status) && (!section || item.section === section);
    },
    create: (input, base) => ({ ...input, ...base, status: 'draft' as const, author: ADMIN_AUTHOR }),
    update: (existing, input) => ({ ...existing, ...input, updatedAt: now() }),
  }),
];



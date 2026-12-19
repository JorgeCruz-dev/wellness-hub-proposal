import { http, HttpResponse } from 'msw';
import type { z } from 'zod';
import type { Permission } from '@wellness/contracts';
import { type Collection, type Entity, newId, now } from './store';
import { forbidUnless, latency, paginate, problem } from './http';

type CrudOptions<T extends Entity, I extends z.ZodTypeAny> = {
  /** e.g. `/api/exercise/workouts` */
  path: string;
  store: Collection<T>;
  input: I;
  /** Builds the stored entity from validated input. */
  create: (input: z.infer<I>, base: { id: string; createdAt: string }) => T;
  update: (existing: T, input: z.infer<I>) => T;
  filter?: (item: T, url: URL) => boolean;
  permission?: { read?: Permission; write?: Permission };
};

/**
 * The five standard REST handlers every section follows:
 * GET list (paged), GET one, POST (201), PUT (200), DELETE (204), with 400/403/404 problems.
 */
export function crudHandlers<T extends Entity, I extends z.ZodTypeAny>(options: CrudOptions<T, I>) {
  const { path, store, input, permission = {} } = options;
  const guard = (request: Request, perm?: Permission) => (perm ? forbidUnless(request, perm) : null);

  return [
    http.get(path, async ({ request }) => {
      await latency();
      const denied = guard(request, permission.read);
      if (denied) return denied;
      const url = new URL(request.url);
      const items = store.all().filter((item) => options.filter?.(item, url) ?? true);
      return HttpResponse.json(paginate(items, url));
    }),
    http.get(`${path}/:id`, async ({ request, params }) => {
      await latency();
      const denied = guard(request, permission.read);
      if (denied) return denied;
      const item = store.find(String(params.id));
      return item ? HttpResponse.json(item) : problem(404, 'Not found');
    }),
    http.post(path, async ({ request }) => {
      await latency();
      const denied = guard(request, permission.write);
      if (denied) return denied;
      const parsed = input.safeParse(await request.json());
      if (!parsed.success) return problem(400, 'Invalid request', parsed.error.message);
      const created = store.insert(options.create(parsed.data, { id: newId(), createdAt: now() }));
      return HttpResponse.json(created, { status: 201 });
    }),
    http.put(`${path}/:id`, async ({ request, params }) => {
      await latency();
      const denied = guard(request, permission.write);
      if (denied) return denied;
      const existing = store.find(String(params.id));
      if (!existing) return problem(404, 'Not found');
      const parsed = input.safeParse(await request.json());
      if (!parsed.success) return problem(400, 'Invalid request', parsed.error.message);
      return HttpResponse.json(store.replace(existing.id, options.update(existing, parsed.data)));
    }),
    http.delete(`${path}/:id`, async ({ request, params }) => {
      await latency();
      const denied = guard(request, permission.write);
      if (denied) return denied;
      return store.remove(String(params.id)) ? new HttpResponse(null, { status: 204 }) : problem(404, 'Not found');
    }),
  ];
}

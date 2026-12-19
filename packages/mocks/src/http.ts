import { HttpResponse, delay } from 'msw';
import { DEFAULT_LOCALE, Locale, Role, type LocalizedText, type Permission, can } from '@wellness/contracts';

/** Realistic latency so loading states show up in the demo. */
export const latency = () => delay(200 + Math.floor(Math.random() * 400));

export const localeOf = (request: Request): Locale => {
  const parsed = Locale.safeParse(request.headers.get('Accept-Language')?.slice(0, 2));
  return parsed.success ? parsed.data : DEFAULT_LOCALE;
};

export const roleOf = (request: Request): Role => {
  const parsed = Role.safeParse(request.headers.get('X-Demo-Role'));
  return parsed.success ? parsed.data : 'user';
};

export const t = (text: LocalizedText, locale: Locale) => text[locale];

export const problem = (status: number, title: string, detail?: string) =>
  HttpResponse.json({ status, title, detail }, { status });

/** Returns a 403 response when the caller lacks the permission, otherwise null. */
export const forbidUnless = (request: Request, permission: Permission) =>
  can(roleOf(request), permission) ? null : problem(403, 'Forbidden', `Requires ${permission}`);

export const paging = (url: URL) => ({
  page: Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1),
  size: Math.min(100, Math.max(1, Number(url.searchParams.get('size') ?? 20) || 20)),
});

export const paginate = <T>(items: T[], url: URL) => {
  const { page, size } = paging(url);
  return { items: items.slice((page - 1) * size, page * size), page, size, total: items.length };
};

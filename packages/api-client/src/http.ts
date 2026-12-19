import type { z } from 'zod';
import { ApiProblem, type Locale, type Role } from '@wellness/contracts';

/**
 * Typed fetch client shared by every section.
 *
 * In the proposal, requests to `/api/...` are answered by the mock service worker.
 * To use a real backend, set VITE_API_BASE_URL and VITE_USE_MOCKS=false: screens and hooks do not change.
 */
export type ClientContext = {
  /** Current UI language, sent as Accept-Language so the API returns text in that language. */
  locale: () => Locale;
  /** Demo session role, read only by the mocks. Null when signed out. The real BFF uses its session cookie. */
  role: () => Role | null;
  token: () => string | null;
};

let context: ClientContext = {
  locale: () => 'en',
  role: () => 'user',
  token: () => null,
};

export const configureApiClient = (next: Partial<ClientContext>) => {
  context = { ...context, ...next };
};

const baseUrl = (import.meta.env?.VITE_API_BASE_URL as string | undefined) ?? '';

export class ApiError extends Error {
  readonly status: number;
  readonly problem: ApiProblem | null;
  constructor(status: number, problem: ApiProblem | null) {
    super(problem?.detail ?? problem?.title ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<S extends z.ZodTypeAny>(
  method: Method,
  path: string,
  schema: S | null,
  body?: unknown,
): Promise<z.infer<S>> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Accept-Language': context.locale(),
  };
  const role = context.role();
  if (role) headers['X-Demo-Role'] = role;
  const token = context.token();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    // Sends the BFF session cookie set after SAML sign-in.
    credentials: 'include',
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = ApiProblem.safeParse(json);
    throw new ApiError(response.status, parsed.success ? parsed.data : null);
  }
  if (response.status === 204 || schema === null) return undefined as z.infer<S>;

  const json: unknown = await response.json();
  // Fails loudly in development when a mock (or the real API) drifts from the contract.
  return schema.parse(json) as z.infer<S>;
}

export const api = {
  get: <S extends z.ZodTypeAny>(path: string, schema: S) => request('GET', path, schema),
  post: <S extends z.ZodTypeAny>(path: string, schema: S | null, body: unknown) => request('POST', path, schema, body),
  put: <S extends z.ZodTypeAny>(path: string, schema: S, body: unknown) => request('PUT', path, schema, body),
  delete: (path: string) => request('DELETE', path, null),
};

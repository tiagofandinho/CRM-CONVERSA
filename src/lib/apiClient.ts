import type { PostgrestError } from '@supabase/supabase-js';

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { message: string; code?: string } };

export function ok<T>(data: T): ApiResult<T> {
  return { ok: true, data };
}

export function fail(error: PostgrestError | Error | string): ApiResult<never> {
  if (typeof error === 'string') return { ok: false, error: { message: error } };
  if ('code' in error) return { ok: false, error: { message: error.message, code: error.code } };
  return { ok: false, error: { message: error.message } };
}

export async function trySupabase<T>(
  fn: () => Promise<{ data: T | null; error: PostgrestError | null }>
): Promise<ApiResult<T>> {
  const { data, error } = await fn();
  if (error) return fail(error);
  return ok(data as T);
}

import 'server-only';
import { getSupabaseAdmin, supabaseConfigured } from '@/lib/supabase/admin';

/**
 * Fixed-window limiter stored in Postgres (public.hit_rate_limit), so it holds across
 * every Vercel function instance. Returns true when the request may go ahead.
 *
 * failClosed: if the limiter itself errors (e.g. migration not run), refuse instead of allowing.
 * Use it for sign-in; public forms fail open so a DB hiccup never blocks a donation.
 */
export async function allow(key: string, limit: number, windowSeconds: number, { failClosed = false } = {}) {
  if (!supabaseConfigured()) return !failClosed;
  try {
    const { data, error } = await getSupabaseAdmin().rpc('hit_rate_limit', {
      p_key: key.slice(0, 200),
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) throw error;
    return data === true;
  } catch (error) {
    console.error('[rate-limit]', error);
    return !failClosed;
  }
}

export async function resetLimit(key: string) {
  try {
    await getSupabaseAdmin().from('rate_limits').delete().eq('key', key.slice(0, 200));
  } catch (error) {
    console.error('[rate-limit reset]', error);
  }
}

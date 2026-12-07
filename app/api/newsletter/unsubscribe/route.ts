import { clientIp, fail, ok, tooMany } from '@/lib/http';
import { allow } from '@/lib/rate-limit';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

/**
 * POST only. GET would let email link-scanners unsubscribe people by accident.
 * Accepts the token from the query string (RFC 8058 one-click, used by Gmail/Yahoo; these
 * requests come from mail servers, so there is no Origin check) or from a JSON body
 * (the /newsletter/unsubscribe confirmation page). The random per-subscriber token is the key.
 */
export async function POST(request: Request) {
  if (!(await allow(`unsubscribe:${clientIp(request)}`, 30, 10 * 60))) return tooMany();
  let token = new URL(request.url).searchParams.get('token');
  if (!token && request.headers.get('content-type')?.includes('application/json')) {
    try {
      const body = await request.json();
      if (typeof body?.token === 'string') token = body.token;
    } catch { /* fall through */ }
  }
  if (!token || !/^[0-9a-f-]{36}$/i.test(token)) return fail('This unsubscribe link is not valid.');

  try {
    const { error } = await getSupabaseAdmin()
      .from('newsletter_subscribers')
      .update({ is_active: false, unsubscribed_at: new Date().toISOString() })
      .eq('unsubscribe_token', token)
      .eq('is_active', true);
    if (error) throw error;
    return ok({ message: 'You have been unsubscribed.' });
  } catch (error) {
    console.error('[unsubscribe]', error);
    return fail('We could not process that just now. Please try again.', 500);
  }
}

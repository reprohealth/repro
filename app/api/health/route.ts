import { NextResponse } from 'next/server';
import { getSupabaseAdmin, supabaseConfigured } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

/**
 * Called once a day by Vercel Cron (see vercel.json). A real query counts as activity,
 * which stops the free Supabase project from being paused after 7 idle days.
 * Vercel sends "Authorization: Bearer $CRON_SECRET" automatically when CRON_SECRET is set.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: true });
  }
  if (!supabaseConfigured()) return NextResponse.json({ ok: false, db: 'not configured' }, { status: 503 });
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('people').select('id', { head: true, count: 'exact' });
  // Clear expired rate-limit rows (holds IPs). Ignored if the security migration has not been run yet.
  await supabase.rpc('prune_rate_limits').then(() => undefined, () => undefined);
  return NextResponse.json({ ok: !error, db: error ? 'error' : 'ok' }, { status: error ? 500 : 200 });
}

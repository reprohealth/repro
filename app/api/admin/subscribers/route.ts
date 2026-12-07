import { adminRoute, pageParams } from '@/lib/admin-api';
import { ok } from '@/lib/http';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const csvCell = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export const GET = adminRoute('subscribers', async (request) => {
  const url = new URL(request.url);
  const filter = url.searchParams.get('filter');
  const supabase = getSupabaseAdmin();

  if (url.searchParams.get('format') === 'csv') {
    let query = supabase.from('newsletter_subscribers').select('email,name,is_active,source,subscribed_at,unsubscribed_at').order('subscribed_at');
    if (filter === 'active') query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) throw error;
    const rows = [['email', 'name', 'active', 'source', 'subscribed_at', 'unsubscribed_at'], ...data.map((s) => [s.email, s.name, s.is_active, s.source, s.subscribed_at, s.unsubscribed_at])];
    return new Response(rows.map((r) => r.map(csvCell).join(',')).join('\n'), {
      headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="subscribers.csv"' },
    });
  }

  const { limit, page, from, to } = pageParams(url);
  let query = supabase
    .from('newsletter_subscribers')
    .select('id,email,name,is_active,source,subscribed_at,unsubscribed_at', { count: 'exact' })
    .order('subscribed_at', { ascending: false })
    .range(from, to);
  if (filter === 'active') query = query.eq('is_active', true);
  if (filter === 'inactive') query = query.eq('is_active', false);
  const { data, error, count } = await query;
  if (error) throw error;
  return ok({ data, total: count || 0, page, limit });
});

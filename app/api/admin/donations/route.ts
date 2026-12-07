import { adminRoute, pageParams } from '@/lib/admin-api';
import { ok } from '@/lib/http';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const GET = adminRoute('donations', async (request) => {
  const { limit, page, from, to } = pageParams(new URL(request.url));
  const { data, error, count } = await getSupabaseAdmin()
    .from('donations')
    .select('id,donor_name,donor_email,amount_kobo,status,payment_purpose,paystack_reference,created_at,verified_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return ok({ data: data.map((d) => ({ ...d, amount_naira: Number(d.amount_kobo) / 100 })), total: count || 0, page, limit });
});

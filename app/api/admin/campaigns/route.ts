import { adminRoute } from '@/lib/admin-api';
import { ok } from '@/lib/http';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const GET = adminRoute('campaigns', async () => {
  const { data, error } = await getSupabaseAdmin()
    .from('newsletter_campaigns')
    .select('id,subject,status,total_sent,total_failed,is_public,created_at,sent_at')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return ok({ data });
});

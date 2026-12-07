import { adminRoute } from '@/lib/admin-api';
import { ok } from '@/lib/http';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const GET = adminRoute('overview', async () => {
  const supabase = getSupabaseAdmin();
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const [active, donations, sentToday] = await Promise.all([
    supabase.from('newsletter_subscribers').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('donations').select('amount_kobo').eq('status', 'success'),
    supabase.from('newsletter_logs').select('id', { count: 'exact', head: true }).gte('sent_at', startOfDay.toISOString()),
  ]);
  const firstError = active.error || donations.error || sentToday.error;
  if (firstError) throw firstError;

  return ok({
    data: {
      active_subscribers: active.count || 0,
      donation_count: donations.data.length,
      amount_raised: donations.data.reduce((sum, d) => sum + Number(d.amount_kobo) / 100, 0),
      emails_sent_today: sentToday.count || 0,
    },
  });
});

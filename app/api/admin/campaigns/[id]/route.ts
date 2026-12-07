import { revalidatePath } from 'next/cache';
import { adminRoute } from '@/lib/admin-api';
import { fail, ok, readJson } from '@/lib/http';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ id: string }> };

/** Delivery log for one campaign. */
export const GET = adminRoute<Ctx>('campaign logs', async (_, { params }) => {
  const { id } = await params;
  const { data, error } = await getSupabaseAdmin()
    .from('newsletter_logs')
    .select('subscriber_email,status,error_message,sent_at')
    .eq('campaign_id', id)
    .order('sent_at', { ascending: false });
  if (error) throw error;
  return ok({ data });
});

/** Show or hide an issue in the public archive at /newsletter. */
export const PATCH = adminRoute<Ctx>('campaign update', async (request, { params }) => {
  const { id } = await params;
  const { is_public } = await readJson(request);
  if (typeof is_public !== 'boolean') return fail('is_public must be true or false.');
  const { error } = await getSupabaseAdmin().from('newsletter_campaigns').update({ is_public }).eq('id', id);
  if (error) throw error;
  revalidatePath('/newsletter');
  revalidatePath(`/newsletter/${id}`);
  return ok();
});

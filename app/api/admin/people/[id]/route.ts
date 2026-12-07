import { revalidatePath } from 'next/cache';
import { adminRoute } from '@/lib/admin-api';
import { fail, ok, readJson } from '@/lib/http';
import { parsePerson } from '@/lib/people-input';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ id: string }> };

function refresh() {
  revalidatePath('/our-people');
  revalidatePath('/');
}

export const PUT = adminRoute<Ctx>('people update', async (request, { params }) => {
  const { id } = await params;
  const parsed = parsePerson(await readJson(request));
  if ('error' in parsed) return fail(parsed.error!);
  const { data, error } = await getSupabaseAdmin().from('people').update(parsed.row).eq('id', id).select('*').single();
  if (error) throw error;
  refresh();
  return ok({ data });
});

export const DELETE = adminRoute<Ctx>('people delete', async (_, { params }) => {
  const { id } = await params;
  const { error } = await getSupabaseAdmin().from('people').delete().eq('id', id);
  if (error) throw error;
  refresh();
  return ok();
});

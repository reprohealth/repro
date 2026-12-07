import { revalidatePath } from 'next/cache';
import { adminRoute } from '@/lib/admin-api';
import { fail, ok, readJson } from '@/lib/http';
import { parsePerson } from '@/lib/people-input';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export const GET = adminRoute('people list', async () => {
  const { data, error } = await getSupabaseAdmin()
    .from('people')
    .select('*')
    .order('person_group')
    .order('sort_order')
    .order('created_at');
  if (error) throw error;
  return ok({ data });
});

export const POST = adminRoute('people create', async (request) => {
  const parsed = parsePerson(await readJson(request));
  if ('error' in parsed) return fail(parsed.error!);
  const { data, error } = await getSupabaseAdmin().from('people').insert(parsed.row).select('*').single();
  if (error) throw error;
  revalidatePath('/our-people');
  revalidatePath('/');
  return ok({ data }, 201);
});

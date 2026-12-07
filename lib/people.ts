import { getSupabaseAdmin, supabaseConfigured } from '@/lib/supabase/admin';

export * from '@/lib/people-types';
import type { Person } from '@/lib/people-types';

/** Shown only when Supabase is not configured yet (e.g. first local run). */
const fallback: Person[] = [
  {
    id: 'placeholder-founder',
    full_name: 'Founder Name',
    role: 'Founder & Executive Director',
    person_group: 'founder',
    bio: 'Driven by a deep personal conviction that no couple should be denied the chance at parenthood because of financial barriers, our founder established Repro Health & Wellness Foundation to bridge the gap between quality fertility care and the families who need it most.',
    photo_url: null,
    linkedin_url: null,
    sort_order: 0,
    is_published: true,
  },
];

export async function getPublishedPeople(): Promise<Person[]> {
  if (!supabaseConfigured()) return fallback;
  const { data, error } = await getSupabaseAdmin()
    .from('people')
    .select('id,full_name,role,person_group,bio,photo_url,linkedin_url,sort_order,is_published')
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) {
    console.error('[people]', error);
    return fallback;
  }
  return data as Person[];
}

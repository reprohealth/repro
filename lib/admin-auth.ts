import 'server-only';
import type { User } from '@supabase/supabase-js';
import { authConfigured, createSupabaseServer } from '@/lib/supabase/server';

/**
 * Admins are Supabase Auth users whose app_metadata.role is "admin".
 * app_metadata can only be changed with the service role (SQL editor / dashboard),
 * never by the user themselves, so a signed-up stranger can never grant themselves access.
 */
export function hasAdminRole(user: Pick<User, 'app_metadata'> | null | undefined) {
  return user?.app_metadata?.role === 'admin';
}

/** Returns the signed-in admin, or null. getUser() validates the session with Supabase on every call. */
export async function getAdmin(): Promise<User | null> {
  if (!authConfigured()) return null;
  try {
    const supabase = await createSupabaseServer();
    const { data, error } = await supabase.auth.getUser();
    if (error || !hasAdminRole(data.user)) return null;
    return data.user;
  } catch {
    return null;
  }
}

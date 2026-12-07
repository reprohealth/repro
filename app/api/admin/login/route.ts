import { hasAdminRole } from '@/lib/admin-auth';
import { clientIp, fail, ok, readJson, sameOrigin, tooMany, validEmail } from '@/lib/http';
import { allow, resetLimit } from '@/lib/rate-limit';
import { authConfigured, createSupabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const WINDOW = 15 * 60; // seconds
const GENERIC = 'That email and password do not match an admin account.';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail('Cross-site request blocked.', 403);
  if (!authConfigured()) return fail('Admin sign-in is not configured on the server.', 503);

  const body = await readJson(request, 2_000);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (!validEmail(email) || !password || password.length > 200) return fail(GENERIC, 401);

  // Per IP (stops one machine guessing) and per account (stops a botnet focusing on one admin).
  const ipKey = `login-ip:${clientIp(request)}`;
  const emailKey = `login-email:${email}`;
  const [ipOk, emailOk] = await Promise.all([
    allow(ipKey, 8, WINDOW, { failClosed: true }),
    allow(emailKey, 20, WINDOW, { failClosed: true }),
  ]);
  if (!ipOk || !emailOk) return tooMany();

  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !hasAdminRole(data.user)) {
    // A valid non-admin account gets the same answer as a wrong password, and no session.
    if (!error) await supabase.auth.signOut({ scope: 'local' });
    await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
    return fail(GENERIC, 401);
  }

  await Promise.all([resetLimit(ipKey), resetLimit(emailKey)]);
  return ok({ email: data.user.email });
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return fail('Cross-site request blocked.', 403);
  if (authConfigured()) {
    const supabase = await createSupabaseServer();
    // Revokes the refresh token on Supabase, not just the cookie in this browser.
    await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
  }
  return ok();
}

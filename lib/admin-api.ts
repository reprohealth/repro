import 'server-only';
import type { User } from '@supabase/supabase-js';
import { getAdmin } from '@/lib/admin-auth';
import { fail, sameOrigin } from '@/lib/http';

type Handler<C> = (request: Request, context: C & { admin: User }) => Promise<Response>;

/**
 * Wraps an admin route: requires a signed-in Supabase user with the admin role,
 * blocks cross-site writes, and turns throws into generic 500s (details go to the logs only).
 */
export function adminRoute<C = unknown>(label: string, handler: Handler<C>) {
  return async (request: Request, context: C): Promise<Response> => {
    if (request.method !== 'GET' && request.method !== 'HEAD' && !sameOrigin(request)) {
      return fail('Cross-site request blocked.', 403);
    }
    const admin = await getAdmin();
    if (!admin) return fail('Please sign in again.', 401);
    try {
      return await handler(request, { ...context, admin });
    } catch (error) {
      console.error(`[admin ${label}]`, error);
      return fail('Something went wrong. Please try again.', 500);
    }
  };
}

export function pageParams(url: URL, max = 100) {
  const limit = Math.min(max, Math.max(1, Number(url.searchParams.get('limit')) || 50));
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  return { limit, page, from: (page - 1) * limit, to: page * limit - 1 };
}

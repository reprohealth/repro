import { cleanText, clientIp, fail, ok, readJson, sameOrigin, tooMany, validEmail } from '@/lib/http';
import { subscribe } from '@/lib/newsletter';
import { allow } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// Same reply whether the address is new, returning or already on the list,
// so the form cannot be used to find out who subscribes.
const DONE = 'Thank you. You are on the list for our next letter.';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail('Cross-site request blocked.', 403);
  const body = await readJson(request, 2_000);
  if (body.website) return ok({ message: DONE }); // honeypot
  if (!(await allow(`subscribe:${clientIp(request)}`, 6, 10 * 60))) return tooMany();

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!validEmail(email)) return fail('Please enter a valid email address.');
  const name = cleanText(body.name, 120);
  const source = cleanText(body.source, 40)?.replace(/[^\w-]/g, '') || 'website';

  try {
    await subscribe(email, name, source);
    return ok({ message: DONE });
  } catch (error) {
    console.error('[newsletter subscribe]', error);
    return fail('We could not add you right now. Please try again shortly.', 500);
  }
}

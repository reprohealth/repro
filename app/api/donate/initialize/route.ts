import { randomBytes } from 'node:crypto';
import { cleanText, clientIp, fail, ok, readJson, sameOrigin, siteOrigin, tooMany, validEmail } from '@/lib/http';
import { subscribe } from '@/lib/newsletter';
import { allow } from '@/lib/rate-limit';
import { designationValues } from '@/lib/site';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const MIN = 100;
const MAX = 10_000_000;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail('Cross-site request blocked.', 403);
  if (!(await allow(`donate:${clientIp(request)}`, 10, 10 * 60))) return tooMany();

  const body = await readJson(request, 5_000);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const name = cleanText(body.name, 120);
  const amount = Number(body.amount);
  const purpose = typeof body.purpose === 'string' && designationValues.includes(body.purpose) ? body.purpose : 'General Fund';
  const wantsUpdates = body.subscribe === true;

  if (!validEmail(email)) return fail('Please enter a valid email address for your receipt.');
  if (!Number.isFinite(amount) || amount < MIN) return fail(`The minimum gift is ₦${MIN}.`);
  if (amount > MAX) return fail('For gifts above ₦10,000,000 please contact us directly so we can assist.');
  if (!process.env.PAYSTACK_SECRET_KEY) {
    console.error('[donate] PAYSTACK_SECRET_KEY is not configured.');
    return fail('Online giving is temporarily unavailable. Please try again later.', 503);
  }

  // The amount is fixed here, on the server. Paystack charges exactly this and the
  // verify/webhook step refuses any payment that does not match it.
  const amountKobo = Math.round(amount * 100);
  // 96 random bits: the reference doubles as the receipt link, so it must not be guessable.
  const reference = `RHWF-${randomBytes(12).toString('hex').toUpperCase()}`;

  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        amount: amountKobo,
        reference,
        currency: 'NGN',
        callback_url: `${siteOrigin(request)}/donate/thank-you`,
        channels: ['card', 'bank', 'ussd', 'bank_transfer'],
        metadata: { donor_name: name || 'Anonymous', purpose },
      }),
    });
    const paystack = await response.json();
    if (!response.ok || !paystack.status) throw new Error(paystack.message || 'Paystack initialization failed.');

    const { error } = await getSupabaseAdmin().from('donations').insert({
      donor_name: name,
      donor_email: email,
      amount_kobo: amountKobo,
      currency: 'NGN',
      paystack_reference: reference,
      paystack_access_code: paystack.data.access_code,
      payment_purpose: purpose,
      status: 'pending',
    });
    if (error) throw error;

    if (wantsUpdates) {
      // Never block a gift on the newsletter.
      await subscribe(email, name, 'donation').catch((e) => console.error('[donate subscribe]', e));
    }

    // Only ever send donors to Paystack's own HTTPS checkout.
    const checkout = new URL(String(paystack.data.authorization_url || ''));
    if (checkout.protocol !== 'https:' || !/(^|\.)paystack\.(com|co)$/.test(checkout.hostname)) {
      throw new Error(`Unexpected checkout URL host: ${checkout.hostname}`);
    }
    return ok({ authorization_url: checkout.toString(), reference });
  } catch (error) {
    console.error('[donate initialize]', error);
    return fail('We could not start the payment. Please try again in a moment.', 500);
  }
}

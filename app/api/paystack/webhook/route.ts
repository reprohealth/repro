import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { settleDonation } from '@/lib/donations';

export const dynamic = 'force-dynamic';

/**
 * Paystack -> Settings -> API Keys & Webhooks -> Webhook URL: https://YOUR_DOMAIN/api/paystack/webhook
 * Confirms gifts even if the donor closes the tab before returning to /donate/thank-you.
 * Every request must carry a valid HMAC-SHA512 signature made with our secret key.
 */
export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return new NextResponse(null, { status: 503 });

  const raw = await request.text();
  if (raw.length > 200_000) return new NextResponse(null, { status: 413 });
  const signature = request.headers.get('x-paystack-signature') || '';
  const expected = createHmac('sha512', secret).update(raw).digest('hex');
  const valid = signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!valid) return new NextResponse(null, { status: 401 });

  try {
    const event = JSON.parse(raw);
    if (event?.event === 'charge.success' && typeof event.data?.reference === 'string') {
      await settleDonation(event.data.reference, event.data);
    }
  } catch (error) {
    console.error('[paystack webhook]', error);
    // 500 makes Paystack retry later.
    return new NextResponse(null, { status: 500 });
  }
  return new NextResponse(null, { status: 200 });
}

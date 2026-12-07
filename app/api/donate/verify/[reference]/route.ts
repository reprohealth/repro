import { clientIp, fail, ok, tooMany } from '@/lib/http';
import { fetchPaystackTransaction, settleDonation } from '@/lib/donations';
import { allow } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  if (!reference || !/^[A-Za-z0-9_-]{6,80}$/.test(reference)) return fail('A valid payment reference is required.');
  if (!(await allow(`verify:${clientIp(request)}`, 30, 10 * 60))) return tooMany();

  try {
    const tx = await fetchPaystackTransaction(reference);
    if (!tx) return fail('We could not find that payment with Paystack.', 404);
    const donation = await settleDonation(reference, tx);
    if (!donation) return fail('We could not find a matching donation.', 404);
    if ('inFlight' in donation && donation.inFlight) {
      return ok({ pending: true, message: 'Your bank is still processing this payment. Paystack will email your receipt once it clears.' });
    }
    if (!donation.settled) return fail(`The payment was not completed (${tx.gateway_response || donation.status}).`, 402);
    return ok({
      // First name only: enough for "Thank you, Ada" without exposing the full record.
      donor_name: donation.donor_name ? donation.donor_name.split(/\s+/)[0] : null,
      amount_naira: Number(donation.amount_kobo) / 100,
      purpose: donation.payment_purpose,
      reference,
    });
  } catch (error) {
    console.error('[donate verify]', error);
    return fail('We could not confirm your payment yet. If you were charged, please contact us with your reference.', 500);
  }
}

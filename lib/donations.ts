import 'server-only';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export type PaystackTransaction = {
  id?: number;
  status?: string;
  amount?: number;
  currency?: string;
  reference?: string;
  gateway_response?: string;
  channel?: string;
  paid_at?: string | null;
};

/** Only what the team needs for reconciliation. Card/bank details from Paystack are not stored. */
function auditTrail(tx: PaystackTransaction) {
  const { id, status, amount, currency, gateway_response, channel, paid_at } = tx;
  return { paystack_id: id, status, amount, currency, gateway_response, channel, paid_at };
}

/**
 * Marks a pending donation as success/failed from a Paystack transaction that came from
 * Paystack itself (the verify API or a signature-checked webhook), never from the browser.
 * Shared by the redirect-verify route and the webhook so whichever arrives first wins.
 */
export async function settleDonation(reference: string, tx: PaystackTransaction) {
  const supabase = getSupabaseAdmin();
  const { data: donation, error } = await supabase
    .from('donations')
    .select('id,status,amount_kobo,currency,donor_name,payment_purpose')
    .eq('paystack_reference', reference)
    .maybeSingle();
  if (error) throw error;
  if (!donation) return null;
  if (donation.status === 'success') return { ...donation, settled: true };

  // Success only if Paystack says so AND the amount and currency match what we asked for,
  // so a tampered checkout can never record a ₦100 payment as a ₦100,000 gift.
  const success =
    tx.status === 'success' &&
    Number(tx.amount) === Number(donation.amount_kobo) &&
    String(tx.currency || 'NGN').toUpperCase() === String(donation.currency || 'NGN').toUpperCase();

  // Bank transfers can sit in "pending"/"ongoing"/"processing"; leave those for the webhook.
  const stillInFlight = !success && ['pending', 'ongoing', 'processing', 'queued'].includes(String(tx.status));
  if (stillInFlight) return { ...donation, settled: false, inFlight: true };

  const nextStatus = success ? 'success' : tx.status === 'abandoned' ? 'abandoned' : 'failed';
  if (tx.status === 'success' && !success) {
    console.error('[donation] amount/currency mismatch', { reference, expected: donation.amount_kobo, got: tx.amount, currency: tx.currency });
  }
  // Only move forward from a non-success state so a late failure never overwrites a success.
  const { error: updateError } = await supabase
    .from('donations')
    .update({ status: nextStatus, verified_at: new Date().toISOString(), metadata: auditTrail(tx) })
    .eq('id', donation.id)
    .neq('status', 'success');
  if (updateError) throw updateError;
  return { ...donation, status: nextStatus, settled: success };
}

export async function fetchPaystackTransaction(reference: string): Promise<PaystackTransaction | null> {
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    cache: 'no-store',
  });
  if (!response.ok) return null;
  const result = await response.json();
  return result?.status ? (result.data as PaystackTransaction) : null;
}

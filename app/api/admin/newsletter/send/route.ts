import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';
import { adminRoute } from '@/lib/admin-api';
import { cleanText, fail, ok, readJson, siteOrigin, validEmail } from '@/lib/http';
import { renderEmail, sanitizeLetter } from '@/lib/newsletter';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const BATCH_SIZE = 100; // Resend batch API limit.

export const POST = adminRoute('newsletter send', async (request, { admin }) => {
  const body = await readJson(request, 500_000);
  const subject = cleanText(body.subject, 200);
  const previewText = cleanText(body.preview_text, 200);
  const bodyHtml = typeof body.body_html === 'string' ? sanitizeLetter(body.body_html.trim()) : '';
  const isPublic = body.is_public !== false;
  const testEmail = typeof body.test_email === 'string' ? body.test_email.trim() : '';

  if (!subject || subject.length < 3) return fail('Please add a subject line.');
  if (bodyHtml.length < 20) return fail('The letter body is too short.');
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return fail('Email is not configured. Set RESEND_API_KEY and RESEND_FROM_EMAIL in Vercel.', 500);
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.RESEND_FROM_EMAIL;
  const base = siteOrigin(request);

  // Test send: one email to the admin, nothing recorded.
  if (testEmail) {
    if (!validEmail(testEmail)) return fail('Enter a valid address for the test email.');
    const { error } = await resend.emails.send({
      from, to: testEmail, subject: `[TEST] ${subject}`,
      html: renderEmail({ subject, previewText, bodyHtml, unsubscribeUrl: `${base}/newsletter/unsubscribe`, baseUrl: base }),
    });
    if (error) return fail(`Test failed: ${error.message}`, 502);
    return ok({ message: `Test sent to ${testEmail}.` });
  }

  const supabase = getSupabaseAdmin();
  const { data: subscribers, error: subscriberError } = await supabase
    .from('newsletter_subscribers')
    .select('email,name,unsubscribe_token')
    .eq('is_active', true);
  if (subscriberError) throw subscriberError;
  if (!subscribers.length) return fail('There are no active subscribers yet.');

  const { data: campaign, error: campaignError } = await supabase
    .from('newsletter_campaigns')
    .insert({ subject, preview_text: previewText, body_html: bodyHtml, is_public: isPublic, status: 'sending', sent_by: admin.email || 'admin' })
    .select('id')
    .single();
  if (campaignError) throw campaignError;

  const webUrl = isPublic ? `${base}/newsletter/${campaign.id}` : undefined;
  const logs: { campaign_id: string; subscriber_email: string; status: 'sent' | 'failed'; error_message: string | null }[] = [];

  for (let i = 0; i < subscribers.length; i += BATCH_SIZE) {
    const chunk = subscribers.slice(i, i + BATCH_SIZE);
    const { error } = await resend.batch.send(
      chunk.map((s) => {
        const unsubscribeUrl = `${base}/newsletter/unsubscribe?token=${s.unsubscribe_token}`;
        return {
          from, to: s.email, subject,
          html: renderEmail({ subject, previewText, bodyHtml, name: s.name, unsubscribeUrl, webUrl, baseUrl: base }),
          headers: {
            'List-Unsubscribe': `<${base}/api/newsletter/unsubscribe?token=${s.unsubscribe_token}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          },
        };
      }),
    );
    for (const s of chunk) {
      logs.push({ campaign_id: campaign.id, subscriber_email: s.email, status: error ? 'failed' : 'sent', error_message: error?.message ?? null });
    }
  }

  const totalSent = logs.filter((l) => l.status === 'sent').length;
  const totalFailed = logs.length - totalSent;
  await supabase.from('newsletter_logs').insert(logs);
  await supabase
    .from('newsletter_campaigns')
    .update({ status: totalSent ? 'sent' : 'failed', total_sent: totalSent, total_failed: totalFailed, sent_at: new Date().toISOString() })
    .eq('id', campaign.id);
  revalidatePath('/newsletter');

  return ok({
    message: totalFailed
      ? `Sent to ${totalSent}. ${totalFailed} failed. Check the campaign log (the free Resend plan allows 100 emails a day).`
      : `Sent to ${totalSent} subscriber${totalSent === 1 ? '' : 's'}.`,
    campaign_id: campaign.id,
  });
});

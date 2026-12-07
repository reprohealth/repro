import 'server-only';
import sanitizeHtml from 'sanitize-html';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { escapeHtml } from '@/lib/format';
import { site } from '@/lib/site';

export type Issue = {
  id: string;
  subject: string;
  preview_text: string | null;
  body_html: string;
  sent_at: string;
};

/**
 * Letters are written as HTML in /admin and are shown publicly at /newsletter/[id].
 * Strip anything that could run script (tags, on* attributes, javascript: links) so even a
 * compromised admin account cannot plant code on the public site or in subscribers' inboxes.
 */
export function sanitizeLetter(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 'a', 'ul', 'ol', 'li', 'blockquote', 'img', 'hr', 'span'],
    allowedAttributes: {
      a: ['href', 'title'],
      img: ['src', 'alt', 'width', 'height'],
    },
    allowedSchemes: ['https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https'] },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }),
    },
  });
}

/** Upsert a subscriber. Re-activates someone who previously unsubscribed. */
export async function subscribe(email: string, name: string | null, source: string) {
  const supabase = getSupabaseAdmin();
  const normalized = email.toLowerCase().trim();
  const { data: existing, error: lookupError } = await supabase
    .from('newsletter_subscribers')
    .select('id,is_active')
    .eq('email', normalized)
    .maybeSingle();
  if (lookupError) throw lookupError;

  if (existing?.is_active) return 'already' as const;
  if (existing) {
    const { error } = await supabase
      .from('newsletter_subscribers')
      .update({ is_active: true, unsubscribed_at: null, ...(name ? { name } : {}) })
      .eq('id', existing.id);
    if (error) throw error;
    return 'reactivated' as const;
  }
  const { error } = await supabase.from('newsletter_subscribers').insert({ email: normalized, name, source });
  if (error) throw error;
  return 'created' as const;
}

export async function getIssues(limit = 24): Promise<Issue[]> {
  const { data, error } = await getSupabaseAdmin()
    .from('newsletter_campaigns')
    .select('id,subject,preview_text,body_html,sent_at')
    .eq('status', 'sent')
    .eq('is_public', true)
    .order('sent_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data as Issue[];
}

export async function getIssue(id: string): Promise<Issue | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await getSupabaseAdmin()
    .from('newsletter_campaigns')
    .select('id,subject,preview_text,body_html,sent_at')
    .eq('id', id)
    .eq('status', 'sent')
    .eq('is_public', true)
    .maybeSingle();
  if (error) throw error;
  return data ? { ...(data as Issue), body_html: sanitizeLetter((data as Issue).body_html) } : null;
}

/** Table-based, inline-styled email that renders in Gmail/Outlook. bodyHtml must already be sanitized. */
export function renderEmail(opts: {
  subject: string;
  previewText?: string | null;
  bodyHtml: string;
  name?: string | null;
  unsubscribeUrl: string;
  webUrl?: string;
  baseUrl: string;
}) {
  const greeting = opts.name ? `<p style="margin:0 0 16px">Hi ${escapeHtml(opts.name)},</p>` : '';
  const preview = opts.previewText
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(opts.previewText)}</div>`
    : '';
  const webLink = opts.webUrl
    ? `<a href="${escapeHtml(opts.webUrl)}" style="color:#2d5135">Read on the web</a> &nbsp;·&nbsp; `
    : '';
  const logo = `${opts.baseUrl}/logo.png`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(opts.subject)}</title></head>
<body style="margin:0;padding:0;background:#f6f4ec">${preview}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4ec"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e4e1d3;border-radius:8px;overflow:hidden">
<tr><td style="padding:22px 32px;border-bottom:4px solid #f2a33a"><img src="${escapeHtml(logo)}" width="170" height="71" alt="${escapeHtml(site.name)}" style="display:block;border:0;height:auto"></td></tr>
<tr><td style="padding:32px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#27332a">
<h1 style="margin:0 0 20px;font-family:Georgia,serif;font-weight:normal;font-size:28px;line-height:1.2;color:#1c2b20">${escapeHtml(opts.subject)}</h1>
${greeting}${opts.bodyHtml}
</td></tr>
<tr><td style="padding:20px 32px;background:#eef3e8;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#57625a">
You are receiving this because you subscribed to updates from ${escapeHtml(site.name)}.<br>
${webLink}<a href="${escapeHtml(opts.unsubscribeUrl)}" style="color:#2d5135">Unsubscribe</a>
</td></tr></table></td></tr></table></body></html>`;
}

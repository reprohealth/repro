import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import NewsletterForm from '@/components/NewsletterForm';
import { longDate } from '@/lib/format';
import { getIssue } from '@/lib/newsletter';
import { supabaseConfigured } from '@/lib/supabase/admin';

export const revalidate = 86400;

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  if (!supabaseConfigured()) return null;
  return getIssue(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const issue = await load((await params).id);
  return issue ? { title: issue.subject, description: issue.preview_text || undefined } : { title: 'Letter not found' };
}

export default async function IssuePage({ params }: Props) {
  const issue = await load((await params).id);
  if (!issue) notFound();

  return (
    <article>
      <header className="page-head">
        <div className="wrap wrap-narrow">
          <p className="eyebrow"><Link href="/newsletter" style={{ textDecoration: 'none' }}>The Repro Health letter</Link> · {longDate(issue.sent_at)}</p>
          <h1 className="display-2">{issue.subject}</h1>
          {issue.preview_text && <p className="lede">{issue.preview_text}</p>}
        </div>
      </header>
      <section className="section" style={{ paddingTop: 48 }}>
        {/* Written by the admin in /admin; not user-submitted content. */}
        <div className="wrap wrap-narrow prose" dangerouslySetInnerHTML={{ __html: issue.body_html }} />
        <div className="wrap wrap-narrow" style={{ marginTop: 64 }}>
          <div className="letter-card">
            <h2 className="display-3" style={{ marginBottom: 18 }}>Get the next letter</h2>
            <NewsletterForm source="issue-page" compact />
          </div>
        </div>
      </section>
    </article>
  );
}

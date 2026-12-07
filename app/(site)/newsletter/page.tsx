import type { Metadata } from 'next';
import Link from 'next/link';
import NewsletterForm from '@/components/NewsletterForm';
import { longDate } from '@/lib/format';
import { getIssues, type Issue } from '@/lib/newsletter';
import { supabaseConfigured } from '@/lib/supabase/admin';

export const revalidate = 3600; // Sending a new issue from /admin refreshes this immediately.

export const metadata: Metadata = {
  title: 'Newsletter',
  description: 'The Repro Health letter: occasional updates on grants, workshops and fertility health in Nigeria.',
};

async function loadIssues(): Promise<Issue[]> {
  if (!supabaseConfigured()) return [];
  try { return await getIssues(); } catch (e) { console.error('[newsletter page]', e); return []; }
}

export default async function NewsletterPage() {
  const issues = await loadIssues();
  return (
    <>
      <header className="page-head">
        <div className="wrap letter-grid">
          <div>
            <p className="eyebrow">Newsletter</p>
            <h1 className="display-1">The Repro Health <em>letter.</em></h1>
            <p className="lede">A short, occasional letter from the team. It is how supporters see what their gifts make possible, and how families hear about new support first.</p>
            <ul className="promise">
              <li>Grant rounds and how to apply</li>
              <li>Workshop and webinar dates</li>
              <li>Plain-language explainers on fertility health</li>
              <li>Updates on where donations went</li>
            </ul>
          </div>
          <div className="letter-card">
            <h2 className="display-3" style={{ marginBottom: 22 }}>Subscribe</h2>
            <NewsletterForm source="newsletter-page" />
          </div>
        </div>
      </header>

      <section className="section" aria-labelledby="archive-title">
        <div className="wrap">
          <div className="group-head">
            <h2 id="archive-title" className="display-3">Past letters</h2>
            {issues.length > 0 && <span className="count">{String(issues.length).padStart(2, '0')}</span>}
          </div>
          {issues.length ? (
            <ul className="issues">
              {issues.map((issue) => (
                <li key={issue.id}>
                  <Link href={`/newsletter/${issue.id}`}>
                    <time dateTime={issue.sent_at}>{longDate(issue.sent_at)}</time>
                    <div>
                      <h3>{issue.subject}</h3>
                      {issue.preview_text && <p>{issue.preview_text}</p>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-slot">
              <strong>The first letter is on its way.</strong>
              <span>Subscribe above and it will land in your inbox. Past issues will be collected here.</span>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

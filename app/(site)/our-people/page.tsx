import type { Metadata } from 'next';
import Link from 'next/link';
import Portrait from '@/components/Portrait';
import { getPublishedPeople, groupLabels, groupOrder, type Person, type PersonGroup } from '@/lib/people';

export const revalidate = 3600; // Admin edits also refresh this page instantly.

export const metadata: Metadata = {
  title: 'Our people',
  description: 'The founder, board of trustees and team behind Repro Health & Wellness Foundation.',
};

const paragraphs = (text: string | null) => (text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export default async function OurPeoplePage() {
  const people = await getPublishedPeople();
  const byGroup = new Map<PersonGroup, Person[]>(groupOrder.map((g) => [g, people.filter((p) => p.person_group === g)]));
  const founders = byGroup.get('founder') ?? [];
  const otherGroups = groupOrder.filter((g) => g !== 'founder' && (byGroup.get(g)?.length || g === 'board'));

  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <p className="eyebrow">Our people</p>
          <h1 className="display-1">The people <em>behind the work.</em></h1>
          <p className="lede">
            Survivors, clinicians and advocates who hold the organisation to its promise: that cost should never be the reason a family does not try.
          </p>
        </div>
      </header>

      {founders.map((f) => (
        <section key={f.id} className="section" aria-label={`${f.full_name}, ${f.role}`}>
          <div className="wrap feature-person">
            <Portrait name={f.full_name} src={f.photo_url} className="reveal arch" />
            <div className="reveal">
              <p className="eyebrow role">{f.role}</p>
              <h2 className="display-2">{f.full_name}</h2>
              <div className="bio">{paragraphs(f.bio).map((p, i) => <p key={i}>{p}</p>)}</div>
              {f.linkedin_url && (
                <p style={{ marginTop: 24 }}><a className="text-link" href={f.linkedin_url} target="_blank" rel="noopener noreferrer">LinkedIn profile →</a></p>
              )}
            </div>
          </div>
        </section>
      ))}

      {otherGroups.map((g) => {
        const members = byGroup.get(g) ?? [];
        return (
          <section key={g} className="section" aria-labelledby={`group-${g}`}>
            <div className="wrap">
              <div className="group-head">
                <h2 id={`group-${g}`} className="display-3">{groupLabels[g]}</h2>
                {members.length > 0 && <span className="count">{String(members.length).padStart(2, '0')}</span>}
              </div>
              {members.length ? (
                <div className="people-grid">
                  {members.map((p) => (
                    <article key={p.id} className="person reveal">
                      <Portrait name={p.full_name} src={p.photo_url} />
                      <h3>{p.full_name}</h3>
                      <div className="role">{p.role}</div>
                      {p.bio && <p className="bio">{paragraphs(p.bio)[0]}</p>}
                      {p.linkedin_url && <p className="small" style={{ marginTop: 10 }}><a className="text-link" href={p.linkedin_url} target="_blank" rel="noopener noreferrer">LinkedIn →</a></p>}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-slot">
                  <strong>Board appointments are coming.</strong>
                  <span>We are assembling a board of trustees to guide the foundation. Their profiles will appear here.</span>
                </div>
              )}
            </div>
          </section>
        );
      })}

      <section className="section on-night">
        <div className="wrap" style={{ display: 'grid', gap: 24, justifyItems: 'start' }}>
          <p className="eyebrow">Join us</p>
          <h2 className="display-2">Want to serve, advise or <em>volunteer?</em></h2>
          <p className="lede">We are always glad to hear from clinicians, counsellors and people with lived experience of the IVF journey.</p>
          <Link href="/#contact" className="btn">Write to us <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </section>
    </>
  );
}

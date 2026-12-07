import Link from 'next/link';
import { longDate } from '@/lib/format';
import { site } from '@/lib/site';

export function contactEmail() {
  return site.legal.privacyEmail || site.contact.email;
}

/** Mailto link to the organisation, or plain words if no email is configured yet. */
export function Email() {
  const email = contactEmail();
  return email ? <a href={`mailto:${email}`}>{email}</a> : <>the contact details on our website</>;
}

/** Who "we" are: registered name, number and address (blank fields are skipped). */
export function WhoWeAre() {
  const { registeredName, registrationNumber, registeredAddress } = site.legal;
  return (
    <p>
      {registeredName}
      {registrationNumber && <> (CAC registration no. {registrationNumber})</>}
      {registeredAddress && <>, {registeredAddress}</>}
      {' '}(&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;) is a non-profit organisation in Nigeria that helps people reach fertility
      treatment. You can contact us at <Email />.
    </p>
  );
}

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  intro: string;
  sections: { id: string; title: string }[];
  children: React.ReactNode;
  related: { href: string; label: string };
};

export default function LegalPage({ eyebrow, title, intro, sections, children, related }: Props) {
  return (
    <>
      <header className="page-head">
        <div className="wrap wrap-narrow">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display-2">{title}</h1>
          <p className="lede">{intro}</p>
          <p className="small muted" style={{ margin: '20px 0 0' }}>
            Last updated <time dateTime={site.legal.policiesUpdated}>{longDate(site.legal.policiesUpdated)}</time>
          </p>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 'clamp(40px, 6vw, 64px)' }}>
        <div className="wrap wrap-narrow">
          <nav className="legal-toc" aria-label="On this page">
            <p className="label">On this page</p>
            <ol>
              {sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}
            </ol>
          </nav>
          <div className="prose legal">{children}</div>
          <p className="legal-related">
            See also: <Link className="text-link" href={related.href}>{related.label}</Link>
          </p>
        </div>
      </section>
    </>
  );
}

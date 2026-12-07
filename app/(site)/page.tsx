import Link from 'next/link';
import DotField from '@/components/DotField';
import HeroVisual from '@/components/HeroVisual';
import Portrait from '@/components/Portrait';
import { getPublishedPeople } from '@/lib/people';
import { site } from '@/lib/site';

export const revalidate = 3600;

const icons = {
  grant: <path d="M12 3v18M7.5 7.5C7.5 5.6 9.5 4.5 12 4.5s4.5 1.1 4.5 3-2 2.6-4.5 3.1-4.5 1.3-4.5 3.4 2 3.5 4.5 3.5 4.5-1.3 4.5-3.2" />,
  education: <path d="M3 6.5 12 3l9 3.5-9 3.5-9-3.5Zm3.5 1.4v5.3c0 1.7 2.5 3.3 5.5 3.3s5.5-1.6 5.5-3.3V7.9M21 6.5V13" />,
  referral: <path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 12 3.5 6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  counselling: <path d="M12 20s-7.5-4.3-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.7-7.5 10-7.5 10Z" />,
};

const help = [
  { icon: icons.grant, title: 'Treatment grants', body: 'Direct funding toward IVF cycles for couples and individuals who have been medically advised to pursue treatment but face financial hardship.' },
  { icon: icons.education, title: 'Fertility education', body: 'Free workshops, webinars and plain-language content, so people understand their options early, before time and money run out.' },
  { icon: icons.referral, title: 'Clinic referrals', body: 'Introductions to vetted, reputable fertility clinics and specialists across Nigeria.' },
  { icon: icons.counselling, title: 'Counselling', body: 'Emotional support for individuals and couples through the hardest parts of the journey, including failed cycles.' },
];

const faqs = [
  {
    q: 'Out of 1,000 couples who need IVF, only about 200 attempt it. Why?',
    a: 'The answer is almost always money. A single IVF cycle in Nigeria typically costs between ₦800,000 and ₦2,000,000, and most couples need more than one. The gap between who needs IVF and who can afford it is enormous, and it is the gap we exist to close.',
  },
  {
    q: 'Who can apply for a grant?',
    a: 'Any couple or individual in Nigeria who has been medically advised to pursue IVF but faces financial hardship. Applications are assessed on medical need, financial situation and clinic confirmation. Write to us using the details below. There is no shame in asking for help.',
  },
  {
    q: 'Does one IVF cycle guarantee pregnancy?',
    a: 'No. Globally, per-cycle success ranges from roughly 30 to 40 percent depending on age, clinic and individual factors, and many couples need two or three cycles. That is exactly why cost is such a barrier: most families cannot afford to try again.',
  },
  {
    q: 'How are donations used? Is it transparent?',
    a: 'Every donation goes to patient grants, awareness programmes or fertility education, and we run lean so that every naira reaches the families who need it. Our newsletter shares updates on where gifts have gone, and you can read our donation policy for how gifts are handled.',
  },
  {
    q: 'Is giving online safe?',
    a: 'Yes. Payments are processed by Paystack, a licensed Nigerian payment provider. Your card or bank details go straight to Paystack and never touch our servers, and every gift is confirmed with Paystack before it is recorded.',
  },
  {
    q: 'Can I volunteer or partner with you?',
    a: 'Yes. Clinicians, counsellors, communicators and organisations who share our goal can write to us and tell us how they would like to help.',
  },
];

const paragraphs = (text: string | null) => (text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export default async function HomePage() {
  const people = await getPublishedPeople();
  const founder = people.find((p) => p.person_group === 'founder');
  const hasContact = site.contact.email || site.contact.phone || site.contact.address;

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{site.tagline}</p>
            <h1 className="display-1">Parenthood should not depend on <em>what you can afford.</em></h1>
            <p className="lede">
              We help couples across Nigeria reach fertility treatment through grants, honest education,
              trusted clinic referrals and counselling, one family at a time.
            </p>
            <div className="hero-actions">
              <Link href="/donate" className="btn btn-amber">Fund a family <span className="arrow" aria-hidden="true">→</span></Link>
              <Link href="/#contact" className="btn btn-ghost">I need support</Link>
            </div>
            <ul className="hero-points" aria-label="What we offer">
              <li>Treatment grants</li>
              <li>Free education</li>
              <li>Counselling</li>
            </ul>
          </div>
          <HeroVisual />
        </div>
      </section>

      {/* 01 THE GAP */}
      <section className="section" aria-labelledby="gap-title">
        <div className="wrap chapter">
          <div className="chapter-label"><span className="chapter-num">01</span><span className="chapter-title">The gap</span></div>
          <div className="reveal">
            <h2 id="gap-title" className="display-2">The treatment exists. <em>The money usually doesn&rsquo;t.</em></h2>
            <div className="gap-grid">
              <DotField />
              <div className="figures">
                <div className="figure"><b>₦0.8–2m</b><span>Typical cost of a single IVF cycle in Nigeria.</span></div>
                <div className="figure"><b>30–40%</b><span>Per-cycle success rate worldwide. One attempt is rarely a guarantee.</span></div>
                <div className="figure"><b>2–3</b><span>Cycles many couples need before a pregnancy.</span></div>
              </div>
            </div>
            <p className="lede" style={{ marginTop: 40 }}>
              When each attempt costs hundreds of thousands of naira, most families simply cannot afford to try,
              or to try again. That is where we come in.
            </p>
          </div>
        </div>
      </section>

      {/* 02 HOW WE HELP */}
      <section className="section section-tint" id="how-we-help" aria-labelledby="help-title">
        <div className="wrap chapter">
          <div className="chapter-label"><span className="chapter-num">02</span><span className="chapter-title">How we help</span></div>
          <div className="reveal">
            <h2 id="help-title" className="display-2">Four ways we <em>close the gap.</em></h2>
            <ol className="help-grid">
              {help.map((item, i) => (
                <li key={item.title} className="help-card">
                  <span className="help-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{item.icon}</svg>
                  </span>
                  <span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ol>
            <p style={{ marginTop: 32 }}>
              <Link href="/#contact" className="text-link">Ask about a grant →</Link>
            </p>
          </div>
        </div>
      </section>

      {/* 03 FOUNDER */}
      <section className="section" id="founder" aria-labelledby="founder-title">
        <div className="wrap founder">
          {founder ? (
            <>
              <div className="founder-photo reveal">
                <Portrait name={founder.full_name} src={founder.photo_url} className="arch" />
              </div>
              <div className="reveal">
                <p className="eyebrow">Meet our founder</p>
                <h2 id="founder-title" className="display-2">{founder.full_name}</h2>
                <p className="founder-role">{founder.role}</p>
                <p className="statement">
                  Founded on one belief: every person deserves the chance to grow their family, <mark>whatever their finances.</mark>
                </p>
                {paragraphs(founder.bio).slice(0, 1).map((p, i) => <p key={i} className="founder-bio">{p}</p>)}
                <Link href="/our-people" className="btn btn-ghost" style={{ marginTop: 28 }}>Meet our people <span className="arrow" aria-hidden="true">→</span></Link>
              </div>
            </>
          ) : (
            <div className="reveal" style={{ gridColumn: '1 / -1' }}>
              <p className="eyebrow">Who we are</p>
              <h2 id="founder-title" className="statement">
                A community of survivors, doctors and advocates who believe <mark>every person deserves the chance to grow their family</mark>.
              </h2>
            </div>
          )}
        </div>
      </section>

      {/* GIVE BAND */}
      <section className="give-band on-night" aria-labelledby="give-title">
        <div className="wrap inner">
          <div>
            <p className="eyebrow">Give</p>
            <h2 id="give-title" className="display-1">Fund the <em>next cycle.</em></h2>
            <p>Your gift goes to grants, education and counselling for families who would otherwise never get the chance.</p>
          </div>
          <div className="give-cta">
            <Link href="/donate" className="btn btn-amber">Give now <span className="arrow" aria-hidden="true">→</span></Link>
            <span className="small">Card · Bank · USSD · Transfer, secured by Paystack</span>
          </div>
        </div>
      </section>

      {/* 04 QUESTIONS */}
      <section className="section" id="questions" aria-labelledby="faq-title">
        <div className="wrap chapter">
          <div className="chapter-label"><span className="chapter-num">03</span><span className="chapter-title">Questions</span></div>
          <div className="reveal">
            <h2 id="faq-title" className="display-2" style={{ marginBottom: 36 }}>Honest answers to <em>hard questions.</em></h2>
            <div className="faq">
              {faqs.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary><span>{f.q}</span><span className="pm" aria-hidden="true" /></summary>
                  <div className="answer"><p>{f.a}</p></div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="section section-tint" id="contact" aria-labelledby="contact-title">
        <div className="wrap contact-grid">
          <div>
            <p className="eyebrow">Get in touch</p>
            <h2 id="contact-title" className="display-2">Start with <em>a conversation.</em></h2>
            <p className="lede" style={{ marginTop: 22 }}>
              Whether you need support, want to volunteer, or would like to partner with us, a real person on our team will reply.
              Everything you share is kept private.
            </p>
            {site.contact.email && (
              <div className="hero-actions">
                <a className="btn" href={`mailto:${site.contact.email}?subject=${encodeURIComponent('Hello from the website')}`}>Email us <span className="arrow" aria-hidden="true">→</span></a>
              </div>
            )}
          </div>
          {hasContact && (
            <ul className="contact-lines">
              {site.contact.email && <li><span>Email</span><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>}
              {site.contact.phone && <li><span>Phone</span><a href={`tel:${site.contact.phone.replace(/\s/g, '')}`}>{site.contact.phone}</a></li>}
              {site.contact.address && <li><span>Office</span><a href={`https://maps.google.com/?q=${encodeURIComponent(site.contact.address)}`} target="_blank" rel="noopener noreferrer">{site.contact.address}</a></li>}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}

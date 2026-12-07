import Link from 'next/link';
import Logo from '@/components/Logo';
import NewsletterForm from '@/components/NewsletterForm';
import { site } from '@/lib/site';

export default function SiteFooter() {
  const socials = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-news">
          <div>
            <p className="eyebrow">The Repro Health letter</p>
            <h2 className="display-3">Occasional news on grants, workshops and fertility health. <em>Never spam.</em></h2>
          </div>
          <NewsletterForm source="footer" compact />
        </div>

        <div className="footer-top">
          <div className="footer-brand">
            <Logo />
            <p>{site.description}</p>
          </div>
          <div className="footer-cols">
            <div>
              <h4>Foundation</h4>
              <ul>
                <li><Link href="/#how-we-help">How we help</Link></li>
                <li><Link href="/our-people">Our people</Link></li>
                <li><Link href="/newsletter">Newsletter</Link></li>
                <li><Link href="/donate">Donate</Link></li>
              </ul>
            </div>
            <div>
              <h4>Get in touch</h4>
              <ul>
                {site.contact.email && <li><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>}
                {site.contact.phone && <li><a href={`tel:${site.contact.phone.replace(/\s/g, '')}`}>{site.contact.phone}</a></li>}
                {socials.map(([name, url]) => (
                  <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name === 'x' ? 'X (Twitter)' : name[0]!.toUpperCase() + name.slice(1)}</a></li>
                ))}
                <li><Link href="/#questions">Questions</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span className="footer-legal">
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/donation-policy">Donation &amp; refund policy</Link>
          </span>
          <span className="footer-secure">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 7V5a4 4 0 1 1 8 0v2h.5A1.5 1.5 0 0 1 14 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.5 7H4Zm1.5 0h5V5a2.5 2.5 0 0 0-5 0v2Z" fill="currentColor" /></svg>
            Donations secured by Paystack
          </span>
          <span>Created by Joshua Onoja</span>
        </div>
      </div>
    </footer>
  );
}

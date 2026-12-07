import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="section">
          <div className="wrap" style={{ display: 'grid', gap: 24, justifyItems: 'start' }}>
            <p className="eyebrow">404</p>
            <h1 className="display-1">This page <em>isn&rsquo;t here.</em></h1>
            <p className="lede">It may have moved when we rebuilt the site.</p>
            <Link href="/" className="btn">Go to the home page <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

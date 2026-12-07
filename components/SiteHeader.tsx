'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Logo from '@/components/Logo';

const links = [
  { href: '/#how-we-help', label: 'How we help' },
  { href: '/our-people', label: 'Our people' },
  { href: '/newsletter', label: 'Newsletter' },
  { href: '/#questions', label: 'Questions' },
  { href: '/#contact', label: 'Contact' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="site-header">
      <div className="wrap">
        <div className="bar">
          <Logo priority />
          <nav className="nav" aria-label="Main">
            <div className="nav nav-links">
              {links.map((l) => (
                <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined}>{l.label}</Link>
              ))}
            </div>
            <Link href="/donate" className="btn btn-amber btn-sm">Donate <span className="arrow" aria-hidden="true">→</span></Link>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span className="burger" aria-hidden="true"><i /><i /></span>
              {open ? 'Close' : 'Menu'}
            </button>
          </nav>
        </div>
        {open && (
          <div id="mobile-menu" className="mobile-panel">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="mlink" onClick={() => setOpen(false)}>
                {l.label} <span aria-hidden="true">→</span>
              </Link>
            ))}
            <Link href="/donate" className="btn btn-amber" onClick={() => setOpen(false)}>Donate <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
        )}
      </div>
    </header>
  );
}

import type { Metadata, Viewport } from 'next';
import { Fraunces, Manrope } from 'next/font/google';
import { site } from '@/lib/site';
import './globals.css';

const display = Fraunces({
  subsets: ['latin'],
  axes: ['SOFT', 'opsz'],
  style: ['normal', 'italic'],
  variable: '--font-display-loaded',
  display: 'swap',
});
const body = Manrope({ subsets: ['latin'], variable: '--font-body-loaded', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | IVF support in Nigeria`, template: `%s | ${site.shortName}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, title: site.name, description: site.description, url: '/', images: [{ url: site.logo.src, width: site.logo.width, height: site.logo.height, alt: site.name }] },
  twitter: { card: 'summary' },
};

export const viewport: Viewport = { themeColor: '#fbf9f3', width: 'device-width', initialScale: 1 };

// Adds .js to <html> before paint so scroll-reveal never hides content when JS is off.
const bootstrap = `document.documentElement.classList.add('js');`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
        <style>{`:root{--font-display:var(--font-display-loaded),Georgia,serif;--font-body:var(--font-body-loaded),system-ui,sans-serif}`}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}

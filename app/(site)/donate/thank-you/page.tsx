import type { Metadata } from 'next';
import { Suspense } from 'react';
import Confirm from './Confirm';

export const metadata: Metadata = { title: 'Thank you', robots: { index: false } };

export default function ThankYouPage() {
  return (
    <section className="section">
      <div className="wrap wrap-narrow">
        <Suspense fallback={null}>
          <Confirm />
        </Suspense>
      </div>
    </section>
  );
}

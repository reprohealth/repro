import type { Metadata } from 'next';
import { Suspense } from 'react';
import Unsubscribe from './Unsubscribe';

export const metadata: Metadata = { title: 'Unsubscribe', robots: { index: false } };

export default function UnsubscribePage() {
  return (
    <section className="section">
      <div className="wrap wrap-narrow">
        <Suspense fallback={null}><Unsubscribe /></Suspense>
      </div>
    </section>
  );
}

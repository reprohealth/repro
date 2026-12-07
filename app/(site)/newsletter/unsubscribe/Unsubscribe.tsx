'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSubmit } from '@/components/useSubmit';

export default function Unsubscribe() {
  const token = useSearchParams().get('token');
  const { busy, status, post } = useSubmit();
  const done = status?.type === 'ok';

  if (!token) {
    return (
      <div style={{ display: 'grid', gap: 22, justifyItems: 'start' }}>
        <p className="eyebrow">Newsletter</p>
        <h1 className="display-2">Use the link in your email.</h1>
        <p className="lede">To unsubscribe, click &ldquo;Unsubscribe&rdquo; at the bottom of any letter we have sent you. Each link is unique to your address.</p>
        <Link href="/" className="btn btn-ghost">Back to home</Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 22, justifyItems: 'start' }}>
      <p className="eyebrow">Newsletter</p>
      <h1 className="display-2">{done ? <>You&rsquo;re unsubscribed. <em>Thank you for reading.</em></> : 'Stop receiving the Repro Health letter?'}</h1>
      <p className="lede">
        {done ? 'You will not receive further letters. If this was a mistake, you can subscribe again at any time.' : 'You can come back whenever you like.'}
      </p>
      <div aria-live="polite">{status && status.type !== 'ok' && <div className={`notice ${status.type}`}>{status.text}</div>}</div>
      {done ? (
        <Link href="/newsletter" className="btn btn-ghost">Resubscribe</Link>
      ) : (
        <button className="btn btn-ink" disabled={busy} onClick={() => post('/api/newsletter/unsubscribe', { token })}>
          {busy ? <span className="spinner" aria-hidden="true" /> : null} Yes, unsubscribe me
        </button>
      )}
    </div>
  );
}

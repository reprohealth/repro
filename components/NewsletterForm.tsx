'use client';

import Link from 'next/link';
import { useSubmit } from '@/components/useSubmit';

export default function NewsletterForm({ source, compact = false }: { source: string; compact?: boolean }) {
  const { busy, status, post } = useSubmit();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const result = await post('/api/newsletter/subscribe', { ...data, source });
    if (result) form.reset();
  }

  const id = `nl-${source}`;
  return (
    <form onSubmit={onSubmit} noValidate={false}>
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {compact ? (
        <div className="inline-form">
          <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
          <input id={`${id}-email`} className="input" type="email" name="email" required placeholder="you@example.com" autoComplete="email" />
          <button className="btn btn-ink" type="submit" disabled={busy}>
            {busy ? <span className="spinner" aria-hidden="true" /> : null} Subscribe
          </button>
        </div>
      ) : (
        <div className="form-grid">
          <div className="field">
            <label htmlFor={`${id}-name`}>First name <span className="opt">(optional)</span></label>
            <input id={`${id}-name`} className="input" name="name" autoComplete="given-name" maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor={`${id}-email`}>Email address</label>
            <input id={`${id}-email`} className="input" type="email" name="email" required autoComplete="email" placeholder="you@example.com" />
          </div>
          <button className="btn btn-block" type="submit" disabled={busy}>
            {busy ? <span className="spinner" aria-hidden="true" /> : null} Subscribe to the letter <span className="arrow" aria-hidden="true">→</span>
          </button>
          <p className="small muted" style={{ margin: 0 }}>
            Unsubscribe any time with one click. We never share your address. <Link className="text-link" href="/privacy">Privacy policy</Link>
          </p>
        </div>
      )}
      {compact && (
        <p className="small muted" style={{ margin: '10px 0 0' }}>
          Unsubscribe any time. See our <Link className="text-link" href="/privacy">privacy policy</Link>.
        </p>
      )}
      <div aria-live="polite" style={{ marginTop: status ? 14 : 0 }}>
        {status && <div className={`notice ${status.type}`}>{status.text}</div>}
      </div>
    </form>
  );
}

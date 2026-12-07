'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { naira } from '@/lib/format';

type State =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'pending'; message: string }
  | { kind: 'failed'; message: string }
  | { kind: 'ok'; name: string | null; amount: number; purpose: string; reference: string };

export default function Confirm() {
  const params = useSearchParams();
  const reference = params.get('reference') || params.get('trxref');
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    if (!reference) { setState({ kind: 'missing' }); return; }
    let cancelled = false;
    fetch(`/api/donate/verify/${encodeURIComponent(reference)}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d.success && d.pending) setState({ kind: 'pending', message: d.message });
        else if (d.success) setState({ kind: 'ok', name: d.donor_name, amount: d.amount_naira, purpose: d.purpose, reference });
        else setState({ kind: 'failed', message: d.message });
      })
      .catch(() => !cancelled && setState({ kind: 'failed', message: 'We could not reach the server to confirm your payment.' }));
    return () => { cancelled = true; };
  }, [reference]);

  if (state.kind === 'loading') {
    return (
      <div style={{ display: 'grid', gap: 20, justifyItems: 'start' }} aria-live="polite">
        <span className="pulse-dots" aria-hidden="true"><i /><i /><i /></span>
        <h1 className="display-2">Confirming your gift…</h1>
        <p className="lede">This usually takes a few seconds.</p>
      </div>
    );
  }

  if (state.kind === 'ok') {
    return (
      <div style={{ display: 'grid', gap: 36 }}>
        <div>
          <p className="eyebrow">Received with thanks</p>
          <h1 className="display-1">Thank you{state.name ? `, ${state.name.split(' ')[0]}` : ''}. <em>Truly.</em></h1>
          <p className="lede" style={{ marginTop: 24 }}>Your gift is on its way to a family who could not have done this alone. Paystack has emailed your receipt.</p>
        </div>
        <div className="ticket" style={{ maxWidth: 460 }}>
          <div className="ticket-top">
            <div className="to">Gift</div>
            <div className="amt">{naira(state.amount)}</div>
            <div className="to">Toward</div>
            <div className="purpose">{state.purpose}</div>
          </div>
          <div className="ticket-perf" aria-hidden="true" />
          <div className="ticket-bottom">
            <div className="row"><span>Reference</span><b>{state.reference}</b></div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/newsletter" className="btn">Follow the impact <span className="arrow" aria-hidden="true">→</span></Link>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
      </div>
    );
  }

  const copy = {
    missing: { title: 'No payment to confirm.', body: 'This page is shown after a gift through Paystack. If you meant to give, you can start again below.' },
    pending: { title: 'Your payment is processing.', body: state.kind === 'pending' ? state.message : '' },
    failed: { title: 'That payment did not go through.', body: state.kind === 'failed' ? state.message : '' },
  }[state.kind];

  return (
    <div style={{ display: 'grid', gap: 24, justifyItems: 'start' }}>
      <p className="eyebrow">Donation</p>
      <h1 className="display-2">{copy.title}</h1>
      <p className="lede">{copy.body}</p>
      {reference && <p className="small muted" style={{ margin: 0 }}>Reference: {reference}</p>}
      <Link href="/donate" className="btn">Try again <span className="arrow" aria-hidden="true">→</span></Link>
    </div>
  );
}

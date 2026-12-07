'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useSubmit } from '@/components/useSubmit';
import { naira } from '@/lib/format';
import { site } from '@/lib/site';

export default function DonateForm() {
  const [preset, setPreset] = useState<number | 'other'>(site.presetAmounts[2]);
  const [other, setOther] = useState('');
  const [purpose, setPurpose] = useState<string>(site.designations[0].value);
  const [name, setName] = useState('');
  const { busy, status, setStatus, post } = useSubmit();

  const amount = preset === 'other' ? Number(other.replace(/[^\d.]/g, '')) || 0 : preset;
  const designation = site.designations.find((d) => d.value === purpose) ?? site.designations[0];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (amount < 100) {
      setStatus({ type: 'err', text: 'Please choose an amount of at least ₦100.' });
      return;
    }
    const fd = new FormData(e.currentTarget);
    const result = await post('/api/donate/initialize', {
      name: fd.get('name'),
      email: fd.get('email'),
      amount,
      purpose,
      subscribe: fd.get('subscribe') === 'on',
    });
    if (result?.authorization_url) {
      setStatus({ type: 'info', text: 'Taking you to Paystack’s secure checkout…' });
      window.location.assign(result.authorization_url);
    }
  }

  return (
    <form className="donate-grid" onSubmit={onSubmit}>
      <div>
        <fieldset className="step step-first">
          <legend className="sr-only">Amount</legend>
          <div className="step-head"><span className="n">01</span><h2>Choose an amount</h2></div>
          <div className="chips">
            {site.presetAmounts.map((value) => (
              <label key={value} className="chip">
                <input type="radio" name="preset" checked={preset === value} onChange={() => setPreset(value)} />
                <span>{naira(value)}</span>
              </label>
            ))}
            <label className="chip">
              <input type="radio" name="preset" checked={preset === 'other'} onChange={() => setPreset('other')} />
              <span>Other</span>
            </label>
          </div>
          {preset === 'other' && (
            <div className="amount-other">
              <label htmlFor="amount-other" className="sr-only">Amount in naira</label>
              <span className="cur" aria-hidden="true">₦</span>
              <input id="amount-other" className="input" inputMode="numeric" autoFocus placeholder="Enter an amount"
                value={other} onChange={(e) => setOther(e.target.value)} />
            </div>
          )}
        </fieldset>

        <fieldset className="step">
          <legend className="sr-only">Where your gift goes</legend>
          <div className="step-head"><span className="n">02</span><h2>Where should it go?</h2></div>
          <div className="options">
            {site.designations.map((d) => (
              <label key={d.value} className="option">
                <input type="radio" name="purpose" value={d.value} checked={purpose === d.value} onChange={() => setPurpose(d.value)} />
                <span><b>{d.label}</b><small>{d.blurb}</small></span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="step">
          <div className="step-head"><span className="n">03</span><h2>Your details</h2></div>
          <div className="form-grid">
            <div className="form-grid two">
              <div className="field">
                <label htmlFor="d-name">Full name <span className="opt">(optional)</span></label>
                <input id="d-name" className="input" name="name" autoComplete="name" maxLength={120}
                  value={name} onChange={(e) => setName(e.target.value)} placeholder="Leave blank to give anonymously" />
              </div>
              <div className="field">
                <label htmlFor="d-email">Email for your receipt</label>
                <input id="d-email" className="input" type="email" name="email" required autoComplete="email" />
              </div>
            </div>
            <label className="check">
              <input type="checkbox" name="subscribe" defaultChecked />
              <span>Send me the Repro Health letter so I can see what my gift makes possible.</span>
            </label>
          </div>
        </div>
      </div>

      <aside className="ticket-wrap" aria-label="Gift summary">
        <div className="ticket">
          <div className="ticket-top">
            <div className="to">Your gift</div>
            <div className="amt" aria-live="polite">{amount >= 100 ? naira(amount) : '₦—'}</div>
            <div className="to">Toward</div>
            <div className="purpose">{designation.label}</div>
          </div>
          <div className="ticket-perf" aria-hidden="true" />
          <div className="ticket-bottom">
            <div className="row"><span>From</span><b>{name.trim() || 'Anonymous'}</b></div>
            <div className="row"><span>Pay with</span><b>Card · Bank · USSD · Transfer</b></div>
            <div style={{ marginTop: 12 }} aria-live="polite">
              {status && <div className={`notice ${status.type}`}>{status.text}</div>}
            </div>
            <button className="btn btn-amber btn-block" type="submit" disabled={busy} style={{ marginTop: 8 }}>
              {busy ? <span className="spinner" aria-hidden="true" /> : null}
              {amount >= 100 ? `Give ${naira(amount)}` : 'Give'} <span className="arrow" aria-hidden="true">→</span>
            </button>
            <p style={{ margin: '6px 0 0', textAlign: 'center' }}>Secured by Paystack. Your receipt arrives by email.</p>
            <p className="small" style={{ margin: 0, textAlign: 'center' }}>
              By giving you agree to our <Link className="text-link" href="/donation-policy">donation &amp; refund policy</Link>.
              See how we use your details in our <Link className="text-link" href="/privacy">privacy policy</Link>.
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}

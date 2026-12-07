import type { Metadata } from 'next';
import DonateForm from './DonateForm';

export const metadata: Metadata = {
  title: 'Donate',
  description: 'Fund IVF treatment grants, fertility education and counselling for families in Nigeria. Secure giving via Paystack.',
};

export default function DonatePage() {
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <p className="eyebrow">Give</p>
          <h1 className="display-1">Fund the <em>next cycle.</em></h1>
          <p className="lede">
            Every gift goes to treatment grants, education and counselling for families who could not otherwise reach fertility care.
            Payments are handled securely by Paystack, and we never see your card details.
          </p>
          <ul className="trust-row" aria-label="How your gift is protected">
            <li><Lock /> Encrypted checkout by Paystack</li>
            <li><Lock /> Card details never touch our servers</li>
            <li><Lock /> Every gift confirmed before it is recorded</li>
          </ul>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 'clamp(40px, 6vw, 72px)' }}>
        <div className="wrap">
          <DonateForm />
        </div>
      </section>
    </>
  );
}

function Lock() {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
      <path d="M4 7V5a4 4 0 1 1 8 0v2h.5A1.5 1.5 0 0 1 14 8.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5v-5A1.5 1.5 0 0 1 3.5 7H4Zm1.5 0h5V5a2.5 2.5 0 0 0-5 0v2Z" fill="currentColor" />
    </svg>
  );
}

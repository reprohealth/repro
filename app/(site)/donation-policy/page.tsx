import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { Email, WhoWeAre } from '@/components/LegalPage';
import { naira } from '@/lib/format';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Donation and refund policy',
  description: `How ${site.name} handles online donations, receipts and refund requests.`,
};

const sections = [
  { id: 'who-we-are', title: 'Who we are' },
  { id: 'how-gifts-are-used', title: 'How your gift is used' },
  { id: 'payments', title: 'How payments work' },
  { id: 'receipts', title: 'Receipts and confirmation' },
  { id: 'refunds', title: 'Refunds' },
  { id: 'how-to-request', title: 'How to request a refund' },
  { id: 'declining', title: 'Gifts we may decline or return' },
  { id: 'tax', title: 'Tax' },
  { id: 'recognition', title: 'Privacy and recognition' },
  { id: 'changes', title: 'Changes and contact' },
];

export default function DonationPolicyPage() {
  return (
    <LegalPage
      eyebrow="Giving"
      title={<>Donation and <em>refund policy.</em></>}
      intro="Thank you for considering a gift. This policy explains how online donations work, how we use them, and what to do if something goes wrong with a payment."
      sections={sections}
      related={{ href: '/privacy', label: 'Privacy policy' }}
    >
      <h2 id="who-we-are">1. Who we are</h2>
      <WhoWeAre />

      <h2 id="how-gifts-are-used">2. How your gift is used</h2>
      <p>
        Donations are voluntary gifts that fund our charitable work: IVF treatment grants, fertility education,
        counselling and awareness programmes for people in Nigeria who could not otherwise reach care.
      </p>
      <ul>
        <li>When you choose a cause (for example &ldquo;IVF treatment grants&rdquo;), we use your gift for that purpose.</li>
        <li>If you choose &ldquo;Where it is needed most&rdquo;, our team directs your gift to the most urgent need within our work.</li>
        <li>
          If a cause you chose becomes fully funded, or can no longer go ahead, we will use your gift for the closest
          similar purpose, or where it is needed most.
        </li>
        <li>A gift is not payment for goods or services, and does not entitle the donor or anyone else to receive a grant or support.</li>
      </ul>

      <h2 id="payments">3. How payments work</h2>
      <ul>
        <li>Online donations are processed securely by <strong>Paystack</strong>. You enter your payment details on Paystack&rsquo;s checkout; we never see or store your card or bank details.</li>
        <li>Donations are taken in Nigerian naira (NGN) by card, bank, USSD or bank transfer.</li>
        <li>The minimum online gift is {naira(100)}. For gifts above {naira(10_000_000)}, please contact us so we can help you give safely.</li>
        <li>
          Every online gift is a <strong>one-off payment</strong>. We do not set up recurring or automatic charges; you
          will never be charged again unless you choose to give again.
        </li>
        <li>Your bank or card issuer may apply its own charges; these are outside our control.</li>
      </ul>

      <h2 id="receipts">4. Receipts and confirmation</h2>
      <ul>
        <li>After a successful payment, Paystack emails a receipt to the address you entered, and our website shows a confirmation with your payment reference.</li>
        <li>We record a gift only after we have confirmed it directly with Paystack.</li>
        <li>Bank transfers can take a little longer to clear. You will receive your receipt once the payment is confirmed.</li>
        <li>
          If money left your account but you received no receipt or confirmation within 24 hours, email us at <Email />{' '}
          with the date, amount and the email address you used, and we will check it with Paystack.
        </li>
      </ul>

      <h2 id="refunds">5. Refunds</h2>
      <p>
        Because donations are gifts that we put to work quickly, they are generally <strong>non-refundable</strong>.
        We will, however, refund a donation in full when:
      </p>
      <ul>
        <li>you were charged more than once for the same gift (a duplicate payment);</li>
        <li>you were charged a different amount from the one you intended, for example because of a typing mistake;</li>
        <li>your card or account was used without your permission; or</li>
        <li>a technical error caused an incorrect charge.</li>
      </ul>
      <p>
        Please tell us within <strong>30 days</strong> of the payment. We will consider later requests case by case
        where we are still able to help.
      </p>
      <p>
        If your card or account was used without your permission, please also contact your bank immediately. We
        ask that you contact us before raising a chargeback, as we can usually resolve genuine errors faster directly.
      </p>

      <h2 id="how-to-request">6. How to request a refund</h2>
      <ol>
        <li>Email <Email /> with the subject &ldquo;Donation refund&rdquo;.</li>
        <li>Include the payment reference (shown on your receipt and confirmation page), the date, the amount, the email address used, and the reason.</li>
        <li>We will reply within 5 business days to confirm whether the refund is approved.</li>
        <li>
          Approved refunds are returned to the original payment method through Paystack, for the full amount you were
          charged. Depending on your bank, the money usually appears within 5 to 10 business days.
        </li>
      </ol>
      <p>We cannot refund to a different card, account or person.</p>

      <h2 id="declining">7. Gifts we may decline or return</h2>
      <p>
        To protect the people we serve and meet our legal obligations, we may decline or refund a donation if we
        believe it is linked to fraud, money laundering or other unlawful activity, or if accepting it would conflict
        with our mission or the law.
      </p>

      <h2 id="tax">8. Tax</h2>
      <p>
        We cannot guarantee that a donation is tax-deductible for you or your organisation. If tax relief matters to
        you, please speak to a tax adviser. If you need a written acknowledgement of your gift for your records,
        email us with your payment reference.
      </p>

      <h2 id="recognition">9. Privacy and recognition</h2>
      <ul>
        <li>You can give anonymously by leaving your name blank.</li>
        <li>We never publish a donor&rsquo;s name, amount or details without their permission.</li>
        <li>
          We use the information you give when donating as described in our <Link href="/privacy">privacy policy</Link>.
          We do not sell or share donor information.
        </li>
        <li>If you ticked the newsletter box, you can unsubscribe at any time using the link in any letter.</li>
      </ul>

      <h2 id="changes">10. Changes and contact</h2>
      <p>
        We may update this policy from time to time; the &ldquo;last updated&rdquo; date at the top will change. The
        version that applies to your gift is the one published on the date you gave.
      </p>
      <p>Questions about a donation: email <Email />.</p>
    </LegalPage>
  );
}

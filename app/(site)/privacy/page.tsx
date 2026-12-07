import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { Email, WhoWeAre } from '@/components/LegalPage';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: `How ${site.name} collects, uses and protects personal information.`,
};

const sections = [
  { id: 'who-we-are', title: 'Who we are' },
  { id: 'what-we-collect', title: 'What we collect' },
  { id: 'what-we-do-not-collect', title: 'What we do not collect' },
  { id: 'how-we-use-it', title: 'How we use it, and why we may' },
  { id: 'health-information', title: 'Health information' },
  { id: 'sharing', title: 'Who we share it with' },
  { id: 'transfers', title: 'Transfers outside Nigeria' },
  { id: 'retention', title: 'How long we keep it' },
  { id: 'security', title: 'How we protect it' },
  { id: 'cookies', title: 'Cookies' },
  { id: 'your-rights', title: 'Your rights' },
  { id: 'children', title: 'Children' },
  { id: 'changes', title: 'Changes to this policy' },
  { id: 'contact', title: 'Contact and complaints' },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title={<>Privacy <em>policy.</em></>}
      intro="People trust us with personal and often sensitive information. This policy explains, in plain language, what we collect, why, who helps us process it, and the choices and rights you have under the Nigeria Data Protection Act 2023."
      sections={sections}
      related={{ href: '/donation-policy', label: 'Donation and refund policy' }}
    >
      <h2 id="who-we-are">1. Who we are</h2>
      <WhoWeAre />
      <p>
        We are the data controller for the personal information described in this policy. This policy covers our
        website, online donations, our newsletter, and messages you send us by email or phone.
      </p>

      <h2 id="what-we-collect">2. What we collect</h2>
      <h3>When you donate</h3>
      <ul>
        <li>Your email address (so Paystack can send your receipt and we can match your gift).</li>
        <li>Your name, if you choose to give it. You can give anonymously by leaving it blank.</li>
        <li>The amount, the cause you chose, the date, and the payment reference and status.</li>
        <li>From Paystack, limited payment details: whether the payment succeeded, the amount, currency, payment method type (for example card or bank transfer) and the time it was paid.</li>
      </ul>
      <h3>When you subscribe to our newsletter</h3>
      <ul>
        <li>Your email address, and your first name if you give it.</li>
        <li>Where you signed up (for example the footer, the newsletter page or the donation form), and when you subscribed or unsubscribed.</li>
        <li>A record of which letters were sent to your address and whether delivery succeeded.</li>
      </ul>
      <h3>When you contact us</h3>
      <ul>
        <li>Whatever you choose to include in your email, message or call, such as your name, contact details and your situation. See <a href="#health-information">Health information</a> below.</li>
      </ul>
      <h3>When you visit the website</h3>
      <ul>
        <li>
          Your IP address, used briefly to protect our forms against abuse (for example, limiting repeated donation
          or sign-up attempts). It is deleted automatically within 48 hours.
        </li>
        <li>Standard technical logs kept for a short time by our hosting provider (such as the page requested, time and browser type) to keep the site running and secure.</li>
      </ul>

      <h2 id="what-we-do-not-collect">3. What we do not collect</h2>
      <ul>
        <li>
          <strong>We never see or store your card or bank details.</strong> Payments are entered on Paystack&rsquo;s secure
          checkout, and Paystack processes them under its own security certification and privacy policy.
        </li>
        <li>We do not use advertising, tracking or analytics cookies, and we do not build profiles of visitors.</li>
        <li>We do not sell, rent or trade personal information, and we do not share donor or subscriber lists with other organisations.</li>
      </ul>

      <h2 id="how-we-use-it">4. How we use it, and why we may</h2>
      <p>The law requires a lawful basis for each use of personal information. Ours are:</p>
      <ul>
        <li><strong>Processing your donation</strong>, confirming it and keeping accurate records: to carry out what you asked us to do, and to meet our legal and financial record-keeping obligations.</li>
        <li><strong>Sending the newsletter</strong>: your consent, which you can withdraw at any time with the unsubscribe link in every letter.</li>
        <li><strong>Replying to you and, if you ask, assessing you for support</strong>: your request, and your explicit consent for any health information you share.</li>
        <li><strong>Keeping the website and our records secure</strong>, and preventing fraud and abuse: our legitimate interest in protecting the organisation, our donors and the people we serve.</li>
      </ul>
      <p>We will not use your information for a new purpose that is incompatible with these without telling you first and, where needed, asking for your consent.</p>

      <h2 id="health-information">5. Health information</h2>
      <p>
        Our website does not ask for health information. But if you contact us about fertility treatment or a grant,
        you may choose to tell us about your health, your fertility history or your finances. The law treats health
        information as <strong>sensitive personal data</strong>, and so do we:
      </p>
      <ul>
        <li>We only use it to respond to you and, if you ask us to, to assess and provide support.</li>
        <li>We only collect what we need, and we ask for your explicit consent before relying on it.</li>
        <li>Only the team members who need it to help you can see it.</li>
        <li>We will not share it with a clinic, counsellor or anyone else without your permission, unless the law requires it.</li>
        <li>We will never publish your story, name or photo without your separate, written consent.</li>
      </ul>

      <h2 id="sharing">6. Who we share it with</h2>
      <p>We use a small number of trusted service providers who process information on our behalf and only on our instructions:</p>
      <ul>
        <li><strong>Paystack</strong> (payment processing): to take and confirm your donation and send your receipt.</li>
        <li><strong>Supabase</strong> (secure database hosting): stores donation, subscriber and website records.</li>
        <li><strong>Resend</strong> (email delivery): sends our newsletter to subscribers.</li>
        <li><strong>Vercel</strong> (website hosting): serves the website and keeps short-lived technical logs.</li>
      </ul>
      <p>
        We may also disclose information if the law requires it (for example, to a regulator or court), or to protect
        the rights, safety or property of the organisation, the people we serve or others. We do not share personal
        information for anyone else&rsquo;s marketing.
      </p>

      <h2 id="transfers">7. Transfers outside Nigeria</h2>
      <p>
        Some of our service providers store or process information outside Nigeria, including in the United Kingdom,
        the European Union and the United States. Where this happens, we rely on the safeguards permitted under the
        Nigeria Data Protection Act 2023, such as the provider&rsquo;s contractual data protection commitments and the
        data protection laws of the country concerned.
      </p>

      <h2 id="retention">8. How long we keep it</h2>
      <ul>
        <li><strong>Donation records</strong>: six years after the end of the financial year in which you gave, to meet financial and tax record-keeping requirements.</li>
        <li><strong>Newsletter subscription</strong>: while you are subscribed. If you unsubscribe, we keep only your email address and the date, so we never email you again by mistake. Ask us and we will delete that too.</li>
        <li><strong>Newsletter delivery records</strong>: up to two years.</li>
        <li><strong>Messages you send us</strong>: up to two years after our last contact with you, or longer only while you are receiving support from us or if the law requires it.</li>
        <li><strong>IP addresses used for security</strong>: deleted automatically within 48 hours.</li>
      </ul>
      <p>When information is no longer needed, we delete it or make it anonymous.</p>

      <h2 id="security">9. How we protect it</h2>
      <ul>
        <li>All connections to the website are encrypted (HTTPS), and our database is encrypted at rest by our hosting provider.</li>
        <li>Only named team members with individual, password-protected accounts can access donor and subscriber records, and access is removed when someone leaves.</li>
        <li>Our systems limit repeated sign-in and form attempts, and every donation is confirmed directly with Paystack before it is recorded.</li>
        <li>Card payments are handled entirely by Paystack, which is certified to the PCI DSS card security standard.</li>
      </ul>
      <p>
        No system is perfectly secure. If a breach ever puts your information at risk, we will act quickly to contain
        it, notify the Nigeria Data Protection Commission as required, and tell you if it is likely to affect you.
      </p>

      <h2 id="cookies">10. Cookies</h2>
      <p>
        Our public pages do not set cookies. The only cookies we use are strictly necessary ones that keep our own
        team signed in to the private admin area. When you pay, you are taken to Paystack&rsquo;s checkout, which may use
        its own cookies under Paystack&rsquo;s policies.
      </p>

      <h2 id="your-rights">11. Your rights</h2>
      <p>Under the Nigeria Data Protection Act 2023 you have the right to:</p>
      <ul>
        <li>be told how your information is used (this policy);</li>
        <li>get a copy of the personal information we hold about you;</li>
        <li>have inaccurate information corrected;</li>
        <li>have your information deleted, where we have no legal reason to keep it;</li>
        <li>restrict or object to how we use it, including objecting to our newsletter at any time;</li>
        <li>receive your information in a commonly used format, or have it sent to another organisation;</li>
        <li>withdraw your consent at any time. This does not affect anything we did before you withdrew it.</li>
      </ul>
      <p>
        To use any of these rights, email <Email />. We may need to confirm your identity first. We will respond within
        30 days, and there is no charge. To stop the newsletter, simply use the unsubscribe link in any letter.
      </p>

      <h2 id="children">12. Children</h2>
      <p>
        Our website, donations and newsletter are intended for adults. We do not knowingly collect personal information
        from anyone under 18. If you believe a child has given us their information, contact us and we will delete it.
      </p>

      <h2 id="changes">13. Changes to this policy</h2>
      <p>
        We may update this policy when our work or the law changes. The &ldquo;last updated&rdquo; date at the top will
        change, and if the changes are significant we will tell subscribers in our newsletter.
      </p>

      <h2 id="contact">14. Contact and complaints</h2>
      <p>
        Questions or concerns about your information: email <Email />. We will try to resolve any concern directly.
        You also have the right to complain to the{' '}
        <a href="https://ndpc.gov.ng" target="_blank" rel="noopener noreferrer">Nigeria Data Protection Commission</a>.
      </p>
      <p>
        For how donations are handled, see our <Link href="/donation-policy">donation and refund policy</Link>.
      </p>
    </LegalPage>
  );
}

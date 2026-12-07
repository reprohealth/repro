/**
 * Everything the organisation might want to change without touching layout code.
 * Empty strings are hidden on the site, so leave a field blank rather than inventing a value.
 */
export const site = {
  name: 'Repro Health & Wellness Foundation',
  shortName: 'Repro Health',
  tagline: 'Restoring Hope. Nurturing Life.',
  description:
    'Repro Health & Wellness Foundation is a Nigerian NGO providing IVF treatment grants, fertility education, counselling and clinic referrals for couples who cannot afford care.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',

  logo: { src: '/logo.png', width: 340, height: 142 },

  /**
   * Hero photo. Drop the file in /public/images (e.g. public/images/hero.jpg, ~1600px wide)
   * and set src to '/images/hero.jpg'. While blank, a brand illustration is shown instead.
   * The founder's photo is uploaded from /admin -> People.
   */
  heroImage: { src: '', alt: '' } as { src: string; alt: string },

  // TODO(client): confirm real contact details. Blank values are not rendered.
  contact: {
    email: 'hello@reprohealth.org',
    phone: '',
    address: '',
  } as { email: string; phone: string; address: string },
  /**
   * Used by /privacy and /donation-policy. TODO(client): set the exact name on the CAC
   * certificate, the registration number and registered address. Blank values are not rendered.
   */
  legal: {
    registeredName: 'Repro Health & Wellness Foundation',
    registrationNumber: '',
    registeredAddress: '',
    privacyEmail: '', // falls back to contact.email
    policiesUpdated: '2026-12-05', // change whenever either policy text changes
  } as { registeredName: string; registrationNumber: string; registeredAddress: string; privacyEmail: string; policiesUpdated: string },
  social: {
    instagram: '',
    facebook: '',
    x: '',
    linkedin: '',
  } as Record<'instagram' | 'facebook' | 'x' | 'linkedin', string>,

  // Donation designations. `value` is stored in donations.payment_purpose.
  designations: [
    { value: 'General Fund', label: 'Where it is needed most', blurb: 'Lets the team direct your gift to the most urgent need.' },
    { value: 'IVF Treatment Grants', label: 'IVF treatment grants', blurb: 'Direct help toward the cost of a treatment cycle.' },
    { value: 'Fertility Education', label: 'Fertility education', blurb: 'Free workshops, webinars and plain-language resources.' },
    { value: 'Counseling Services', label: 'Counselling', blurb: 'Emotional support for individuals and couples.' },
    { value: 'Awareness Programs', label: 'Awareness outreach', blurb: 'Community programmes on reproductive health.' },
  ],
  presetAmounts: [5000, 10000, 25000, 50000, 100000],
} as const;

export type Designation = (typeof site.designations)[number]['value'];
export const designationValues = site.designations.map((d) => d.value) as readonly string[];

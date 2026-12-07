import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/our-people', '/donate', '/newsletter', '/privacy', '/donation-policy'].map((path) => ({ url: `${site.url}${path}`, changeFrequency: 'monthly' }));
}

import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/lib/site';

/** The organisation's logo, linking home. Height is set in CSS (.logo img). */
export default function Logo({ priority = false, className = '' }: { priority?: boolean; className?: string }) {
  return (
    <Link href="/" className={`logo ${className}`}>
      <Image
        src={site.logo.src}
        width={site.logo.width}
        height={site.logo.height}
        alt={`${site.name}, home`}
        priority={priority}
        unoptimized
      />
    </Link>
  );
}

import { initials } from '@/lib/people-types';

/** Photo if there is one, otherwise a monogram on the brand dot texture. */
export default function Portrait({ name, src, className = '' }: { name: string; src: string | null; className?: string }) {
  return (
    <div className={`portrait ${className}`}>
      {src ? (
        // Plain <img> so admins can paste any https image URL without next.config changes.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`Portrait of ${name}`} loading="lazy" decoding="async" />
      ) : (
        <span className="mono" aria-hidden="true">{initials(name)}</span>
      )}
    </div>
  );
}

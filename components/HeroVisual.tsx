import Image from 'next/image';
import { site } from '@/lib/site';

/**
 * Arched frame on the right of the hero. Shows site.heroImage when one is set;
 * until then, a brand illustration (sun arc + growing leaves) so the page never looks unfinished.
 */
export default function HeroVisual() {
  const { src, alt } = site.heroImage;
  return (
    <figure className="hero-visual">
      <div className={`hero-frame${src ? '' : ' is-art'}`}>
        {src ? (
          <Image src={src} alt={alt} fill priority sizes="(min-width: 1000px) 44vw, 92vw" style={{ objectFit: 'cover' }} />
        ) : (
          <HeroArt />
        )}
      </div>
      <figcaption className="hero-stat">
        <strong>1 in 5</strong>
        <span>Nigerian couples who need IVF ever begin treatment. Cost stops most of the rest.</span>
      </figcaption>
    </figure>
  );
}

function HeroArt() {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24432c" />
          <stop offset="1" stopColor="#16291b" />
        </linearGradient>
        <linearGradient id="ha-arc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6b45a" />
          <stop offset=".55" stopColor="#d9d94a" />
          <stop offset="1" stopColor="#a6d63a" />
        </linearGradient>
        <linearGradient id="ha-hill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9e15a" />
          <stop offset="1" stopColor="#8fc43a" />
        </linearGradient>
        <pattern id="ha-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#ffffff" opacity=".08" />
        </pattern>
      </defs>
      <rect width="400" height="500" fill="url(#ha-sky)" />
      <rect width="400" height="500" fill="url(#ha-dots)" />
      <circle cx="200" cy="250" r="150" fill="none" stroke="url(#ha-arc)" strokeWidth="26" strokeLinecap="round"
        strokeDasharray="700 300" transform="rotate(150 200 250)" opacity=".95" />
      <circle cx="200" cy="250" r="112" fill="#ffffff" opacity=".04" />
      {/* stem + leaves */}
      <g className="ha-plant">
        <path d="M200 372 C 198 320, 206 280, 214 236" stroke="#e9f3d6" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M214 236 C 214 186, 250 150, 292 140 C 292 190, 262 226, 214 236 Z" fill="#cfe58a" />
        <path d="M206 296 C 170 296, 140 272, 130 236 C 168 232, 198 256, 206 296 Z" fill="#a7d34a" />
        <path d="M209 268 C 236 252, 270 254, 296 274 C 270 296, 232 292, 209 268 Z" fill="#e2eebf" />
      </g>
      <path d="M0 410 C 90 360, 190 372, 260 400 C 320 424, 360 420, 400 402 L400 500 L0 500 Z" fill="url(#ha-hill)" />
      <path d="M0 448 C 110 410, 220 430, 300 452 C 340 462, 372 462, 400 456 L400 500 L0 500 Z" fill="#6fa832" opacity=".85" />
    </svg>
  );
}

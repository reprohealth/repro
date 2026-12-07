import { NextResponse } from 'next/server';

export const ok = (data: Record<string, unknown> = {}, status = 200) =>
  NextResponse.json({ success: true, ...data }, { status });

export const fail = (message: string, status = 400) =>
  NextResponse.json({ success: false, message }, { status });

export const tooMany = () => fail('Too many attempts. Please wait a few minutes and try again.', 429);

export function validEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed || null;
}

/** Reads a JSON body without throwing on empty/invalid input. Bodies over ~100 KB are ignored. */
export async function readJson(request: Request, maxBytes = 100_000): Promise<Record<string, unknown>> {
  try {
    const text = await request.text();
    if (text.length > maxBytes) return {};
    const body = JSON.parse(text);
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** On Vercel these headers are set by the platform, not the client. */
export function clientIp(request: Request) {
  return (
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

export function siteOrigin(request: Request) {
  return (process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin).replace(/\/$/, '');
}

/**
 * Rejects cross-site POST/PUT/PATCH/DELETE. Browsers always send Origin on these, so a
 * missing or foreign Origin means the request did not come from our own pages (CSRF guard).
 */
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const allowed = new Set([new URL(request.url).origin]);
  if (process.env.NEXT_PUBLIC_SITE_URL) allowed.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (host) allowed.add(`${new URL(request.url).protocol}//${host}`);
  return allowed.has(origin);
}

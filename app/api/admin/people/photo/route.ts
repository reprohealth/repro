import { randomUUID } from 'node:crypto';
import { adminRoute } from '@/lib/admin-api';
import { fail, ok } from '@/lib/http';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 2 * 1024 * 1024; // Also under Vercel's 4.5 MB request limit.

/** Identify the image from its first bytes; the browser-supplied MIME type is not trusted. */
function sniff(bytes: Uint8Array): { ext: string; type: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return { ext: 'png', type: 'image/png' };
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

export const POST = adminRoute('people photo', async (request) => {
  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return fail('Choose an image to upload.');
  if (file.size > MAX_BYTES) return fail('Images must be under 2 MB. Try resizing it to about 1200px wide.');

  const buffer = await file.arrayBuffer();
  const kind = sniff(new Uint8Array(buffer.slice(0, 16)));
  if (!kind) return fail('Use a JPG, PNG or WebP image.');

  const supabase = getSupabaseAdmin();
  const path = `${randomUUID()}.${kind.ext}`;
  const { error } = await supabase.storage.from('people').upload(path, buffer, {
    contentType: kind.type,
    cacheControl: '31536000',
  });
  if (error) throw error;
  const { data } = supabase.storage.from('people').getPublicUrl(path);
  return ok({ url: data.publicUrl });
});

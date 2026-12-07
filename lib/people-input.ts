import { cleanText } from '@/lib/http';
import type { PersonGroup } from '@/lib/people-types';

const groups: PersonGroup[] = ['founder', 'board', 'team', 'advisor'];

function httpsUrl(value: unknown) {
  const text = cleanText(value, 500);
  if (!text) return null;
  try {
    const url = new URL(text);
    return url.protocol === 'https:' ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Validates the admin People form. Returns either the row to save or an error message. */
export function parsePerson(body: Record<string, unknown>) {
  const full_name = cleanText(body.full_name, 120);
  const role = cleanText(body.role, 120);
  if (!full_name || full_name.length < 2) return { error: 'Name is required.' } as const;
  if (!role || role.length < 2) return { error: 'Role is required.' } as const;
  const person_group = groups.includes(body.person_group as PersonGroup) ? (body.person_group as PersonGroup) : 'board';
  return {
    row: {
      full_name,
      role,
      person_group,
      bio: cleanText(body.bio, 3000),
      photo_url: httpsUrl(body.photo_url),
      linkedin_url: httpsUrl(body.linkedin_url),
      sort_order: Number.isFinite(Number(body.sort_order)) ? Math.round(Number(body.sort_order)) : 100,
      is_published: body.is_published !== false,
      updated_at: new Date().toISOString(),
    },
  } as const;
}

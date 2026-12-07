/** Shared by server pages and client components (no server imports here). */
export type PersonGroup = 'founder' | 'board' | 'team' | 'advisor';

export type Person = {
  id: string;
  full_name: string;
  role: string;
  person_group: PersonGroup;
  bio: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  sort_order: number;
  is_published: boolean;
};

export const groupLabels: Record<PersonGroup, string> = {
  founder: 'Founder',
  board: 'Board of Trustees',
  team: 'Team',
  advisor: 'Advisors',
};

export const groupOrder: PersonGroup[] = ['founder', 'board', 'team', 'advisor'];

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

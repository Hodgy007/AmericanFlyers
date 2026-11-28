// The pro teams' crests: a small transparent picture per team in public/images/teams/<slug>.webp, shown before the
// team name in standings, results and the riders list. Only slugs in TEAM_ART are ever requested, so a missing
// crest is never a 404 and the UI looks as it did before the art existed (the set is written by
// `npm run teamart:sync`, which looks at the folder).

import { TEAMS, type Team } from './peloton';
import { TEAM_ART } from './teamArtFiles';

/** The file name stem for a team: its short name lowercased, anything else than letters and digits as dashes. */
export const teamSlug = (short: string): string => short.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const find = (nameOrShort: string): Team | undefined => TEAMS.find((t) => t.name === nameOrShort || t.short === nameOrShort);

/** Where a team's crest is served from, or null when it has none (given the team's full name or its short name). */
export function teamCrestUrl(nameOrShort: string, available: ReadonlySet<string> = TEAM_ART): string | null {
  const team = find(nameOrShort);
  if (!team) return null;
  const slug = teamSlug(team.short);
  return available.has(slug) ? `/images/teams/${slug}.webp` : null;
}

/**
 * A small crest to put before a team's name, or null if there is none. Decorative (alt=""), it removes itself if
 * the file can't load. Size comes from `.team-crest` in style.css.
 */
export function teamCrest(nameOrShort: string): HTMLImageElement | null {
  const url = teamCrestUrl(nameOrShort);
  if (!url) return null;
  const img = document.createElement('img');
  img.className = 'team-crest';
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('error', () => img.remove());
  img.src = url;
  return img;
}

/** Same, for a team given as an index into TEAMS (-1 for you: no crest). */
export const teamCrestAt = (index: number): HTMLImageElement | null => (TEAMS[index] ? teamCrest(TEAMS[index].name) : null);

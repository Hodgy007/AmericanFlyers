// Achievement badge art: a transparent picture per achievement in public/images/badges/<slug>.webp laid over its
// emoji icon, which stays as the fallback. Only slugs in BADGE_ART are ever requested, so a missing picture is
// never a 404 and everything looks as before while the set is empty (written by `npm run badges:sync`).

import { BADGE_ART } from './badgeArtFiles';

/** The file name stem for an achievement: its name lowercased, runs of anything but letters and digits as one dash. */
export const badgeSlug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Where an achievement's badge picture is served from, or null when it has none. */
export function badgeUrl(name: string, available: ReadonlySet<string> = BADGE_ART): string | null {
  const slug = badgeSlug(name);
  return available.has(slug) ? `/images/badges/${slug}.webp` : null;
}

/**
 * Lays the achievement's badge over `host` (position: relative, a fixed size, overflow hidden; see `.badge-art` in
 * style.css). Decorative (alt=""): the name is always beside it. The host gets `has-badge-art` once it loads (which
 * hides the emoji); if it can't load the image removes itself and the emoji stays. Greyed badges stay greyed: the
 * host's own CSS filter covers the image.
 */
export function attachBadge(host: HTMLElement, name: string): void {
  const url = badgeUrl(name);
  if (!url) return;
  const img = document.createElement('img');
  img.className = 'badge-img';
  img.alt = '';
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('load', () => host.classList.add('has-badge-art'));
  img.addEventListener('error', () => img.remove());
  img.src = url;
  host.append(img);
}

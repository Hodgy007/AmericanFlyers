import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TEAMS, teamKit, teamStyle } from '../../src/peloton';
import { teamCrestUrl, teamSlug } from '../../src/teamArt';
import { TEAM_ART } from '../../src/teamArtFiles';
import { badgeSlug, badgeUrl } from '../../src/badgeArt';
import { BADGE_ART } from '../../src/badgeArtFiles';
import { achievements } from '../../src/cloud/achievements';

describe('team crests', () => {
  it('slugs the short names', () => {
    expect(TEAMS.map((t) => teamSlug(t.short))).toEqual(['emigrates', 'plasma', 'ineptos', 'quick-slip', 'little-trek', 'ez', 'red-mule', 'moviestar', 'groupie', 'coffeedis', 'alpaca', 'vicarious']);
  });

  it('finds a crest by full or short name only when the file is in the set', () => {
    const have = new Set(['red-mule']);
    expect(teamCrestUrl('Red Mule', have)).toBe('/images/teams/red-mule.webp');
    expect(teamCrestUrl('Red Mule–BORE–hanggrohe', have)).toBe('/images/teams/red-mule.webp');
    expect(teamCrestUrl('Plasma', have)).toBeNull();
    expect(teamCrestUrl('Nobody', have)).toBeNull();
    expect(teamCrestUrl('Plasma', new Set())).toBeNull();
  });

  it('only lists crests that ship', () => {
    for (const slug of TEAM_ART) expect(existsSync(`public/images/teams/${slug}.webp`), slug).toBe(true);
  });
});

describe('team kits', () => {
  it('gives every team a two-colour kit and a jersey design, with a distinct kit each', () => {
    const seen = new Set<string>();
    for (const t of TEAMS) {
      expect(t.kit, t.name).toHaveLength(2);
      for (const c of t.kit) expect(c).toMatch(/^#[0-9a-f]{6}$/i);
      seen.add(t.kit.join('|'));
    }
    expect(seen.size).toBe(TEAMS.length);
  });

  it('puts the jersey colour on the rider model’s torso slot, and shares one style object per team', () => {
    const t = TEAMS[1];
    expect(teamKit(t)).toEqual([t.kit[1], t.kit[0]]);
    expect(teamKit(t)).toBe(teamKit(t));
    expect(teamStyle(t)).toBe(teamStyle(t));
    expect(teamStyle(t).pattern).toBe(t.pattern);
  });
});

describe('badge art', () => {
  it('slugs an achievement name', () => {
    expect(badgeSlug('First pedal strokes')).toBe('first-pedal-strokes');
    expect(badgeSlug('Route 66 time-trial')).toBe('route-66-time-trial');
  });

  it('serves a badge only when it is in the set', () => {
    expect(badgeUrl('First pedal strokes', new Set(['first-pedal-strokes']))).toBe('/images/badges/first-pedal-strokes.webp');
    expect(badgeUrl('First pedal strokes', new Set())).toBeNull();
  });

  it('gives every achievement its own slug, and only lists badges that ship', () => {
    const list = achievements([], [], 70);
    const slugs = list.map((a) => badgeSlug(a.name));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of BADGE_ART) {
      expect(slugs).toContain(slug);
      expect(existsSync(`public/images/badges/${slug}.webp`), slug).toBe(true);
    }
  });
});

import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MUSIC_FILES } from '../../src/musicFiles';
import { climbMix, hasRecordedMusic, hz, musicUrl, THEME_BARS, THEME_FORM, useRecorded } from '../../src/music';

describe('the theme tune', () => {
  it('runs 28 bars, in four-bar sections from the intro to the close', () => {
    expect(THEME_BARS).toBe(28);
    expect(THEME_FORM.map((s) => s.bar)).toEqual([0, 4, 12, 20, 24]);
    expect(THEME_FORM.map((s) => s.section)).toEqual(['intro', 'verse', 'chorus', 'turnaround', 'close']);
    for (const { bar } of THEME_FORM) expect(bar % 4).toBe(0);
  });

  it('tunes A4 and transposes around it', () => {
    expect(hz(69)).toBeCloseTo(440, 6);
    expect(hz(57)).toBeCloseTo(220, 6);
    expect(hz(81)).toBeCloseTo(880, 6);
  });
});
describe('recorded music', () => {
  const files = new Set(['theme']);

  it('plays a recording only when it is chosen and the file exists', () => {
    expect(useRecorded('recorded', 'theme', files)).toBe(true);
    expect(useRecorded('recorded', 'ride', files)).toBe(false); // no ride.mp3: the synthesised score
    expect(useRecorded('synth', 'theme', files)).toBe(false);
    expect(useRecorded('recorded', 'theme', new Set())).toBe(false);
    expect(hasRecordedMusic(new Set())).toBe(false);
    expect(hasRecordedMusic(files)).toBe(true);
  });

  it('lowers a recording a little on a climb, never below 70%', () => {
    expect(climbMix(0)).toBe(1);
    expect(climbMix(1)).toBeCloseTo(0.7, 6);
    expect(climbMix(5)).toBeCloseTo(0.7, 6);
    expect(climbMix(-1)).toBe(1);
    expect(climbMix(0.5)).toBeLessThan(climbMix(0.2));
  });

  it('serves the tracks from public/audio/music, and only ships what it lists', () => {
    expect(musicUrl('theme')).toBe('/audio/music/theme.mp3');
    expect(musicUrl('ride')).toBe('/audio/music/ride.mp3');
    for (const piece of MUSIC_FILES) expect(existsSync(`public${musicUrl(piece as 'theme' | 'ride')}`), piece).toBe(true);
  });
});

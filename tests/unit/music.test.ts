import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MUSIC_FILES } from '../../src/musicFiles';
import { climbMix, hasRecordedMusic, hz, LOOP_XF_S, loopRegion, musicUrl, THEME_BARS, THEME_FORM, useRecorded } from '../../src/music';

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

describe('looping a recording', () => {
  const RATE = 8000;
  /** A tone at `level` for `seconds`, with `lead` seconds of silence first and a linear fade over the last `fade` seconds. */
  const track = (seconds: number, o: { lead?: number; fade?: number; level?: number } = {}) => {
    const { lead = 0, fade = 0, level = 0.5 } = o;
    const data = new Float32Array(Math.round(seconds * RATE));
    for (let i = 0; i < data.length; i++) {
      const t = i / RATE;
      const env = t < lead ? 0 : fade > 0 && t > seconds - fade ? Math.max(0, (seconds - t) / fade) : 1;
      data[i] = level * env * Math.sin(2 * Math.PI * 220 * t);
    }
    return data;
  };

  it('loops the whole of a track that plays to its last sample', () => {
    const r = loopRegion([track(60)], RATE);
    expect(r.start).toBe(0);
    expect(r.end).toBeCloseTo(60, 1);
  });

  it('leaves out a fade-out at the end, so the crossfade replaces it', () => {
    const r = loopRegion([track(60, { fade: 3 })], RATE);
    expect(r.end).toBeGreaterThan(57);
    expect(r.end).toBeLessThan(59.2); // 30% of the level is reached 0.9 s into the fade's last 3 s
  });

  it('skips a near-silent lead-in (an encoder’s priming)', () => {
    const r = loopRegion([track(60, { lead: 0.05 })], RATE);
    expect(r.start).toBeCloseTo(0.05, 2);
  });

  it('falls back to the whole buffer for silence or a clip too short to crossfade', () => {
    expect(loopRegion([new Float32Array(RATE * 20)], RATE)).toEqual({ start: 0, end: 20 });
    const short = loopRegion([track(LOOP_XF_S * 3)], RATE);
    expect(short).toEqual({ start: 0, end: LOOP_XF_S * 3 });
  });
});

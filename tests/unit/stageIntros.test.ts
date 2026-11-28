import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STAGES } from '../../src/stages';
import { introWanted } from '../../src/stageIntroUi';
import { STAGE_INTROS, stageIntroUrl } from '../../src/stageIntros';

const ctx = { enabled: true, reducedMotion: false, small: false };
const has = new Set(['stelvio']);

describe('stage intro clips', () => {
  it('plays for a stage that has one, once', () => {
    expect(introWanted('stelvio', ctx, has, () => false)).toBe(true);
    expect(introWanted('stelvio', ctx, has, () => true)).toBe(false);
  });

  it('never plays without a clip, with the setting off, or with reduced motion', () => {
    expect(introWanted('ventoux', ctx, has, () => false)).toBe(false);
    expect(introWanted('stelvio', { ...ctx, enabled: false }, has, () => false)).toBe(false);
    expect(introWanted('stelvio', { ...ctx, reducedMotion: true }, has, () => false)).toBe(false);
  });

  it('names the full and the small clip', () => {
    expect(stageIntroUrl('stelvio')).toBe('/video/intros/stelvio.mp4');
    expect(stageIntroUrl('stelvio', true)).toBe('/video/intros/stelvio-480.mp4');
  });

  it('lists only real stages whose files are shipped', () => {
    const ids = new Set(STAGES.map((s) => s.id));
    for (const id of STAGE_INTROS) {
      expect(ids.has(id), id).toBe(true);
      expect(existsSync(`public${stageIntroUrl(id)}`), id).toBe(true);
      expect(existsSync(`public${stageIntroUrl(id, true)}`), `${id} small`).toBe(true);
    }
  });
});

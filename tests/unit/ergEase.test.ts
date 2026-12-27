// When ERG lets go (src/workouts/ergEase.ts): pausing, stopping, a collapsed cadence and the way back.
import { describe, expect, it } from 'vitest';
import { EASY_WATTS, ErgEase, LOW_SHARE, easingText, type EaseInput } from '../../src/workouts/ergEase';

/** A rider turning the pedals. */
const riding: EaseInput = { paused: false, power: 200, cadence: 90, dt: 1 };

/** `n` one-second updates with the same readings; returns the last share. */
function run(e: ErgEase, n: number, o: Partial<EaseInput> = {}): number {
  let share = NaN;
  for (let i = 0; i < n; i++) share = e.update({ ...riding, ...o });
  return share;
}
const still = { power: 0, cadence: 0 };

describe('ErgEase first update', () => {
  it('holds the whole target when the rider is already pedalling', () => {
    const e = new ErgEase();
    expect(run(e, 1, { dt: 0 })).toBe(1);
    expect(e.state).toBe('full');
    expect(e.apply(250)).toBe(250);
  });
  it('is stopped at once when the rider is not, and builds back over 10 s', () => {
    const e = new ErgEase();
    expect(run(e, 1, { ...still, dt: 0 })).toBe(0);
    expect(e.state).toBe('stopped');
    expect(e.apply(250)).toBe(EASY_WATTS);
    run(e, 9);
    expect(e.state).toBe('returning');
    expect(run(e, 1)).toBe(1);
    expect(e.state).toBe('full');
  });
  it('starts afresh after reset', () => {
    const e = new ErgEase();
    run(e, 1);
    e.reset();
    expect(run(e, 1, still)).toBe(0);
    expect(e.state).toBe('stopped');
  });
});

describe('ErgEase pause', () => {
  it('releases at once, and ramps back when pedalling resumes', () => {
    const e = new ErgEase();
    run(e, 3);
    expect(run(e, 1, { paused: true })).toBe(0);
    expect(e.state).toBe('paused');
    expect(e.apply(250)).toBe(50);
    expect(run(e, 1)).toBeCloseTo(0.1, 10);
    expect(e.state).toBe('returning');
    expect(e.apply(250)).toBe(70);
    run(e, 4);
    expect(e.apply(250)).toBe(150);
    run(e, 5);
    expect(e.state).toBe('full');
    expect(e.apply(250)).toBe(250);
  });
  it('waits as stopped when resumed without pedalling', () => {
    const e = new ErgEase();
    run(e, 3);
    run(e, 1, { paused: true });
    expect(run(e, 1, still)).toBe(0);
    expect(e.state).toBe('stopped');
  });
});

describe('ErgEase stop', () => {
  it('releases after 2 s with no power and no cadence', () => {
    const e = new ErgEase();
    run(e, 3);
    expect(run(e, 1, still)).toBe(1);
    expect(e.state).toBe('full');
    expect(run(e, 1, still)).toBe(0);
    expect(e.state).toBe('stopped');
  });
  it('ignores a single empty reading', () => {
    const e = new ErgEase();
    run(e, 3);
    run(e, 1, still);
    run(e, 1);
    expect(run(e, 1, still)).toBe(1);
  });
});

describe('ErgEase collapsed cadence', () => {
  it('eases to the floor after 3 s, and comes back once the legs have spun up for 2 s', () => {
    const e = new ErgEase();
    run(e, 3);
    expect(run(e, 2, { cadence: 30 })).toBe(1);
    expect(run(e, 1, { cadence: 30 })).toBe(0.75);
    expect(e.state).toBe('low-cadence');
    expect(run(e, 5, { cadence: 30 })).toBe(LOW_SHARE);
    expect(e.apply(250)).toBe(150);
    // Better than the low mark but not by the margin: held.
    expect(run(e, 5, { cadence: 50 })).toBe(LOW_SHARE);
    expect(e.state).toBe('low-cadence');
    run(e, 1, { cadence: 60 });
    expect(e.state).toBe('low-cadence');
    run(e, 1, { cadence: 60 });
    expect(e.state).toBe('returning');
    run(e, 5, { cadence: 60 });
    expect(e.state).toBe('full');
    expect(e.apply(250)).toBe(250);
  });
  it('does nothing for a dip under 3 s', () => {
    const e = new ErgEase();
    run(e, 3);
    for (let i = 0; i < 3; i++) {
      expect(run(e, 2, { cadence: 30 })).toBe(1);
      expect(run(e, 1)).toBe(1);
    }
    expect(e.state).toBe('full');
  });
  it('counts a cadence of 0 with power still coming, once a cadence has been seen', () => {
    const e = new ErgEase();
    run(e, 3);
    run(e, 3, { cadence: 0 });
    expect(e.state).toBe('low-cadence');
  });
  it('never eases a trainer that reports no cadence', () => {
    const e = new ErgEase();
    expect(run(e, 60, { cadence: 0 })).toBe(1);
    expect(e.state).toBe('full');
  });
  it('holds a rider who sets off again but cannot get the cadence up, until they do', () => {
    const e = new ErgEase();
    run(e, 3);
    run(e, 1, { paused: true });
    // Two seconds of building back, then the low cadence counts: no climbing to a load that stalls the pedals.
    expect(run(e, 10, { cadence: 30 })).toBeCloseTo(0.2, 10);
    expect(e.state).toBe('low-cadence');
    run(e, 12);
    expect(e.state).toBe('full');
  });
  it('does not raise a share already under the floor', () => {
    const e = new ErgEase();
    run(e, 1, still);
    run(e, 1, { cadence: 60 }); // a tenth of the way back
    run(e, 2, { cadence: 30 }); // still building back during the 3 s
    const held = run(e, 1, { cadence: 30 });
    expect(e.state).toBe('low-cadence');
    expect(held).toBeCloseTo(0.3, 10);
    expect(run(e, 5, { cadence: 30 })).toBe(held);
  });
  it('leaves a low-cadence drill alone', () => {
    const e = new ErgEase();
    run(e, 3, { stepCadence: 55, cadence: 55 });
    expect(run(e, 10, { stepCadence: 55, cadence: 43 })).toBe(1); // the low mark is 0.75 x 55
    run(e, 3, { stepCadence: 55, cadence: 40 });
    expect(e.state).toBe('low-cadence');
    run(e, 2, { stepCadence: 55, cadence: 52 }); // recovery is at 51.25
    expect(e.state).toBe('returning');
  });
  it('never asks for more than the drill cadence to recover', () => {
    const e = new ErgEase();
    run(e, 3, { stepCadence: 30, cadence: 30 });
    run(e, 3, { stepCadence: 30, cadence: 20 });
    expect(e.state).toBe('low-cadence');
    run(e, 2, { stepCadence: 30, cadence: 30 });
    expect(e.state).toBe('returning');
  });
});

describe('ErgEase targets and times', () => {
  it('leaves targets of 50 W and under alone', () => {
    const e = new ErgEase();
    run(e, 1, { paused: true });
    expect(e.apply(50)).toBe(50);
    expect(e.apply(30)).toBe(30);
    expect(e.apply(0)).toBe(0);
  });
  it('ignores a negative or NaN time', () => {
    const e = new ErgEase();
    run(e, 1, { paused: true });
    expect(run(e, 1, { dt: NaN })).toBe(0);
    expect(run(e, 1, { dt: -5 })).toBe(0);
    expect(run(e, 10)).toBe(1);
  });
});

describe('easingText', () => {
  it('has a line for every eased state and none when full', () => {
    expect(easingText('paused')).toBe('Paused: resistance released.');
    expect(easingText('stopped')).toContain('Start pedalling');
    expect(easingText('low-cadence')).toContain('spin your legs up');
    expect(easingText('returning')).toContain('Building back');
    expect(easingText('full')).toBeNull();
  });
});

// When ERG lets go of the legs. In a workout the trainer is held at the target watts, which is wrong in two cases: the workout is
// paused (the clock stops but the resistance stays), and the rider's cadence has collapsed (to hold the watts the trainer makes
// the pedals ever harder, until they stall). `ErgEase` decides what share of the target above EASY_WATTS to ask for: all of it,
// none while paused or stopped, half after a spell of very low cadence, building back gradually once the rider is pedalling again.
// Pure: no DOM and no clock, the caller passes the seconds since the last call (unit-tested in tests/unit/ergEase.test.ts).
// src/trainerControl.ts calls it on each ERG tick.

/** The resistance that is left when the target is fully released. Targets at or under this are never changed. */
export const EASY_WATTS = 50;
/** A cadence under this many rpm, for LOW_CADENCE_S seconds, is a collapse. A low-cadence drill lowers it. */
export const LOW_CADENCE = 45;
export const LOW_CADENCE_S = 3;
/** No power and no cadence for this many seconds is a stop. */
export const STOPPED_S = 2;
/** After a collapse the cadence must be this far above the low mark, for RECOVER_S seconds, before the target builds back. */
export const RECOVER_MARGIN = 10;
export const RECOVER_S = 2;
/** The share a collapse eases down to, and how fast it goes there. */
export const LOW_SHARE = 0.5;
export const EASE_DOWN_PER_S = 0.25;
/** How fast the share builds back: 10 s from easy to the full target. */
export const RAMP_UP_PER_S = 0.1;

export type EaseState = 'full' | 'paused' | 'stopped' | 'low-cadence' | 'returning';

export interface EaseInput {
  /** The workout is paused. */
  paused: boolean;
  /** The rider's watts now. */
  power: number;
  /** The rider's cadence now, in rpm (some trainers never report one: it stays 0). */
  cadence: number;
  /** The cadence the current step asks for, if it asks for one. */
  stepCadence?: number;
  /** Seconds since the last call. */
  dt: number;
}

export class ErgEase {
  private share = 1;
  private mode: EaseState = 'full';
  private first = true;
  /** This trainer has reported a cadence, so a low one is real. (One that reports none stays at 0 and is never eased for it.) */
  private hasCadence = false;
  private stoppedFor = 0;
  private lowFor = 0;
  private recoverFor = 0;

  get state(): EaseState { return this.mode; }

  /** Takes the latest readings and returns the share (0 to 1) of the target above EASY_WATTS to ask for. */
  update(i: EaseInput): number {
    const dt = i.dt > 0 ? i.dt : 0; // NaN and negative times count as no time
    const first = this.first;
    this.first = false;
    if (i.paused) return this.release('paused');

    if (i.power <= 0 && i.cadence <= 0) {
      // A workout begun at a standstill starts released, with no grace; so does one resumed before the rider is pedalling.
      this.stoppedFor += dt;
      this.recoverFor = 0;
      if (first || this.share === 0 || this.stoppedFor >= STOPPED_S) return this.release('stopped');
      return this.share;
    }
    this.stoppedFor = 0;
    if (this.mode === 'paused' || this.mode === 'stopped') this.mode = 'returning';

    const target = i.stepCadence !== undefined && i.stepCadence > 0 ? i.stepCadence : null;
    const low = target === null ? LOW_CADENCE : Math.min(LOW_CADENCE, 0.75 * target);
    const recover = target === null ? low + RECOVER_MARGIN : Math.min(low + RECOVER_MARGIN, target);
    if (i.cadence > 0) this.hasCadence = true;

    this.lowFor = this.hasCadence && i.cadence < low ? this.lowFor + dt : 0;
    if (this.lowFor >= LOW_CADENCE_S) this.mode = 'low-cadence';

    if (this.mode === 'low-cadence') {
      this.recoverFor = i.cadence >= recover ? this.recoverFor + dt : 0;
      if (this.recoverFor >= RECOVER_S) {
        this.mode = 'returning';
        this.recoverFor = 0;
      } else if (this.lowFor >= LOW_CADENCE_S && this.share > LOW_SHARE) {
        this.share = Math.max(LOW_SHARE, this.share - EASE_DOWN_PER_S * dt);
      }
    }

    if (this.mode === 'returning') {
      this.share += RAMP_UP_PER_S * dt;
      if (this.share > 1 - 1e-9) { // ten steps of 0.1 fall a hair short of 1
        this.share = 1;
        this.mode = 'full';
      }
    }
    return this.share;
  }

  /** The watts to send for this target, given the share now. */
  apply(targetWatts: number): number {
    if (targetWatts <= EASY_WATTS || this.share >= 1) return targetWatts;
    return Math.round(EASY_WATTS + (targetWatts - EASY_WATTS) * this.share);
  }

  /** Forget everything (ERG is over): the next call is a first one. */
  reset() {
    this.share = 1;
    this.mode = 'full';
    this.first = true;
    this.hasCadence = false;
    this.stoppedFor = 0;
    this.lowFor = 0;
    this.recoverFor = 0;
  }

  /** Lets go of the target at once. A rider who sets off again but can't get the cadence up is held at whatever share they had reached. */
  private release(mode: 'paused' | 'stopped'): number {
    this.share = 0;
    this.mode = mode;
    this.lowFor = 0;
    this.recoverFor = 0;
    return this.share;
  }
}

/** What the workout panel says while the target is eased, or null when it is being held in full. */
export function easingText(state: EaseState): string | null {
  switch (state) {
    case 'paused': return 'Paused: resistance released.';
    case 'stopped': return 'Resistance released. Start pedalling and it builds back over 10 seconds.';
    case 'low-cadence': return 'Easing off: spin your legs up.';
    case 'returning': return 'Building back to the target.';
    case 'full': return null;
  }
}

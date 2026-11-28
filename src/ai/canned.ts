// Plain-text fallbacks for every AI feature, used when the rider has the AI
// off, is offline or over quota, or when Claude declines. The ride never
// waits on the AI, and these keep it friendly. Also used by the Vercel
// function when the whole model chain refuses. Pure.

import { cleanLine } from './text.js';
import { climbAvgPct, climbById } from './climbs.js';
import { rivalById, RIVALS } from './rivals.js';
import {
  RIVAL_TRIGGERS,
  type ClimbPayload, type ClimbResult, type CoachMoment, type CoachTip, type DebriefPayload, type DebriefResult, type PlanPayload, type PlanResult,
  type RivalLines, type RivalPostPayload, type RivalPostResult, type RivalTrigger,
} from './types.js';

export const CANNED_TIPS: Record<CoachMoment, string[]> = {
  low_cadence_climb: [
    'Spin it up a little. Lighter gear, quicker legs.',
    'Cadence is low. Shift easier and keep the pedals turning.',
    'Drop a gear and let your legs spin freely.',
    'Quicker legs will save your strength on this hill.',
    'Easier gear, smooth circles. You will climb better.',
  ],
  hr_drift: [
    'Heart rate is creeping up at the same power. Sip some water and ease a touch.',
    'Your heart rate is drifting. Fuel up and keep it smooth.',
    'Your heart is working harder for the same effort. Drink up.',
    'Heart rate is rising. Back off a little and take on fluid.',
    'Time for a sip and a deep breath. Keep it relaxed.',
  ],
  over_target: [
    'A bit over target. Ease back and let the trainer set the pace.',
    'You are above the target power. Settle in.',
    'Too keen! Ease off and ride to the target.',
    'Back it off slightly. Steady wins this one.',
    'Hold back a touch. Save that energy for later.',
  ],
  no_draft: [
    'Slide in right behind the rider ahead to save energy.',
    'Tuck onto that wheel. Free speed is waiting.',
    'Get on the wheel in front and let them do the work.',
    'Close the gap and sit in their slipstream.',
    'There is shelter just ahead. Tuck in behind.',
  ],
};

export function cannedTip(moment: CoachMoment, rand: () => number = Math.random): string {
  const list = CANNED_TIPS[moment];
  return list[Math.floor(rand() * list.length) % list.length];
}

/** The plan's fixed lines (the others have numbers in them): listed here so they can be recorded (voiceLines.ts). */
export const COACH_PLAN_LINES = [
  'Easy warm-up first. Smooth pedalling, loose shoulders.',
  'Settle in and find an easy rhythm.',
  'Last kilometre. Empty the tank.',
] as const;
const [WARM_UP, SETTLE_IN, LAST_KM] = COACH_PLAN_LINES;

/** Fixed alternatives for the plan's opening and closing lines. The first entry of each is the original line. */
export const COACH_WARM_UP_LINES = [
  WARM_UP,
  'Start gently. Let the legs wake up.',
  'Ease into it. Loosen your arms and breathe.',
  'Nice and easy to begin. No rush at all.',
  'Spin gently for now. The work comes later.',
] as const;
export const COACH_SETTLE_LINES = [
  SETTLE_IN,
  'Find a smooth rhythm and relax your shoulders.',
  'Get comfortable. Steady breathing, steady legs.',
  'Nothing fancy yet. Just settle into the ride.',
  'Let the pace come to you. Stay relaxed.',
] as const;
export const COACH_LAST_KM_LINES = [
  LAST_KM,
  'Nearly there. Give it everything you have left.',
  'Final push. Leave nothing out there.',
  'The finish is close. Dig deep now.',
  'Last stretch. Pour it on.',
] as const;
/** Generic climb cues, used for the second and later climbs (the first keeps its length and gradient). */
export const COACH_CLIMB_LINES = [
  'Another climb ahead. Stay seated and steady.',
  'Hill coming up. Find your rhythm early.',
  'Here comes a climb. Shift down and keep it smooth.',
  'Another hill. Breathe, spin, and stay patient.',
  'Climb ahead. Do not go out too hard.',
  'Up we go again. Keep the cadence light.',
] as const;
/** Generic cues for a hard workout step, used after the first so the label is not repeated. */
export const COACH_INTERVAL_LINES = [
  'Here comes the effort. Hold the target and breathe steadily.',
  'Next effort is close. Settle in and stay smooth.',
  'Time to work. Lock onto the target power.',
  'Get ready to push. Stay controlled and breathe.',
  'Effort time. Steady power, relaxed shoulders.',
  'Another hard one. Stick to the target.',
] as const;
export const COACH_RECOVERY_LINES = [
  'Recover now. Spin easy and catch your breath.',
  'Well done. Ease off and let the heart rate settle.',
  'Take it easy. Sip some water.',
  'Easy spinning. Shake out your legs.',
  'Rest time. Breathe deep and relax.',
] as const;
export const COACH_COOL_DOWN_LINES = [
  'Cool-down time. Spin easy and let your legs loosen.',
  'Nice work. Ease off and bring the heart rate down.',
  'All done. Pedal gently and breathe.',
  'Wind it down slowly. You earned it.',
  'Finished hard work. Spin it out and relax.',
] as const;

/** Every new fixed plan line (recorded by voiceLines.ts). */
export const COACH_EXTRA_PLAN_LINES: readonly string[] = [
  ...COACH_WARM_UP_LINES, ...COACH_SETTLE_LINES, ...COACH_LAST_KM_LINES,
  ...COACH_CLIMB_LINES, ...COACH_INTERVAL_LINES, ...COACH_RECOVERY_LINES, ...COACH_COOL_DOWN_LINES,
];

/** A small stable hash, so a stage always gets the same plan lines. */
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}
const pickFor = <T,>(list: readonly T[], seed: string, salt: number): T => list[(hashStr(seed) + salt) % list.length];

const km = (m: number) => (m / 1000).toFixed(m >= 10000 ? 0 : 1);

/** A plan built from the stage's features alone: no model needed. */
export function cannedPlan(p: PlanPayload): PlanResult {
  const tips: CoachTip[] = [];
  const seed = p.stage.id ?? p.stage.name ?? '';
  if (p.workout) {
    tips.push({ at_m: null, at_s: 5, text: pickFor(COACH_WARM_UP_LINES, seed, 0) });
    const hard = p.workout.steps.filter((s) => (s.pctFtp ?? 0) >= 0.85 && s.durS >= 60).slice(0, 4);
    hard.forEach((s, i) => {
      const text = i === 0 ? `${s.label}: hold the target and breathe steadily.` : pickFor(COACH_INTERVAL_LINES, seed, i);
      tips.push({ at_m: null, at_s: Math.max(5, s.atS - 10), text });
    });
    const firstHardAt = hard[0]?.atS ?? 0;
    const rest = p.workout.steps.find((s) => s.atS > firstHardAt && (s.pctFtp ?? 1) < 0.65 && s.durS >= 60);
    if (hard.length && rest) tips.push({ at_m: null, at_s: rest.atS + 3, text: pickFor(COACH_RECOVERY_LINES, seed, 1) });
    const last = p.workout.steps[p.workout.steps.length - 1];
    if (last && hard.length && (last.pctFtp ?? 1) < 0.65 && last !== rest && last.atS > firstHardAt) {
      tips.push({ at_m: null, at_s: last.atS + 3, text: pickFor(COACH_COOL_DOWN_LINES, seed, 2) });
    }
  } else {
    tips.push({ at_m: 100, at_s: null, text: pickFor(COACH_SETTLE_LINES, seed, 0) });
    p.stage.climbs.slice(0, 4).forEach((c, i) => {
      const text = i === 0 ? `Climb ahead, ${km(c.endM - c.startM)} km at ${c.avgPct.toFixed(0)}%. Stay seated and steady.` : pickFor(COACH_CLIMB_LINES, seed, i);
      tips.push({ at_m: Math.max(0, c.startM - 300), at_s: null, text });
    });
    for (const s of p.stage.sprints.slice(0, 2)) tips.push({ at_m: Math.max(0, s.atM - 400), at_s: null, text: `${s.name} sprint soon. Pick your moment.` });
    for (const k of p.stage.koms.slice(0, 1)) tips.push({ at_m: Math.max(0, k.atM - 400), at_s: null, text: `${k.name} summit points ahead. Dig in!` });
    if (p.stage.lengthM) tips.push({ at_m: Math.max(0, p.stage.lengthM - 1000), at_s: null, text: pickFor(COACH_LAST_KM_LINES, seed, 3) });
  }
  const sorted = tips.sort((a, b) => (a.at_m ?? a.at_s ?? 0) - (b.at_m ?? b.at_s ?? 0)).slice(0, 8);
  return { tips: sorted.map((t) => ({ ...t, text: cleanLine(t.text, 18) })) };
}

export function cannedDebrief(p: DebriefPayload): DebriefResult {
  const mins = Math.round(p.durationS / 60);
  const next = p.workout
    ? (p.tss ?? 0) > 80 ? 'builtin-recovery-30' : 'builtin-sweet-spot-3x10'
    : p.durationS < 1800 ? 'builtin-endurance-45'
    : p.climbedM > 400 ? 'builtin-threshold-2x15'
    : 'builtin-endurance-75';
  const nextWhy = next === 'builtin-recovery-30' ? 'An easy spin helps you absorb a hard day.'
    : next === 'builtin-sweet-spot-3x10' ? 'Steady work just under threshold builds strength.'
    : next === 'builtin-endurance-45' ? 'A bit longer in the saddle builds your base.'
    : next === 'builtin-threshold-2x15' ? 'You handled the hills. Threshold work builds on that.'
    : 'More steady miles keep the engine growing.';
  return {
    headline: p.race ? `Race done: ${p.race.place} of ${p.race.of}` : 'Nice ride, well done',
    summary: `${mins} minutes, ${p.distanceKm.toFixed(1)} km, ${p.climbedM} m climbed, averaging ${p.avgW} watts. Solid work. Turn up again soon and keep it steady.`,
    went_well: ['You showed up and turned the pedals.', p.avgHr ? 'Your effort stayed under control.' : 'Your power was steady.'],
    work_on: ['Drink a little more on longer rides.', 'Keep your cadence smooth on the climbs.'],
    next: { id: next, why: nextWhy },
  };
}

export function cannedRivalLines(rivalId: string): RivalLines {
  const r = rivalById(rivalId) ?? RIVALS[0];
  return Object.fromEntries(RIVAL_TRIGGERS.map((t) => [t, [...r.canned[t]]])) as RivalLines;
}

export function cannedRivalLine(rivalId: string, trigger: RivalTrigger, rand: () => number = Math.random): string {
  const list = (rivalById(rivalId) ?? RIVALS[0]).canned[trigger];
  return list[Math.floor(rand() * list.length) % list.length];
}

export function cannedRivalPost(p: RivalPostPayload, rand: () => number = Math.random): RivalPostResult {
  const r = rivalById(p.rival) ?? RIVALS[0];
  const list = p.result === 'won' ? r.closing.won : r.closing.lost;
  const gap = p.gapS >= 1 ? ` by ${Math.round(p.gapS)} s` : '';
  const note = p.result === 'won' ? `You beat me${gap} on ${p.stageName}.` : `I beat you${gap} on ${p.stageName}.`;
  return { line: list[Math.floor(rand() * list.length) % list.length], note: cleanLine(note, 24, 140) };
}

/** The Climb guide when the web answer isn't available: a line from our own stage figures. */
export function cannedClimb(p: ClimbPayload, imperial = false, asOf = ''): ClimbResult {
  const c = climbById(p.stageId);
  const stageId = p.stageId;
  if (!c) return { stageId, topic: p.topic, summary: 'Live climb guide unavailable right now.', facts: [], sources: [], asOf };
  const length = imperial ? `${(c.lengthM / 1609.344).toFixed(1)} mi` : `${(c.lengthM / 1000).toFixed(1)} km`;
  const gain = imperial ? `${Math.round(c.gainM * 3.28084).toLocaleString('en-US')} ft` : `${c.gainM.toLocaleString('en-US')} m`;
  return {
    stageId,
    topic: p.topic,
    summary: `${c.place}: ${length}, ${gain} of climbing, ${climbAvgPct(c).toFixed(1)}% on average. Live climb guide unavailable right now.`,
    facts: [],
    sources: [],
    asOf,
  };
}

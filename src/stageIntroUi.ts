// The stage intro: a short silent film of the stage laid over the screen while a ride or race starts and the world builds
// underneath. It never holds the ride up: it closes when it ends, on Skip, or on any key, and a clip that won't start
// is dropped within a few seconds. Shown at most once per stage per browser session. The clips are listed in
// src/stageIntros.ts and only a stage in that set is ever fetched.

import { STAGE_INTROS, stageIntroUrl } from './stageIntros';

const SEEN_KEY = 'americanflyers.introsSeen';
const memorySeen = new Set<string>(); // for when sessionStorage can't be used
const START_TIMEOUT_MS = 4000; // a clip that has not started by then is dropped

function seenIds(): string[] {
  try {
    const raw = sessionStorage.getItem(SEEN_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const introSeen = (id: string) => memorySeen.has(id) || seenIds().includes(id);

function markSeen(id: string) {
  memorySeen.add(id);
  try { sessionStorage.setItem(SEEN_KEY, JSON.stringify([...new Set([...seenIds(), id])])); } catch { /* the memory copy still stops a repeat */ }
}

export interface IntroContext {
  /** The Settings switch "Stage intro clips". */
  enabled: boolean;
  /** prefers-reduced-motion, or a data saver: no clip. */
  reducedMotion: boolean;
  /** A small screen or Low graphics: the 480 clip. */
  small: boolean;
}

/** Whether a ride starting on this stage should show its clip: it has one, the rider wants it, and it has not been shown this session. */
export function introWanted(stageId: string, ctx: IntroContext, available: ReadonlySet<string> = STAGE_INTROS, seen: (id: string) => boolean = introSeen): boolean {
  return ctx.enabled && !ctx.reducedMotion && available.has(stageId) && !seen(stageId);
}

let open: (() => void) | null = null;

/** Plays the stage's clip full-screen with its name as a caption, if `introWanted`. Returns whether it started one. */
export function playStageIntro(stage: { id: string; name: string }, ctx: IntroContext): boolean {
  if (open || !introWanted(stage.id, ctx)) return false;
  markSeen(stage.id);

  const root = document.createElement('div');
  root.className = 'stage-intro';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', `${stage.name}: intro`);
  const video = document.createElement('video');
  video.className = 'stage-intro-video';
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = 'auto';
  video.setAttribute('aria-hidden', 'true');
  const caption = document.createElement('div');
  caption.className = 'stage-intro-caption';
  caption.textContent = stage.name;
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'stage-intro-skip';
  skip.textContent = 'Skip';
  root.append(video, caption, skip);

  let timer = 0;
  const close = () => {
    if (!open) return;
    open = null;
    window.clearTimeout(timer);
    document.removeEventListener('keydown', onKey, true);
    root.classList.remove('show');
    video.pause();
    const done = () => { video.removeAttribute('src'); video.load(); root.remove(); };
    root.addEventListener('transitionend', done, { once: true });
    window.setTimeout(done, 400); // (no transition, e.g. reduced motion styles)
  };
  const onKey = (e: KeyboardEvent) => { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) close(); };
  open = close;

  skip.addEventListener('click', close);
  video.addEventListener('ended', close);
  video.addEventListener('error', close);
  video.addEventListener('playing', () => { window.clearTimeout(timer); root.classList.add('show'); }, { once: true });
  document.addEventListener('keydown', onKey, true);
  timer = window.setTimeout(close, START_TIMEOUT_MS);

  video.src = stageIntroUrl(stage.id, ctx.small);
  document.body.append(root); // shown (faded in) only once the clip is actually playing
  video.play().catch(close); // autoplay refused: carry on without it
  return true;
}

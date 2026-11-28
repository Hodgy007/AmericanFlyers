// The optional horizon panoramas that have their files: kinds whose public/textures/horizon/<kind>.webp and
// <kind>-low.webp both exist. GENERATED: do not edit; regenerate with `npm run horizon:sync` after adding
// panoramas. The five originals (alps, pyrenees, rockies, desert, hills) always ship and are not listed. A kind
// not in this set is never fetched; horizonFor() shows its fallback instead (see HORIZON_FALLBACK).

export const HORIZON_FILES: ReadonlySet<string> = new Set<string>([
  'california',
  'coast',
  'moors',
  'newengland',
  'provence',
]);

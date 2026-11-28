// The stages that have an intro clip: ids whose film is in public/video/intros/<id>.mp4 (1280x720) and <id>-480.mp4
// (the small version for phones and Low graphics). GENERATED: do not edit; regenerate with `npm run intros:sync`
// after adding clips. Only ids in this set are fetched, so a missing clip is never a 404 (see stageIntroUi.ts).

export const STAGE_INTROS: ReadonlySet<string> = new Set<string>([
  'hell-of-the-west',
  'hotw-morgul-bismark',
  'hotw-tour-of-the-moon',
  'stelvio',
  'ventoux',
]);

/** Where a stage's intro clip is served from (the small one for phones and Low graphics). */
export const stageIntroUrl = (id: string, small = false) => `/video/intros/${id}${small ? '-480' : ''}.mp4`;

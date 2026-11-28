// The recorded music tracks that exist: pieces whose file is in public/audio/music/<piece>.mp3 (`theme`: home and
// hub, `ride`: riding). GENERATED: do not edit; regenerate with `npm run music:sync` after adding the files. Only
// pieces in this set are ever fetched; without them the music is the synthesised score (src/music.ts).

export const MUSIC_FILES: ReadonlySet<string> = new Set<string>([
  'ride',
  'theme',
]);

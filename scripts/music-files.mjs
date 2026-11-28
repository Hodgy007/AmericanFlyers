// The recorded music tracks (see src/music.ts).
//   node scripts/music-files.mjs --list   print [{ piece, file, role, present }]
//   node scripts/music-files.mjs --sync   rewrite src/musicFiles.ts from the files in public/audio/music/
// theme.mp3: home and hub, about 60 s, loops. ride.mp3: riding, about 60 s, loops.

import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.includes('--sync') ? 'sync' : process.argv.includes('--list') ? 'list' : '';
if (!mode) { console.error('usage: node scripts/music-files.mjs --list | --sync'); process.exit(1); }

const PIECES = [
  { piece: 'theme', role: 'Home and hub: the American Flyers theme, country-rock Americana, about 60 s that loops seamlessly' },
  { piece: 'ride', role: 'Riding: a quieter, steady groove under the ride, about 60 s that loops seamlessly' },
];
const items = PIECES.map((p) => ({ ...p, file: `public/audio/music/${p.piece}.mp3`, present: existsSync(join(root, `public/audio/music/${p.piece}.mp3`)) }));

if (mode === 'list') {
  console.log(JSON.stringify(items, null, 2));
} else {
  const have = items.filter((i) => i.present).map((i) => i.piece).sort();
  const body = have.map((k) => `  '${k}',\n`).join('');
  writeFileSync(join(root, 'src/musicFiles.ts'), `// The recorded music tracks that exist: pieces whose file is in public/audio/music/<piece>.mp3 (\`theme\`: home and
// hub, \`ride\`: riding). GENERATED: do not edit; regenerate with \`npm run music:sync\` after adding the files. Only
// pieces in this set are ever fetched; without them the music is the synthesised score (src/music.ts).

export const MUSIC_FILES: ReadonlySet<string> = new Set<string>([
${body}]);
`);
  console.log(`musicFiles.ts: ${have.length} of ${items.length} tracks present${have.length ? `: ${have.join(', ')}` : ''}`);
}

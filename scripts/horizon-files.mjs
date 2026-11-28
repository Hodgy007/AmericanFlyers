// The optional horizon panoramas (see src/world/horizon.ts HORIZON_FALLBACK).
//   node scripts/horizon-files.mjs --list   print the kinds that can have a panorama and which files exist
//   node scripts/horizon-files.mjs --sync   rewrite src/world/horizonFiles.ts from public/textures/horizon/
// A kind counts only when both <kind>.webp and <kind>-low.webp are present.

import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.includes('--sync') ? 'sync' : process.argv.includes('--list') ? 'list' : '';
if (!mode) { console.error('usage: node scripts/horizon-files.mjs --list | --sync'); process.exit(1); }

const KINDS = ['coast', 'moors', 'newengland', 'california', 'provence'];
const dir = join(root, 'public/textures/horizon');
const status = KINDS.map((k) => ({ kind: k, full: existsSync(join(dir, `${k}.webp`)), low: existsSync(join(dir, `${k}-low.webp`)) }));
const have = status.filter((s) => s.full && s.low).map((s) => s.kind).sort();

if (mode === 'list') {
  console.log(JSON.stringify(status.map((s) => ({ ...s, ready: s.full && s.low })), null, 2));
} else {
  const body = have.map((k) => `  '${k}',\n`).join('');
  writeFileSync(join(root, 'src/world/horizonFiles.ts'), `// The optional horizon panoramas that have their files: kinds whose public/textures/horizon/<kind>.webp and
// <kind>-low.webp both exist. GENERATED: do not edit; regenerate with \`npm run horizon:sync\` after adding
// panoramas. The five originals (alps, pyrenees, rockies, desert, hills) always ship and are not listed. A kind
// not in this set is never fetched; horizonFor() shows its fallback instead (see HORIZON_FALLBACK).

export const HORIZON_FILES: ReadonlySet<string> = new Set<string>([
${body}]);
`);
  const partial = status.filter((s) => s.full !== s.low).map((s) => s.kind);
  console.log(`horizonFiles.ts: ${have.length} of ${KINDS.length} optional panoramas present${partial.length ? `; incomplete (need both sizes): ${partial.join(', ')}` : ''}`);
}

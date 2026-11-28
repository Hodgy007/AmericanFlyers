// The stages that get an intro clip: a short silent film shown full-screen when a ride or race starts there.
//   node scripts/stage-intros.mjs --list   print [{ id, name, description, file, small, present }] (also written to scripts/.cache/stage-intro-ids.json)
//   node scripts/stage-intros.mjs --sync   rewrite src/stageIntros.ts from the files in public/video/intros/
// Each stage wants <id>.mp4 (1280x720, about 5 s, no sound needed) and <id>-480.mp4 (the small version for phones and Low graphics).
// A stage counts as having an intro only when both files exist. Stages are read through Vite so the TypeScript needs no build step.

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.includes('--sync') ? 'sync' : process.argv.includes('--list') ? 'list' : '';
if (!mode) { console.error('usage: node scripts/stage-intros.mjs --list | --sync'); process.exit(1); }

/** The stages that are meant to have an intro clip. */
const CANDIDATES = ['hotw-morgul-bismark', 'hotw-tour-of-the-moon', 'hell-of-the-west', 'stelvio', 'ventoux'];
const dir = join(root, 'public/video/intros');

const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const { STAGES } = await server.ssrLoadModule('/src/stages.ts');
  const items = CANDIDATES.map((id) => {
    const s = STAGES.find((x) => x.id === id);
    if (!s) throw new Error(`no stage "${id}"`);
    return { id, name: s.name, description: s.tagline, file: `public/video/intros/${id}.mp4`, small: `public/video/intros/${id}-480.mp4`, present: existsSync(join(dir, `${id}.mp4`)) && existsSync(join(dir, `${id}-480.mp4`)) };
  });
  if (mode === 'list') {
    const out = join(root, 'scripts/.cache/stage-intro-ids.json');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(items, null, 2)}\n`);
    console.log(JSON.stringify(items, null, 2));
  } else {
    const have = items.filter((i) => i.present).map((i) => i.id).sort();
    const partial = CANDIDATES.filter((id) => existsSync(join(dir, `${id}.mp4`)) !== existsSync(join(dir, `${id}-480.mp4`)));
    const body = have.map((k) => `  '${k}',\n`).join('');
    writeFileSync(join(root, 'src/stageIntros.ts'), `// The stages that have an intro clip: ids whose film is in public/video/intros/<id>.mp4 (1280x720) and <id>-480.mp4
// (the small version for phones and Low graphics). GENERATED: do not edit; regenerate with \`npm run intros:sync\`
// after adding clips. Only ids in this set are fetched, so a missing clip is never a 404 (see stageIntroUi.ts).

export const STAGE_INTROS: ReadonlySet<string> = new Set<string>([
${body}]);

/** Where a stage's intro clip is served from (the small one for phones and Low graphics). */
export const stageIntroUrl = (id: string, small = false) => \`/video/intros/\${id}\${small ? '-480' : ''}.mp4\`;
`);
    console.log(`stageIntros.ts: ${have.length} of ${CANDIDATES.length} intro clips present${partial.length ? `; incomplete (need both sizes): ${partial.join(', ')}` : ''}`);
  }
} finally {
  await server.close();
}

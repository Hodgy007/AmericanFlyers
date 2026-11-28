// The achievements that get a badge picture.
//   node scripts/badge-art.mjs --list   print [{ slug, name, description, icon }] (also written to scripts/.cache/badge-art-ids.json)
//   node scripts/badge-art.mjs --sync   rewrite src/badgeArtFiles.ts from the files in public/images/badges/<slug>.webp
// The list is every achievement the app can show (worked out for a rider with no rides, so none is earned).

import { mkdirSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.includes('--sync') ? 'sync' : process.argv.includes('--list') ? 'list' : '';
if (!mode) { console.error('usage: node scripts/badge-art.mjs --list | --sync'); process.exit(1); }

const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const { achievements } = await server.ssrLoadModule('/src/cloud/achievements.ts');
  const { badgeSlug } = await server.ssrLoadModule('/src/badgeArt.ts');
  const items = achievements([], [], 70).map((a) => ({ slug: badgeSlug(a.name), name: a.name, description: a.description, icon: a.icon }));
  if (mode === 'list') {
    const out = join(root, 'scripts/.cache/badge-art-ids.json');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(items, null, 2)}\n`);
    console.log(JSON.stringify(items, null, 2));
  } else {
    const dir = join(root, 'public/images/badges');
    const known = new Set(items.map((i) => i.slug));
    const files = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.webp')).map((n) => n.slice(0, -5)) : [];
    const have = files.filter((id) => known.has(id)).sort();
    const stale = files.filter((id) => !known.has(id));
    const body = have.map((k) => `  '${k}',\n`).join('');
    writeFileSync(join(root, 'src/badgeArtFiles.ts'), `// The achievement badges that exist: slugs whose picture is in public/images/badges/<slug>.webp. GENERATED: do not
// edit; regenerate with \`npm run badges:sync\` after adding pictures. Only slugs in this set are fetched (see badgeArt.ts).

export const BADGE_ART: ReadonlySet<string> = new Set<string>([
${body}]);
`);
    console.log(`badgeArtFiles.ts: ${have.length} of ${items.length} badges present${stale.length ? `; ignored ${stale.length} file(s) matching no achievement: ${stale.join(', ')}` : ''}`);
  }
} finally {
  await server.close();
}

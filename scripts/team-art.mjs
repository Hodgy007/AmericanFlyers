// The pro teams that get a crest picture.
//   node scripts/team-art.mjs --list   print [{ slug, name, short, color, frame }] (also written to scripts/.cache/team-art-ids.json)
//   node scripts/team-art.mjs --sync   rewrite src/teamArtFiles.ts from the files in public/images/teams/<slug>.webp
// The slug is the team's short name, lowercased, with runs of non-alphanumerics as one dash (src/teamArt.ts teamSlug).

import { mkdirSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.includes('--sync') ? 'sync' : process.argv.includes('--list') ? 'list' : '';
if (!mode) { console.error('usage: node scripts/team-art.mjs --list | --sync'); process.exit(1); }

const server = await createServer({ root, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const { TEAMS } = await server.ssrLoadModule('/src/peloton.ts');
  const { teamSlug } = await server.ssrLoadModule('/src/teamArt.ts');
  const items = TEAMS.map((t) => ({ slug: teamSlug(t.short), name: t.name, short: t.short, color: t.color, frame: t.frame }));
  if (mode === 'list') {
    const out = join(root, 'scripts/.cache/team-art-ids.json');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(items, null, 2)}\n`);
    console.log(JSON.stringify(items, null, 2));
  } else {
    const dir = join(root, 'public/images/teams');
    const known = new Set(items.map((i) => i.slug));
    const files = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.webp')).map((n) => n.slice(0, -5)) : [];
    const have = files.filter((id) => known.has(id)).sort();
    const stale = files.filter((id) => !known.has(id));
    const body = have.map((k) => `  '${k}',\n`).join('');
    writeFileSync(join(root, 'src/teamArtFiles.ts'), `// The team crests that exist: slugs whose picture is in public/images/teams/<slug>.webp. GENERATED: do not edit;
// regenerate with \`npm run teamart:sync\` after adding pictures. Only slugs in this set are fetched (see teamArt.ts).

export const TEAM_ART: ReadonlySet<string> = new Set<string>([
${body}]);
`);
    console.log(`teamArtFiles.ts: ${have.length} of ${items.length} crests present${stale.length ? `; ignored ${stale.length} file(s) matching no team: ${stale.join(', ')}` : ''}`);
  }
} finally {
  await server.close();
}

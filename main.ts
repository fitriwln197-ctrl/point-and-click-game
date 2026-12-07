// main.ts — the entry program. One job: hand the game in. It copies
// game/ and screenshots/ from this repository into the output directory
// and writes /output/dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts. Standard library only; runs on Node 22.
//
// NOTE: never remove the output directory itself. In the grader /output is
// a mount, and removing a mount point fails with EBUSY (exit 1) — that is
// what rejected round 1. Clear only its known children instead, so a
// re-run (locally, or the grader's determinism pair) never keeps stale
// files either.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
for (const child of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(outDir, child), { recursive: true, force: true });
}
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);

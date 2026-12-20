// ORCHARD DRIFT — grader entrypoint.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with buildDossier from the kit's vendor library, unchanged.
import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  const src = join(here, dir);
  if (!existsSync(src)) throw new Error(`missing ${dir}/ beside main.ts`);
  cpSync(src, join(out, dir), { recursive: true });
}

// Caps from this competition's gate: 160 KiB dossier text, 4 screenshots of
// at most 256 KiB, game/ at most 993 entries / 48 MiB, paths at most 1000 B.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`orchard-drift: dossier.json written (${dossier.length} bytes) to ${out}`);
console.log('orchard-drift: game/ + screenshots/ copied; open game/index.html to play');

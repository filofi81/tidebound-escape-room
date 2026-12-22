// Tidebound — The Keeper's Room: entrypoint for the make.fun escape-room bounty.
//
// The game itself is the static site under game/ (game/index.html plus its ES
// modules; no build step, no network requests, all art and sound generated in
// code). This program hands the entry in: it copies game/ and screenshots/
// from beside this file into the output directory (/output in the grader, or
// $MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there with buildDossier
// from the kit's vendored library, unchanged.
//
// Run it locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally:
//   node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the grader applies to a game dossier: at most 4 screenshots of at
// most 256 KiB each, and the game tree within its file/byte/path limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`Tidebound dossier written to ${join(out, 'dossier.json')}`);

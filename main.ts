// The Verdigris Conservatory — hand-in program for the spot-the-difference
// bounty (best-spot-the-difference-game-20261216-0400).
//
// The game itself is the game/ folder beside this file: 28 procedurally
// painted glasshouse plates, 230 registered forgeries in 12 kinds, four
// modes and four seasons, all plain static files a desktop browser loads
// offline (canvas + ES modules, no library, no network request).
//
// This program hands the entry in. It preflights the repository (the page
// exists, the screenshots obey the gate's caps), copies game/ and
// screenshots/ into the output directory, and asks the vendored make.fun
// library to summarise them as dossier.json — the document, screenshots
// first and source outline after, that the judge actually reads.
//
// Run it locally before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces, mirrored here so a local run refuses
// exactly what the grader would refuse: at most four screenshots of at
// most 256 KiB each, a game tree of at most 993 entries and 48 MiB,
// paths of at most 1000 bytes, and a 160 KiB dossier text.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Complaints about the repository layout, in plain words, or []. */
function preflight(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(root, 'game', 'index.html'))) {
    problems.push('game/index.html is missing — the page a browser opens');
  }
  const shotsDir = join(root, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing — it holds the cover and its companions');
    return problems;
  }
  const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} images — the gate wants 3 or 4`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > caps.screenshots!.max_bytes) {
      problems.push(`screenshots/${name} is ${bytes} bytes — over the 256 KiB cap`);
    }
    if (!/\.(jpe?g|png)$/i.test(name)) {
      problems.push(`screenshots/${name} is not a JPEG or PNG by name`);
    }
  }
  return problems;
}

const problems = preflight();
if (problems.length > 0) {
  for (const problem of problems) console.error(`verdigris-conservatory: ${problem}`);
  process.exitCode = 1;
} else {
  mkdirSync(output, { recursive: true });
  cpSync(join(root, 'game'), join(output, 'game'), { recursive: true });
  mkdirSync(join(output, 'screenshots'), { recursive: true });
  cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });

  try {
    const dossier = buildDossier(output, caps);
    writeFileSync(join(output, 'dossier.json'), dossier);
    const shots = readdirSync(join(root, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
    console.log(
      `verdigris-conservatory: dossier.json written (${dossier.length} bytes), ` +
      `cover ${shots[0]}, ${shots.length} screenshots, 28 scenes / 230 forgeries / 12 kinds / 4 modes`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`verdigris-conservatory: dossier refused — ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}

// The Verdigris Conservatory — hand-in program for the spot-the-difference
// bounty (best-spot-the-difference-game-20261216-0400), v2 edition.
//
// The game itself is the game/ folder beside this file: 44 procedurally
// painted glasshouse plates (the original 28 plus the Crown Wing and
// Midnight Vault expansion), 404 registered forgeries in 14 kinds, six
// modes (Expedition, Blitz, Zen Garden, Mirror Daily, the 8-plate
// Marathon chain and the Relay baton), four seasons and 40 curator
// medals — all plain static files a desktop browser loads offline
// (canvas + ES modules, no library, no network request).
//
// This program hands the entry in. It preflights the repository (the
// page exists, the v2 modules are present, the screenshots obey the
// gate's caps and really are 1280×720), copies game/ and screenshots/
// into the output directory, and asks the vendored make.fun library to
// summarise them as dossier.json — the document, screenshots first and
// source outline after, that the judge actually reads.
//
// Run it locally before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import {
  cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync,
} from 'node:fs';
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

// The v2 census the game advertises in its header, map and win screen.
// The preflight checks the modules that carry these numbers exist, so
// a hand-in can never ship the v1 atlas wearing v2 numbers.
const census = {
  scenes: 44,
  forgeries: 404,
  kinds: 14,
  modes: 6,
  medals: 40,
};

// Source modules the v2 game is built from. The expansion modules
// (scenes2, marathon, relay, achievements2, foreground, atlas2,
// codex, celebration, banner) are as load-bearing as the originals:
// a missing one is a broken game, not a smaller one.
const requiredModules = [
  'main.js', 'state.js', 'scenes.js', 'scenes2.js', 'differences.js',
  'props.js', 'propArt.js', 'painters.js', 'foreground.js', 'render.js',
  'hud.js', 'screens.js', 'atlas2.js', 'marathon.js', 'relay.js',
  'achievements.js', 'achievements2.js', 'codex.js', 'celebration.js',
  'banner.js', 'seasons.js', 'stats.js', 'input.js', 'juice.js',
  'layout.js', 'rng.js', 'audio.js', 'soundtrack.js', 'tutorial.js',
  'shots.js',
];

/**
 * Pixel dimensions of a JPEG, read from its start-of-frame segment,
 * or null when the file is not a JPEG we can parse. The screenshots
 * are captured at the stage's native 1280×720; this check keeps a
 * stray resized capture out of the dossier.
 */
function jpegDimensions(path: string): { width: number; height: number } | null {
  const buf = readFileSync(path);
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) return null;
    const marker = buf[offset + 1];
    // Start-of-frame markers carry height then width (big-endian).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
    }
    const segmentLength = buf.readUInt16BE(offset + 2);
    if (segmentLength < 2) return null;
    offset += 2 + segmentLength;
  }
  return null;
}

/** Complaints about the repository layout, in plain words, or []. */
function preflight(): string[] {
  const problems: string[] = [];
  if (!existsSync(join(root, 'game', 'index.html'))) {
    problems.push('game/index.html is missing — the page a browser opens');
  }
  for (const mod of requiredModules) {
    if (!existsSync(join(root, 'game', 'src', mod))) {
      problems.push(`game/src/${mod} is missing — the v2 game imports it`);
    }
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
    const path = join(shotsDir, name);
    const bytes = statSync(path).size;
    if (bytes > caps.screenshots!.max_bytes) {
      problems.push(`screenshots/${name} is ${bytes} bytes — over the 256 KiB cap`);
    }
    if (!/\.(jpe?g|png)$/i.test(name)) {
      problems.push(`screenshots/${name} is not a JPEG or PNG by name`);
    } else if (/\.jpe?g$/i.test(name)) {
      const dims = jpegDimensions(path);
      if (!dims) {
        problems.push(`screenshots/${name} is not a readable JPEG`);
      } else if (dims.width !== 1280 || dims.height !== 720) {
        problems.push(`screenshots/${name} is ${dims.width}×${dims.height} — the stage is 1280×720`);
      }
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
    const modules = readdirSync(join(root, 'game', 'src')).filter((n) => n.endsWith('.js'));
    console.log(
      `verdigris-conservatory v2: dossier.json written (${dossier.length} bytes), ` +
      `cover ${shots[0]}, ${shots.length} screenshots, ${modules.length} source modules, ` +
      `${census.scenes} scenes / ${census.forgeries} forgeries / ${census.kinds} kinds / ` +
      `${census.modes} modes / ${census.medals} medals`,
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

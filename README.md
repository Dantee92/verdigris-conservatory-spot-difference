[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Dantee92/verdigris-conservatory-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Dantee92/verdigris-conservatory-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# The Verdigris Conservatory — Forged Glasshouse Atlas

A spot-the-difference hunt through a travelling glasshouse museum. Every
plate in the atlas hangs as a pair: the **original** on the left, a
**forgery** on the right. Somewhere between the two, a forger has been at
work — find every change and seal it with a gold ring on both panels.

**28 scenes · 230 forgeries · 12 kinds of forgery · 4 modes · 4 seasons ·
24 curator medals**

Built for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## The atlas

28 hand-named plates across four wings — from the *Palm Court at Dawn* and
the *Coral Reef Orangery* to the *Night Market Lanterns*, the *Aurora
Fjord Camp*, *The Forger's Own Study* and the *Grand Verdigris Dome*.
Each plate is painted procedurally on canvas from its own seed and
palette: layered skies, distant skylines, glasshouse ribs, and about
sixty countable objects (palms, lanterns, boats, signs, cats…) that the
forger can tamper with. Early plates hide 6 forgeries; the vault plates
hide 10 — **230 registered differences** in all.

## The forger's twelve tricks

Vanished · Smuggled In · Repainted · Grown or Shrunk · Shifted · Tilted ·
Patterned · Doubled · Shadow Trick · Lantern Glow · Wrong Number ·
Swapped. Every forgery is registered against the object it changed, so
what is hidden is exactly what the counter counts.

## Four ways to hunt

- **Expedition** — walk the atlas plate by plate, three hints, stars for
  clean hunts.
- **Blitz** — ninety seconds on the glass; finds buy +4s, misses cost −5s.
- **Zen Garden** — no clock, no penalties, endless hints.
- **Mirror Daily** — today's plate with the forged panel flipped in a
  mirror. Trust nothing sideways.

The conservatory also re-glazes itself with the seasons — spring petals,
summer sun-motes, autumn leaves, winter snow — each with its own event
banner, and a generative WebAudio soundtrack re-keys itself per plate.

## How to play

Click or tap a difference on **either** panel. The great counter up top
tracks `FOUND • LEFT`, progress pips fill below, combos multiply your
score, and a hint (H) breathes a dashed ring around one forgery when you
are stuck. Hold the magnifier (Z) to lean closer to the glass at 1.9×.

- Mouse / touch — mark a forgery, press buttons
- Arrow keys + Enter — move the reticle and mark by keyboard (Tab swaps panel)
- H — hint · Z — magnifier · P — pause/settings · M — mute · Esc — atlas map
- 1–4 on the map — choose a mode · S — change season

Progress, plate stars, medals and settings persist in `localStorage`.
Settings include sound, soundtrack, reduced motion, and marker style
(ring / diamond / star).

## Screenshots

- `screenshots/1-cover.jpg` — mid-hunt on the Grand Verdigris Dome,
  4 found, 6 left
- `screenshots/2-map.jpg` — the atlas map: 4 modes, 28 plates
- `screenshots/3-hard.jpg` — Blitz on The Forger's Own Study, 18s left
- `screenshots/4-win.jpg` — plate cleared, five stars, new medals

Deterministic captures: open `game/index.html?shot=cover|map|hard|win`.

## Running it

The game is static files with no build step and no network requests:
serve `game/` with any static HTTP server and open `index.html`.

The hand-in program copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

`game/src/` splits the game into one-job modules: `scenes` (the atlas),
`props` and `propArt` (countable objects), `painters` (backdrops),
`differences` (the twelve tricks and the forgery registry), `render`
(the two plates), `hud`, `screens` (map / win / almanac / pause),
`state`, `input`, `juice`, `seasons`, `achievements`, `stats`, `audio`,
`soundtrack`, `tutorial`, `layout`, `rng`, and `shots`.

## License

MIT — see [LICENSE](LICENSE).

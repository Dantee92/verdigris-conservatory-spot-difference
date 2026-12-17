[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Dantee92/verdigris-conservatory-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Dantee92/verdigris-conservatory-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# The Verdigris Conservatory — Forged Glasshouse Atlas

A spot-the-difference hunt through a travelling glasshouse museum. Every
plate in the atlas hangs as a pair: the **original** on the left, a
**forgery** on the right. Somewhere between the two, a forger has been at
work — find every change and seal it with a gold ring on both panels.

**44 scenes · 404 forgeries · 14 kinds of forgery · 6 modes · 4 seasons ·
40 curator medals** — v2 adds the Crown Wing and Midnight Vault (16 new
plates), the Marathon chain and Relay baton modes, two new forgery kinds,
and a dense foreground layer of garlands, vines, hedges and motes.

Built for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## The atlas

44 hand-named plates across six wings — from the *Palm Court at Dawn* and
the *Coral Reef Orangery* through the v2 **Crown Wing** (*Sunken Bell
Orangery*, *Velvet Night Bazaar*, *Aurora Ice Cathedral*…) and
**Midnight Vault** (*Firefly Cathedral Marsh*, *Venetian Mask Canal*,
*The Forger's Crown Study*) to *The Crown Verdigris Dome*. Each plate is
painted procedurally on canvas from its own seed and palette: layered
skies, distant skylines, glasshouse ribs, about a hundred countable
objects (palms, lanterns, boats, signs, cats…) the forger can tamper
with, and a foreground of bunting garlands, corner vines with lanterns,
a silhouette hedge and drifting motes — identical on both panels, so it
hides forgeries without ever being one. Early plates hide 6 forgeries;
Crown Vault plates hide 12 — **404 registered differences** in all.

## The forger's fourteen tricks

Vanished · Smuggled In · Repainted · Grown or Shrunk · Shifted · Tilted ·
Patterned · Doubled · Shadow Trick · Lantern Glow · Wrong Number ·
Swapped · **Upside-Down** (hung head-down) · **Ghosted** (faded pale
inside a dashed halo). Every forgery is registered against the object it
changed, so what is hidden is exactly what the counter counts — and the
curator's codex quotes a field-guide lesson after every find.

## Six ways to hunt

- **Expedition** — walk the atlas plate by plate, three hints, stars for
  clean hunts.
- **Blitz** — ninety seconds on the glass; finds buy +4s, misses cost −5s.
- **Zen Garden** — no clock, no penalties, endless hints.
- **Mirror Daily** — today's plate with the forged panel flipped in a
  mirror. Trust nothing sideways.
- **Marathon** — eight plates chained back to back under one shared
  480-second clock, seeded daily, always ending on a 12-forgery Crown
  Vault plate. Each cleared leg banks +25s, a hint and +500; finishing
  pays +10 per second to spare.
- **Relay** — a brass baton stands on one panel and passes to the other
  with every find. Mark only where the baton stands: a real forgery on
  the wrong panel is a fumble (−3s, combo broken). 150 seconds, +6s per
  clean pass, streak bonuses for perfect alternation.
- **Weekly Expeditions** — twelve standing orders pinned to the noticeboard
  every Monday (map button or Q): seal sixty forgeries, know ten forgery
  kinds, clear plates clean, hintless, swiftly, against the clock and deep
  in the Crown Wing. Finished orders pay expedition points and spare hints
  when claimed; progress persists across visits and resets each ISO week.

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
- 1–6 on the map — choose a mode (5 starts the Marathon) · S — change season

Progress, plate stars, medals and settings persist in `localStorage`.
Settings include sound, soundtrack, reduced motion, and marker style
(ring / diamond / star).

## Screenshots

- `screenshots/1-cover.jpg` — Marathon leg 6 on the Crown Verdigris
  Dome, 5 found, 7 left, census in the header
- `screenshots/2-map.jpg` — the atlas map: 6 modes, census badges,
  today's marathon route, 44 plates
- `screenshots/3-hard.jpg` — Relay on The Forger's Crown Study, baton
  on the forged plate, 42s left
- `screenshots/4-win.jpg` — Marathon finished, five stars, new v2
  medals, census badges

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

`game/src/` splits the game into one-job modules: `scenes` + `scenes2`
(the 44-plate atlas), `marathon` (8-leg chain) and `relay` (baton
panels), `props` and `propArt` (countable objects), `painters`
(backdrops) and `foreground` (garlands, vines, hedge, motes),
`differences` (the fourteen tricks and the forgery registry), `render`
(the two plates), `hud`, `screens` (map / win / almanac / pause),
`atlas2` (census badges), `achievements` + `achievements2` (40 medals),
`codex` (field guide), `celebration`, `banner`, `state`, `input`,
`juice`, `seasons`, `stats`, `audio`, `soundtrack`, `tutorial`,
`layout`, `rng`, and `shots`.

## License

MIT — see [LICENSE](LICENSE).

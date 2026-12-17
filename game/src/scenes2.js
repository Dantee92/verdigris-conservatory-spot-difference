// scenes2.js — the second atlas, bound in v2: sixteen new plates in two
// new wings (the Crown Wing and the Midnight Vault), taking the
// conservatory from 28 plates / 230 forgeries to 44 plates / 404
// forgeries. Every plate here is denser than the first atlas: the Crown
// Wing hides 9–11 forgeries a plate, the Midnight Vault hides 11–12,
// and the final Crown Dome hides twelve under the thickest glass in the
// building. Each plate also carries a line of curator's lore, shown in
// the footer while the hunter works, so the new wings read as places
// with a history and not as recolours of the old ones.
//
// This module is deliberately standalone (it imports nothing) so that
// scenes.js can fold these plates into the master atlas without a
// circular import, and so the marathon route builder can be handed the
// plate list as a plain argument.

// Palette fields, same contract as scenes.js:
// [skyTop, skyMid, skyLow, far, near, ground, water, accent, accent2, ink]
function crownPlate(id, name, region, biome, forgeries, motifs, palette, lore) {
  return {
    id,
    name,
    region,
    biome,
    forgeries,
    motifs,
    palette,
    lore,
    seed: `verdigris-crown-${id}`,
    wing: region,
    crown: id >= 37,
  };
}

export const CROWN_WING = 'The Crown Wing';
export const MIDNIGHT_VAULT = 'The Midnight Vault';

/** The sixteen v2 plates, ids 29–44, in atlas order. */
export const EXTRA_SCENES = [
  crownPlate(29, 'Sunken Bell Orangery', CROWN_WING, 'reef', 9,
    ['fish', 'shell', 'star', 'lantern', 'flower', 'boat', 'butterfly'],
    ['#0b5563', '#128091', '#7fd1c0', '#0a4250', '#062e3a', '#e6d3a3', '#1b9aaa', '#ff7a59', '#ffd166', '#04222b'],
    'The orangery bell sank in 1911. On quiet tides it still counts the forgeries aloud.'),
  crownPlate(30, 'Obsidian Dune Observatory', CROWN_WING, 'desert', 9,
    ['cactus', 'tower', 'star', 'sign', 'rock', 'balloon', 'bird'],
    ['#3b2d5c', '#8e5ea2', '#f2a65a', '#5c3a6e', '#2e1f45', '#e9c46a', '#c97b4a', '#ffd166', '#06d6a0', '#1d1230'],
    'Astronomers here charted a comet that turned out to be a forger with a lantern.'),
  crownPlate(31, 'Glacier Lantern Ascent', CROWN_WING, 'alpine', 10,
    ['pine', 'house', 'lamp', 'sign', 'bird', 'flower', 'lantern'],
    ['#5e8fc4', '#a8cdea', '#f4fbff', '#4a7a8c', '#274b5c', '#eef6f8', '#9fd0e0', '#e63946', '#ffb703', '#12283a'],
    'Each lantern on the ascent was lit by a curator who swore the plate was clean.'),
  crownPlate(32, 'Velvet Night Bazaar', CROWN_WING, 'market', 10,
    ['lantern', 'house', 'sign', 'cat', 'flower', 'lamp', 'balloon'],
    ['#1d1145', '#3a1c71', '#7b2d8b', '#2a1454', '#140a30', '#4a2a6e', '#5e3a8c', '#ffd60a', '#ff7096', '#0d0620'],
    'The bazaar sells everything twice: once honest, once forged. Mind which stall you mark.'),
  crownPlate(33, 'Typhoon Lantern Harbour', CROWN_WING, 'harbor', 10,
    ['boat', 'lamp', 'bird', 'sign', 'house', 'shell', 'lantern'],
    ['#33566e', '#5a8aa8', '#cfe8e2', '#3d6478', '#1e3a4a', '#c9b896', '#3f8ea8', '#ff8c42', '#ffd166', '#101f28'],
    'Harbour law: when the storm lanterns swing, one of them is always lying about the wind.'),
  crownPlate(34, 'Foxglove Shrine Hollow', CROWN_WING, 'shrine', 10,
    ['pine', 'lantern', 'mushroom', 'sign', 'bird', 'rock', 'flower'],
    ['#7a9e7e', '#b8d4a8', '#fdf6d8', '#4a7a52', '#24402e', '#5e8f5a', '#9db89a', '#c1121f', '#ffb703', '#16281c'],
    'Foxgloves ring the shrine steps. The forger planted three of them upside down.'),
  crownPlate(35, 'Magma Glass Kilns', CROWN_WING, 'volcano', 11,
    ['house', 'lantern', 'rock', 'flower', 'bird', 'sign', 'tower'],
    ['#2b0a14', '#6e1423', '#c92a42', '#57101e', '#2e0810', '#7a3a2e', '#e4572e', '#ffb703', '#90e0a8', '#18040a'],
    'The kilns blow glass plates at midnight. A forged plate cools a shade too red.'),
  crownPlate(36, 'Aurora Ice Cathedral', CROWN_WING, 'fjord', 11,
    ['pine', 'house', 'star', 'lamp', 'boat', 'rock', 'lantern'],
    ['#081226', '#14264a', '#2a4a7a', '#1c3560', '#0a1830', '#dfe9f2', '#4a9eb8', '#80ffdb', '#ffb703', '#040a18'],
    'The cathedral roof is ice and aurora. Something up there glows that should not.'),
  crownPlate(37, 'Baobab Moon Savanna', MIDNIGHT_VAULT, 'savanna', 11,
    ['tree', 'bird', 'rock', 'flower', 'sign', 'balloon', 'cat'],
    ['#4a2c6e', '#9e5ea2', '#f7c98b', '#7a4a6e', '#3d2445', '#e9c46a', '#d9a05b', '#2a9d8f', '#ffd166', '#241430'],
    'The baobabs hold up the moon, or so the vault catalogue insists. Check the shadows.'),
  crownPlate(38, 'Echo Canyon Observatory', MIDNIGHT_VAULT, 'canyon', 11,
    ['cactus', 'rock', 'bird', 'sign', 'tower', 'lantern', 'balloon'],
    ['#8c4a6e', '#d98ca6', '#fdeeda', '#a85a6e', '#5e3049', '#e07a5f', '#81b29a', '#264653', '#ffd166', '#331824'],
    'Shout a number into the canyon and the echo returns a different one. Wrong Number country.'),
  crownPlate(39, 'Firefly Cathedral Marsh', MIDNIGHT_VAULT, 'marsh', 12,
    ['tree', 'mushroom', 'lantern', 'fish', 'flower', 'frog', 'butterfly'],
    ['#0a2e22', '#17573f', '#5ea87a', '#12402e', '#07231a', '#2e7a52', '#3f9e6e', '#ffd60a', '#ff8fa3', '#04150f'],
    'Ten thousand fireflies, and the forger taught a dozen of them to burn the wrong colour.'),
  crownPlate(40, 'Venetian Mask Canal', MIDNIGHT_VAULT, 'canal', 12,
    ['boat', 'house', 'balloon', 'lantern', 'sign', 'bird', 'cat'],
    ['#3a0ca3', '#7209b7', '#f72585', '#4a0e8c', '#2a065e', '#e8c8e8', '#4cc9f0', '#ffd60a', '#80ffdb', '#1a0338'],
    'Every mask on the canal has a twin. The forger swapped the faces behind two of them.'),
  crownPlate(41, 'Amethyst Cave Conservatory', MIDNIGHT_VAULT, 'cave', 12,
    ['mushroom', 'rock', 'lantern', 'star', 'flower', 'butterfly', 'frog'],
    ['#240046', '#5a189a', '#9d4edd', '#3c096c', '#180030', '#6e2ab8', '#b5179e', '#80ffdb', '#ffd60a', '#10001f'],
    'The cave grows crystal flowers that fade when nobody watches. One faded too far.'),
  crownPlate(42, 'Moon Terrace Observatory', MIDNIGHT_VAULT, 'terraces', 12,
    ['house', 'lantern', 'bird', 'frog', 'sign', 'tree', 'tower'],
    ['#1b2a4a', '#33507a', '#8fb8d8', '#243a5e', '#101e38', '#4a7a5e', '#6ea8c4', '#fefae0', '#ffb703', '#0a1424'],
    'Rice terraces mirror the moon in twelve steps. The forger tilted the thirteenth.'),
  crownPlate(43, "The Forger's Crown Study", MIDNIGHT_VAULT, 'market', 12,
    ['lamp', 'sign', 'cat', 'tower', 'lantern', 'house', 'flower'],
    ['#33161f', '#5e2a3a', '#a86a52', '#47202e', '#241016', '#7a5238', '#96684a', '#ffd166', '#90e0a8', '#160a0e'],
    'The forger kept a second study above the first. Everything here is his best work.'),
  crownPlate(44, 'The Crown Verdigris Dome', MIDNIGHT_VAULT, 'glasshouse', 12,
    ['palm', 'tower', 'lantern', 'butterfly', 'flower', 'sign', 'bird'],
    ['#064e3b', '#0f766e', '#99f6e4', '#0b5e52', '#032e2a', '#4a9e62', '#5eead4', '#f59e0b', '#fb7185', '#02211d'],
    'The Crown Dome: twelve forgeries under one roof of glass. Clear it and the atlas is yours.'),
];

/** Forgeries hidden across the sixteen v2 plates (174). */
export function extraForgeries() {
  return EXTRA_SCENES.reduce((sum, s) => sum + s.forgeries, 0);
}

/** The two new wings with their plate and forgery counts, for the map. */
export function wingSummary() {
  const wings = new Map();
  for (const scene of EXTRA_SCENES) {
    if (!wings.has(scene.region)) {
      wings.set(scene.region, { name: scene.region, plates: 0, forgeries: 0, firstId: scene.id, lastId: scene.id });
    }
    const wing = wings.get(scene.region);
    wing.plates += 1;
    wing.forgeries += scene.forgeries;
    wing.lastId = scene.id;
  }
  return [...wings.values()];
}

/** Curator's lore for a plate, or a house line for first-atlas plates. */
export function loreFor(scene) {
  if (scene && scene.lore) return scene.lore;
  if (scene && scene.id >= 37) return 'Midnight Vault plate — the glass here is thick and the tricks are thicker.';
  if (scene && scene.id >= 29) return 'Crown Wing plate — hung in the v2 expansion, denser than the old atlas.';
  return 'First-atlas plate — the original twenty-eight, still hiding their tricks.';
}

/** Is this plate one of the v2 expansion plates? */
export function isExpansionPlate(scene) {
  return !!scene && scene.id >= 29;
}

/** Difficulty band name for a plate, by id and forgery count. */
export function difficultyBand(scene) {
  if (!scene) return '—';
  if (scene.forgeries >= 12) return 'CROWN VAULT';
  if (scene.forgeries >= 11) return 'VAULT';
  if (scene.forgeries >= 10) return 'DEEP';
  if (scene.forgeries >= 8) return 'TRAVELLING';
  return 'HOME';
}

/** The hardest plates in the expansion (12 forgeries), for marathon routes. */
export function crownPlates() {
  return EXTRA_SCENES.filter((s) => s.forgeries >= 12);
}

/** A one-line census of the expansion, honest from the data above. */
export function expansionLine() {
  const wings = wingSummary();
  return wings
    .map((w) => `${w.name}: plates ${w.firstId}–${w.lastId}, ${w.forgeries} forgeries`)
    .join(' · ');
}

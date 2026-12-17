// scenes.js — the atlas itself: 44 glasshouse plates (the original 28
// plus the 16 Crown Wing / Midnight Vault plates from scenes2.js), six
// ways to hunt through them, and the numbers the conservatory
// advertises on its door. Each plate names a biome (which backdrop
// painter grows it), a palette, the motifs that populate it, and how
// many forgeries hide inside it. Forgery counts rise with the plate
// number: 6 on the first plate, 12 on the Crown Dome, 404 hidden
// differences across the whole atlas.

import { EXTRA_SCENES } from './scenes2.js';
import { MARATHON_MODE } from './marathon.js';
import { RELAY_MODE } from './relay.js';

export const GAME_TITLE = 'The Verdigris Conservatory';
export const GAME_SUBTITLE = 'Forged Glasshouse Atlas';

// Palette fields: skyTop, skyMid, skyLow, far (distant silhouettes),
// near (foreground silhouettes), ground, water, accent, accent2, ink.
function plate(id, name, region, biome, forgeries, motifs, palette) {
  return { id, name, region, biome, forgeries, motifs, palette, seed: `verdigris-${id}` };
}

const BASE_SCENES = [
  plate(1, 'Palm Court at Dawn', 'The Home Glasshouse', 'glasshouse', 6,
    ['palm', 'lantern', 'bird', 'flower', 'sign', 'butterfly'],
    ['#7fd4c9', '#c9ecd9', '#fdf3d8', '#4d8f7b', '#2c5f4d', '#7fae5a', '#9fd8d2', '#e4572e', '#f2b134', '#17352b']),
  plate(2, 'Coral Reef Orangery', 'The Home Glasshouse', 'reef', 6,
    ['fish', 'shell', 'star', 'lantern', 'flower', 'boat'],
    ['#1d6f8e', '#2f9db8', '#a8e6dd', '#155e75', '#0d3f52', '#e8d8a8', '#37b8c4', '#ff7a59', '#ffd166', '#0a2e3d']),
  plate(3, 'Desert Observatory', 'The Home Glasshouse', 'desert', 7,
    ['cactus', 'tower', 'star', 'sign', 'rock', 'balloon'],
    ['#f7b267', '#f4845f', '#f27059', '#c65d3b', '#8c3f2a', '#e9c46a', '#f4a261', '#264653', '#2a9d8f', '#3d1d12']),
  plate(4, 'Alpine Village Bells', 'The Home Glasshouse', 'alpine', 7,
    ['pine', 'house', 'lamp', 'sign', 'bird', 'flower'],
    ['#8ecae6', '#cdeffd', '#ffffff', '#5b8e7d', '#2f5d50', '#eef6f0', '#a8dadc', '#e63946', '#f4a261', '#1d3557']),
  plate(5, 'Night Market Lanterns', 'The Travelling Wing', 'market', 7,
    ['lantern', 'house', 'sign', 'cat', 'flower', 'lamp'],
    ['#2b2d5c', '#4a3a75', '#8e5ea2', '#33254d', '#1d1730', '#5c4a7a', '#7a6aa8', '#ffb703', '#fb7185', '#120e24']),
  plate(6, 'Harbour of Paper Boats', 'The Travelling Wing', 'harbor', 7,
    ['boat', 'lamp', 'bird', 'sign', 'house', 'shell'],
    ['#f9c784', '#fcd9a8', '#fff3d6', '#7a9e7e', '#48684e', '#d9c39a', '#5aa9c4', '#e4572e', '#264653', '#22331f']),
  plate(7, 'Forest Shrine Steps', 'The Travelling Wing', 'shrine', 8,
    ['pine', 'lantern', 'mushroom', 'sign', 'bird', 'rock'],
    ['#a7c4a0', '#d9e8c8', '#f7f3d8', '#5a7d5a', '#2e4a34', '#6b8f5e', '#9db89a', '#c1121f', '#f2b134', '#1c2f22']),
  plate(8, 'Volcano Tea Garden', 'The Travelling Wing', 'volcano', 8,
    ['house', 'lantern', 'rock', 'flower', 'bird', 'sign'],
    ['#5c374c', '#a44a5e', '#e88ca0', '#6e2b3a', '#3d1622', '#7a4a3a', '#e4572e', '#ffb703', '#90e0a8', '#260d16']),
  plate(9, 'Ice Fjord Observatory', 'The Travelling Wing', 'fjord', 8,
    ['pine', 'boat', 'star', 'house', 'lamp', 'rock'],
    ['#264653', '#2a7f8e', '#a8dadc', '#3d6e7e', '#1d3a44', '#eef6f8', '#7fc4c9', '#ffb703', '#e63946', '#0f262e']),
  plate(10, 'Savanna Umbrella Trees', 'The Travelling Wing', 'savanna', 8,
    ['tree', 'bird', 'rock', 'flower', 'sign', 'balloon'],
    ['#f4a261', '#f7c98b', '#fdeeda', '#c97b4a', '#8c4a2a', '#e9c46a', '#d9a05b', '#2a9d8f', '#e4572e', '#40220f']),
  plate(11, 'Canyon Echo Bridges', 'The Deep Collection', 'canyon', 8,
    ['cactus', 'rock', 'bird', 'sign', 'tower', 'lantern'],
    ['#f2cc8f', '#f7dfae', '#fdf6e3', '#c1666b', '#8c3f4a', '#e07a5f', '#81b29a', '#3d405b', '#f2b134', '#3a1f24']),
  plate(12, 'Marsh of Fireflies', 'The Deep Collection', 'marsh', 8,
    ['tree', 'mushroom', 'lantern', 'fish', 'flower', 'frog'],
    ['#1b4332', '#2d6a4f', '#95d5b2', '#1f5138', '#0f2e1f', '#40916c', '#52b788', '#ffd60a', '#ff8fa3', '#081c12']),
  plate(13, 'Rooftop Kite Festival', 'The Deep Collection', 'market', 8,
    ['house', 'balloon', 'bird', 'sign', 'lamp', 'cat'],
    ['#ffafcc', '#ffc8dd', '#fff0f5', '#b5838d', '#6d597a', '#e5989b', '#a2d2ff', '#355070', '#ffb703', '#3a2438']),
  plate(14, 'Clockwork Botanical Hall', 'The Deep Collection', 'glasshouse', 8,
    ['tower', 'flower', 'lantern', 'sign', 'butterfly', 'palm'],
    ['#90e0c0', '#c8f2dd', '#fdf8d8', '#4d8f7b', '#27604c', '#8fbf6a', '#a8dadc', '#b5651d', '#e4572e', '#17352b']),
  plate(15, 'Moonlit Rice Terraces', 'The Deep Collection', 'terraces', 8,
    ['house', 'lantern', 'bird', 'frog', 'sign', 'tree'],
    ['#283618', '#606c38', '#dda15e', '#3a4a22', '#1d2810', '#7a8b4a', '#bcb88a', '#fefae0', '#ffb703', '#121a08']),
  plate(16, 'Amber Dune Caravan', 'The Deep Collection', 'desert', 8,
    ['cactus', 'lantern', 'rock', 'sign', 'bird', 'tower'],
    ['#ee9b00', '#f4b942', '#fde9c8', '#ca6702', '#9b2226', '#e9d8a6', '#94d2bd', '#005f73', '#ae2012', '#3d1d05']),
  plate(17, 'Pearl Diver Lagoon', 'The Deep Collection', 'reef', 8,
    ['fish', 'shell', 'boat', 'star', 'flower', 'lantern'],
    ['#0077b6', '#00b4d8', '#caf0f8', '#023e8a', '#03045e', '#e8d8a8', '#48cae4', '#ff7096', '#ffd166', '#02102e']),
  plate(18, 'Snowy Owl Aviary', 'The Deep Collection', 'alpine', 9,
    ['pine', 'bird', 'lamp', 'house', 'sign', 'star'],
    ['#4361ee', '#7a9cc6', '#e8f1f8', '#4a6fa5', '#243a5e', '#f4f8fb', '#b8d4e8', '#ffb703', '#e63946', '#101f38']),
  plate(19, 'Ember Kiln Village', 'The Forgery Vault', 'volcano', 9,
    ['house', 'tower', 'lantern', 'rock', 'sign', 'cat'],
    ['#370617', '#6a040f', '#d00000', '#9d0208', '#370617', '#6a4a3a', '#faa307', '#ffba08', '#e85d04', '#1a030a']),
  plate(20, 'Tidepool Lighthouse', 'The Forgery Vault', 'harbor', 9,
    ['tower', 'boat', 'shell', 'bird', 'lamp', 'fish'],
    ['#457b9d', '#a8dadc', '#f1faee', '#5a8a9e', '#2a4a5e', '#e8d8a8', '#6ab0c4', '#e63946', '#ffb703', '#16282e']),
  plate(21, 'Bamboo Rain Pavilion', 'The Forgery Vault', 'shrine', 9,
    ['pine', 'house', 'lantern', 'frog', 'sign', 'mushroom'],
    ['#588157', '#a3b18a', '#dad7cd', '#3a5a40', '#1e3524', '#6a8a5e', '#9db89a', '#bc4749', '#f2e8cf', '#14241a']),
  plate(22, 'Aurora Fjord Camp', 'The Forgery Vault', 'fjord', 9,
    ['pine', 'house', 'star', 'lamp', 'boat', 'rock'],
    ['#0b132b', '#1c2541', '#3a506b', '#243a5e', '#0f1c2e', '#dfe9f2', '#5bc0be', '#80ffdb', '#ffb703', '#050a18']),
  plate(23, 'Carnival Canal Parade', 'The Forgery Vault', 'canal', 9,
    ['boat', 'house', 'balloon', 'lantern', 'sign', 'bird'],
    ['#7209b7', '#b5179e', '#f72585', '#560bad', '#3a0ca3', '#e8c8e8', '#4cc9f0', '#ffd60a', '#80ffdb', '#24003d']),
  plate(24, 'Golden Hour Vineyard', 'The Forgery Vault', 'terraces', 9,
    ['tree', 'house', 'windmill', 'sign', 'flower', 'bird'],
    ['#e76f51', '#f4a261', '#e9c46a', '#bc6c25', '#606c38', '#dda15e', '#a7c957', '#283618', '#fefae0', '#331a08']),
  plate(25, 'Crystal Cave Garden', 'The Forgery Vault', 'cave', 9,
    ['mushroom', 'rock', 'lantern', 'star', 'flower', 'butterfly'],
    ['#3a0ca3', '#7209b7', '#b5179e', '#4361ee', '#240046', '#5a189a', '#9d4edd', '#80ffdb', '#ffd60a', '#150030']),
  plate(26, 'Storm Petrel Cliffs', 'The Forgery Vault', 'harbor', 10,
    ['bird', 'tower', 'rock', 'boat', 'lamp', 'sign'],
    ['#5a6c7d', '#8fa3b3', '#dfe8ee', '#4a5a6a', '#2a3644', '#7a8a94', '#5a90a8', '#ffb703', '#e63946', '#141e28']),
  plate(27, 'The Forger’s Own Study', 'The Forgery Vault', 'market', 10,
    ['lamp', 'sign', 'cat', 'tower', 'lantern', 'house'],
    ['#4a2c2a', '#7a4a3a', '#c89a6a', '#5e3a2e', '#33201c', '#8a6a4e', '#a87a52', '#ffd166', '#90e0a8', '#1e100c']),
  plate(28, 'Grand Verdigris Dome', 'The Forgery Vault', 'glasshouse', 10,
    ['palm', 'tower', 'lantern', 'butterfly', 'flower', 'sign'],
    ['#0f766e', '#2dd4bf', '#ccfbf1', '#115e59', '#042f2e', '#5a9e6a', '#7dd3d8', '#f59e0b', '#fb7185', '#022c26']),
];

/** The full 44-plate atlas: original 28, then the v2 expansion 16. */
export const SCENES = [...BASE_SCENES, ...EXTRA_SCENES];

/** The six ways to hunt a plate (Marathon and Relay joined in v2). */
export const MODES = [
  {
    id: 'expedition', name: 'Expedition', tag: 'CAMPAIGN',
    blurb: 'Walk the atlas plate by plate. Stars for clean hunts.',
    hints: 3, mistakeLimit: 0, timed: false, mirror: false,
  },
  {
    id: 'blitz', name: 'Blitz', tag: 'TIMED',
    blurb: 'Ninety seconds. Finds +4s, misses −5s.',
    hints: 2, mistakeLimit: 0, timed: true, mirror: false, startTime: 90,
  },
  {
    id: 'zen', name: 'Zen Garden', tag: 'NO FAIL',
    blurb: 'No clock, no penalties, endless hints.',
    hints: 99, mistakeLimit: 0, timed: false, mirror: false,
  },
  {
    id: 'mirror', name: 'Mirror Daily', tag: 'DAILY TWIST',
    blurb: 'Today’s plate, forged panel mirrored.',
    hints: 3, mistakeLimit: 0, timed: false, mirror: true,
  },
  MARATHON_MODE,
  RELAY_MODE,
];

/** Difficulty stars 1–5 for a plate, from its forgery count and position. */
export function sceneStars(scene) {
  return Math.min(5, 1 + Math.floor((scene.id - 1) / 7) + (scene.forgeries >= 10 ? 1 : 0));
}

/** Total forgeries registered across the atlas (404). */
export function totalForgeries() {
  return SCENES.reduce((sum, s) => sum + s.forgeries, 0);
}

/** The plate the Mirror Daily serves today, rotating by calendar day. */
export function dailySceneIndex(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return ((day % SCENES.length) + SCENES.length) % SCENES.length;
}

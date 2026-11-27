// Tuning, colours, and the six stages of the escape. One place holds every
// number the simulation and the renderer share, so a stage can be retuned
// without hunting through the drawing code.

export const FIELD = { width: 1280, height: 720, groundY: 600 };
export const STEP = 1 / 60;
export const GRAVITY = 2100;
export const JUMP_SPEED = 760;

export const TURKEY = {
  width: 64,
  height: 58,
  runSpeed: 340,
  hideSpeed: 90,
  invulnerableSeconds: 2,
};

export const FARMER = {
  width: 72,
  height: 96,
  patrolSpeed: 150,
  chaseSpeed: 330,
  sprintSpeed: 375,
  searchSpeed: 110,
  catchDistance: 46,
};

export const LIVES_START = 3;
export const LEVEL_LENGTH = 2600;
export const LEVEL_BONUS = 100;

// Six stages, farmyard to kitchen to freedom. Each stage names its ground,
// its backdrop props, and how crowded its hazards are.
export const LEVELS = [
  {
    name: '1 · Farmyard',
    hud: 'FARMYARD',
    sky: ['#f7b267', '#f4845f'],
    ground: '#8a5a33',
    grass: '#c98f2e',
    prop: 'fence',
    knifeEvery: 520,
    ovenCount: 1,
    cornCount: 7,
    hayCount: 2,
  },
  {
    name: '2 · Cornfield',
    hud: 'CORNFIELD',
    sky: ['#f9c784', '#e8833a'],
    ground: '#7a4a26',
    grass: '#d9a441',
    prop: 'cornstalks',
    knifeEvery: 470,
    ovenCount: 1,
    cornCount: 9,
    hayCount: 2,
  },
  {
    name: '3 · Old Barn',
    hud: 'BARN',
    sky: ['#e8a87c', '#b5654a'],
    ground: '#6e3f22',
    grass: '#a67c52',
    prop: 'barn',
    knifeEvery: 430,
    ovenCount: 2,
    cornCount: 8,
    hayCount: 3,
  },
  {
    name: '4 · Autumn Woods',
    hud: 'WOODS',
    sky: ['#f2a65a', '#c96f2e'],
    ground: '#5d3a1e',
    grass: '#b8742a',
    prop: 'trees',
    knifeEvery: 390,
    ovenCount: 2,
    cornCount: 8,
    hayCount: 3,
  },
  {
    name: '5 · Farmhouse Kitchen',
    hud: 'KITCHEN',
    sky: ['#d98e4a', '#8f4a2a'],
    ground: '#7c4a2d',
    grass: '#c98d4b',
    prop: 'kitchen',
    knifeEvery: 350,
    ovenCount: 3,
    cornCount: 7,
    hayCount: 2,
  },
  {
    name: '6 · Freedom Gate',
    hud: 'FREEDOM',
    sky: ['#f7c948', '#f4845f'],
    ground: '#6b4423',
    grass: '#e0a83c',
    prop: 'gate',
    knifeEvery: 330,
    ovenCount: 3,
    cornCount: 9,
    hayCount: 3,
  },
];

export const PALETTE = {
  turkeyBody: '#7a4a21',
  turkeyWing: '#5d3617',
  turkeyTail: ['#c1440e', '#e07b39', '#f2a541', '#8c2f0b', '#d95d39'],
  turkeyHead: '#e8e0d0',
  turkeyBeak: '#e8a33c',
  turkeyWattle: '#d63a2f',
  turkeyLeg: '#e8a33c',
  farmerHat: '#d9b23c',
  farmerShirt: '#3a6ea5',
  farmerOveralls: '#2b4c7e',
  farmerSkin: '#e8b98a',
  farmerBeard: '#6b4423',
  knifeBlade: '#dfe5ec',
  knifeEdge: '#ffffff',
  knifeHandle: '#4a2c14',
  ovenBody: '#3d3d46',
  ovenGlow: '#ff6b35',
  ovenDoor: '#1c1c22',
  cornYellow: '#f2c94c',
  cornGreen: '#4a7c2f',
  feather: '#f2e8d5',
  hay: '#d9a441',
  hayDark: '#b57f22',
  panel: 'rgba(28, 16, 8, 0.88)',
  panelEdge: '#f2a541',
  text: '#fff6e8',
  muted: '#e8c9a0',
  hud: 'rgba(28, 16, 8, 0.82)',
  alertLow: '#7bc950',
  alertHigh: '#e63946',
  heart: '#e63946',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const BEST_KEY = 'turkey-escape.best.v3';

export const SOUND = { enabled: true };

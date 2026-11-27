// Screenshot staging: ?shot=start|play|chase|end (with &seed=N and
// &variant=N) paints one fixed, deterministic scene instead of running the
// loop, twice, then sets window.__shotReady. The scenes are built from the
// same world the player runs in — no special-case drawing, no borrowed
// images — so every screenshot is a real render of the game's own code.

import { FIELD, TURKEY } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function groundY() {
  return FIELD.groundY - TURKEY.height;
}

export function stageShot(name, world, variant, outcome) {
  const state = world.state;
  world.reset();
  state.time = 0.5;

  if (name === 'play') {
    world.buildStage(1);
    state.levelIndex = 1;
    state.score = 340;
    state.distanceMetres = 214;
    state.maxX = 900;
    state.corn = 6;
    state.feathers = 1;
    state.lives = 3;
    state.time = 1.2;
    state.turkey.x = 900;
    state.turkey.y = groundY() - 120;
    state.turkey.vy = -260;
    state.turkey.onGround = false;
    state.turkey.runPhase = 2.1;
    state.farmer.x = 618;
    state.farmer.mode = 'chase';
    state.farmer.alert = 0.55;
    state.farmer.lastSeenX = 900;
    const knife = state.knives[1];
    if (knife) {
      knife.state = 'falling';
      knife.x = 990;
      knife.y = 290;
      knife.vy = 300;
    }
    const oven = state.ovens[0];
    if (oven) {
      oven.hot = true;
      oven.timer = 0.4;
      oven.x = 1180;
    }
    state.banner = '';
    state.bannerTimer = 0;
    return { screen: SCREEN_PLAY };
  }

  if (name === 'chase') {
    world.buildStage(4);
    state.levelIndex = 4;
    state.score = 780;
    state.distanceMetres = 480;
    state.maxX = 1500;
    state.corn = 11;
    state.feathers = 2;
    state.lives = 2;
    state.time = 2.0;
    state.turkey.x = 1560;
    state.turkey.y = groundY();
    state.turkey.runPhase = 4.4;
    state.farmer.x = 1384;
    state.farmer.mode = 'sprint';
    state.farmer.alert = 0.92;
    state.farmer.lastSeenX = 1560;
    state.thrown = [
      { x: 1470, y: 430, vx: 430, vy: -60, spin: 1.2, width: 34, height: 14 },
    ];
    const knife = state.knives[2];
    if (knife) {
      knife.state = 'falling';
      knife.x = 1660;
      knife.y = 240;
      knife.vy = 320;
    }
    // Keep the ovens clear of the turkey: one behind, two well ahead,
    // at different x positions so none stacks on another.
    const ovenTargets = [1080, 1900, 2320];
    state.ovens.forEach((o, i) => {
      o.x = ovenTargets[i] ?? o.x;
    });
    const oven = state.ovens[1] || state.ovens[0];
    if (oven) {
      oven.hot = true;
      oven.timer = 0.5;
    }
    state.banner = '5 · Farmhouse Kitchen';
    state.bannerTimer = 2.2;
    return { screen: SCREEN_PLAY };
  }

  if (name === 'end') {
    world.buildStage(5);
    state.levelIndex = 5;
    state.score = 1250;
    state.distanceMetres = 612;
    state.maxX = 2540;
    state.corn = 14;
    state.feathers = 2;
    state.lives = 2;
    state.time = 3.0;
    if (outcome === 'caught') {
      state.outcome = 'caught';
      state.lives = 0;
      state.turkey.x = 800;
      state.turkey.y = groundY();
      state.farmer.x = 766;
      state.farmer.mode = 'chase';
      state.farmer.alert = 1;
    } else {
      state.outcome = 'escaped';
      state.turkey.x = 2450;
      state.turkey.y = groundY();
      state.farmer.x = 1750;
      state.farmer.mode = 'patrol';
      state.farmer.alert = 0.1;
    }
    return { screen: SCREEN_OVER };
  }

  // start (the cover): the title screen over stage 1, with a lived-in HUD.
  state.score = 120;
  state.distanceMetres = 86;
  state.maxX = 420;
  state.corn = 4;
  state.feathers = 0;
  state.lives = 3;
  state.farmer.alert = 0.6;
  state.banner = '';
  state.bannerTimer = 0;
  return { screen: SCREEN_TITLE };
}

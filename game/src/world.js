// The simulation: one turkey, one farmer, and the hazards of each stage.
// Everything advances in fixed steps from the seeded stream, so the same
// seed and the same inputs always play the same run. The renderer never
// touches this state except to read it.

import {
  FARMER,
  FIELD,
  GRAVITY,
  JUMP_SPEED,
  LEVEL_BONUS,
  LEVEL_LENGTH,
  LEVELS,
  LIVES_START,
  TURKEY,
} from './config.js';
import { createRandom, pickInt } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_LEVEL = 4;
export const EVENT_OVER = 8;
export const EVENT_SPOTTED = 16;
export const EVENT_ESCAPED = 32;

const KNIFE_FALL_SPEED = 620;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random, variant, baseSeed) {
  const state = {
    levelIndex: 0,
    score: 0,
    lives: LIVES_START,
    corn: 0,
    feathers: 0,
    distanceMetres: 0,
    maxX: 120,
    time: 0,
    banner: '',
    bannerTimer: 0,
    outcome: null,
    turkey: { x: 120, y: 0, vy: 0, onGround: true, hidden: false, invuln: 0, facing: 1, runPhase: 0 },
    farmer: { x: -180, mode: 'patrol', alert: 0, searchTimer: 0, throwTimer: 2.4, lastSeenX: 120 },
    knives: [],
    thrown: [],
    ovens: [],
    hays: [],
    pickups: [],
    gateX: LEVEL_LENGTH,
  };
  state.turkey.y = FIELD.groundY - TURKEY.height;

  function buildStage(levelIndex) {
    const level = LEVELS[levelIndex];
    const stageRandom = createRandom((baseSeed || 1) + levelIndex * 7919);
    const knives = [];
    const spacing = Math.max(240, level.knifeEvery / variant.knifeRate);
    for (let x = 620; x < LEVEL_LENGTH - 220; x += spacing) {
      knives.push({
        x: x + pickInt(stageRandom, -40, 40),
        y: -90,
        vy: 0,
        width: 26,
        height: 64,
        state: 'waiting',
        stuckTimer: 0,
      });
    }
    const ovens = [];
    const ovenXs = [900, 1500, 2100];
    for (let i = 0; i < Math.min(level.ovenCount, ovenXs.length); i += 1) {
      if (variant.ovenRate < 0.8 && i > 0) break;
      ovens.push({
        x: ovenXs[i] + pickInt(stageRandom, -30, 30),
        width: 110,
        height: 120,
        hot: false,
        timer: pickInt(stageRandom, 0, 18) / 10,
        hitDone: false,
      });
    }
    const hays = [];
    for (let i = 0; i < level.hayCount; i += 1) {
      hays.push({ x: 480 + i * 620 + pickInt(stageRandom, -50, 50), width: 120, height: 74 });
    }
    const pickups = [];
    for (let i = 0; i < level.cornCount; i += 1) {
      const x = 340 + i * ((LEVEL_LENGTH - 560) / Math.max(1, level.cornCount - 1));
      pickups.push({
        x: x + pickInt(stageRandom, -30, 30),
        y: FIELD.groundY - 96 - pickInt(stageRandom, 0, 40),
        width: 30,
        height: 30,
        kind: 'corn',
        taken: false,
        bob: pickInt(stageRandom, 0, 59) / 60,
      });
    }
    for (let i = 0; i < 2; i += 1) {
      pickups.push({
        x: 700 + i * 1100 + pickInt(stageRandom, -40, 40),
        y: FIELD.groundY - 150,
        width: 30,
        height: 30,
        kind: 'feather',
        taken: false,
        bob: 0,
      });
    }
    state.knives = knives;
    state.ovens = ovens;
    state.hays = hays;
    state.pickups = pickups;
    state.thrown = [];
    state.gateX = LEVEL_LENGTH;
    state.turkey.x = 120;
    state.turkey.y = FIELD.groundY - TURKEY.height;
    state.turkey.vy = 0;
    state.turkey.hidden = false;
    state.turkey.invuln = 0;
    state.farmer.x = -180;
    state.farmer.alert = 0;
    state.farmer.mode = 'patrol';
    state.farmer.throwTimer = 2.4;
    state.maxX = 120;
  }

  function hitTurkey(events) {
    if (state.turkey.invuln > 0 || state.outcome) return events;
    state.lives -= 1;
    state.turkey.invuln = TURKEY.invulnerableSeconds;
    state.turkey.hidden = false;
    state.farmer.x = Math.max(-180, state.farmer.x - 420);
    state.farmer.alert = Math.min(1, state.farmer.alert + 0.3);
    if (state.lives <= 0) {
      state.outcome = 'caught';
      return events | EVENT_HIT | EVENT_OVER;
    }
    return events | EVENT_HIT;
  }

  function step(dt, moveDir, jumpPressed, hiding, now) {
    let events = 0;
    if (state.outcome) return events;
    state.time += dt;
    if (state.bannerTimer > 0) state.bannerTimer -= dt;

    const turkey = state.turkey;
    const farmer = state.farmer;
    const speed = hiding && variant.hideEnabled ? TURKEY.hideSpeed : variant.runSpeed;

    // Hiding: still, crouched beside a hay bale, the farmer loses the trail.
    let nearHay = false;
    for (const hay of state.hays) {
      if (Math.abs(turkey.x + TURKEY.width / 2 - (hay.x + hay.width / 2)) < 90) nearHay = true;
    }
    const wantsHide = hiding && variant.hideEnabled && nearHay && turkey.onGround && moveDir === 0;
    turkey.hidden = wantsHide;

    if (moveDir !== 0) turkey.facing = moveDir;
    turkey.x += moveDir * speed * dt;
    turkey.x = Math.max(40, Math.min(LEVEL_LENGTH + 60, turkey.x));
    if (moveDir !== 0) turkey.runPhase += dt * 11;
    if (jumpPressed && turkey.onGround && !turkey.hidden) {
      turkey.vy = -JUMP_SPEED;
      turkey.onGround = false;
    }
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    const floorY = FIELD.groundY - TURKEY.height;
    if (turkey.y >= floorY) {
      turkey.y = floorY;
      turkey.vy = 0;
      turkey.onGround = true;
    }
    if (turkey.invuln > 0) turkey.invuln -= dt;
    if (turkey.x > state.maxX) {
      const gained = Math.floor((turkey.x - state.maxX) / 50);
      state.score += gained;
      state.distanceMetres += gained;
      state.maxX = turkey.x;
    }

    // The farmer: patrols, chases, searches, corners. Alert is the memory
    // of the chase — it rises in sight, falls while the turkey hides.
    const gap = turkey.x - farmer.x;
    const inSight = !turkey.hidden && gap > 0 && gap < 560;
    if (inSight) {
      const before = farmer.alert;
      farmer.alert = Math.min(1, farmer.alert + variant.alertGain * dt * 0.9);
      farmer.lastSeenX = turkey.x;
      if (before < 0.35 && farmer.alert >= 0.35) events |= EVENT_SPOTTED;
    } else if (turkey.hidden) {
      farmer.alert = Math.max(0, farmer.alert - dt * 0.45);
    } else {
      farmer.alert = Math.max(0, farmer.alert - dt * 0.08);
    }
    if (!variant.farmerChase) {
      farmer.mode = 'patrol';
    } else if (turkey.hidden || farmer.alert < 0.12) {
      farmer.mode = farmer.alert > 0.05 ? 'search' : 'patrol';
    } else if (farmer.alert >= 0.7) {
      farmer.mode = 'sprint';
    } else {
      farmer.mode = 'chase';
    }
    const farmerSpeed =
      farmer.mode === 'sprint'
        ? FARMER.sprintSpeed
        : farmer.mode === 'chase'
          ? FARMER.chaseSpeed
          : farmer.mode === 'search'
            ? FARMER.searchSpeed
            : FARMER.patrolSpeed;
    const targetX = farmer.mode === 'search' ? farmer.lastSeenX : turkey.x;
    if (farmer.x < targetX - 10) farmer.x += farmerSpeed * dt;
    else if (farmer.x > targetX + 10) farmer.x -= farmerSpeed * 0.6 * dt;

    // Caught by the farmer's hands.
    if (
      variant.farmerChase &&
      !turkey.hidden &&
      Math.abs(turkey.x - farmer.x) < FARMER.catchDistance &&
      Math.abs(turkey.y - (FIELD.groundY - TURKEY.height)) < 70
    ) {
      events |= hitTurkey(events);
      if (state.outcome) return events;
    }

    // Thrown carving knives, only while the farmer is chasing.
    if (variant.farmerChase && (farmer.mode === 'chase' || farmer.mode === 'sprint')) {
      farmer.throwTimer -= dt;
      if (farmer.throwTimer <= 0 && gap > 180 && gap < 640) {
        farmer.throwTimer = 3.1;
        state.thrown.push({
          x: farmer.x + 50,
          y: FIELD.groundY - 130,
          vx: 430,
          vy: -160,
          spin: 0,
          width: 34,
          height: 14,
        });
      }
    }
    for (const knife of state.thrown) {
      knife.x += knife.vx * dt;
      knife.y += knife.vy * dt;
      knife.vy += GRAVITY * 0.7 * dt;
      knife.spin += dt * 9;
      if (knife.y > FIELD.groundY - 10) knife.dead = true;
      if (
        !knife.dead &&
        overlaps(
          { x: turkey.x, y: turkey.y, width: TURKEY.width, height: TURKEY.height },
          { x: knife.x, y: knife.y, width: knife.width, height: knife.height },
        )
      ) {
        knife.dead = true;
        events |= hitTurkey(events);
        if (state.outcome) return events;
      }
    }
    state.thrown = state.thrown.filter((k) => !k.dead && k.x < LEVEL_LENGTH + 200);

    // Falling knives drop when the turkey runs under them.
    for (const knife of state.knives) {
      if (knife.state === 'waiting' && turkey.x > knife.x - 380 && turkey.x < knife.x + 120) {
        knife.state = 'falling';
        knife.vy = 60;
      } else if (knife.state === 'falling') {
        knife.vy += GRAVITY * 1.4 * dt;
        knife.y += knife.vy * dt;
        if (knife.y + knife.height >= FIELD.groundY) {
          knife.y = FIELD.groundY - knife.height;
          knife.state = 'stuck';
          knife.stuckTimer = 1.6;
        }
        if (
          overlaps(
            { x: turkey.x, y: turkey.y, width: TURKEY.width, height: TURKEY.height },
            { x: knife.x, y: knife.y, width: knife.width, height: knife.height },
          )
        ) {
          knife.state = 'stuck';
          knife.stuckTimer = 1.6;
          events |= hitTurkey(events);
          if (state.outcome) return events;
        }
      } else if (knife.state === 'stuck') {
        knife.stuckTimer -= dt;
        if (knife.stuckTimer <= 0) knife.state = 'gone';
      }
    }

    // Ovens glow hot on a cycle; a hot oven burns.
    for (const oven of state.ovens) {
      oven.timer += dt;
      const cycle = oven.timer % 3.2;
      const wasHot = oven.hot;
      oven.hot = cycle < 1.3;
      if (!oven.hot && wasHot) oven.hitDone = false;
      if (
        oven.hot &&
        !oven.hitDone &&
        overlaps(
          { x: turkey.x, y: turkey.y, width: TURKEY.width, height: TURKEY.height },
          { x: oven.x + 8, y: FIELD.groundY - oven.height, width: oven.width - 16, height: oven.height },
        )
      ) {
        oven.hitDone = true;
        events |= hitTurkey(events);
        if (state.outcome) return events;
      }
    }

    // Corn and feathers.
    for (const pickup of state.pickups) {
      if (pickup.taken) continue;
      if (
        overlaps(
          { x: turkey.x, y: turkey.y, width: TURKEY.width, height: TURKEY.height },
          { x: pickup.x, y: pickup.y, width: pickup.width, height: pickup.height },
        )
      ) {
        pickup.taken = true;
        if (pickup.kind === 'corn') {
          state.corn += 1;
          state.score += 10;
        } else {
          state.feathers += 1;
          state.score += 25;
        }
        events |= EVENT_PICKUP;
      }
    }

    // The gate at the end of the stage.
    if (turkey.x >= state.gateX) {
      state.score += LEVEL_BONUS;
      if (state.levelIndex >= variant.stageCount - 1) {
        state.outcome = 'escaped';
        return events | EVENT_ESCAPED | EVENT_OVER;
      }
      state.levelIndex += 1;
      buildStage(state.levelIndex);
      state.banner = LEVELS[state.levelIndex].name;
      state.bannerTimer = 2.2;
      return events | EVENT_LEVEL;
    }
    void now;
    void random;
    return events;
  }

  function reset() {
    state.levelIndex = 0;
    state.score = 0;
    state.lives = LIVES_START;
    state.corn = 0;
    state.feathers = 0;
    state.distanceMetres = 0;
    state.time = 0;
    state.outcome = null;
    state.banner = LEVELS[0].name;
    state.bannerTimer = 2.2;
    buildStage(0);
  }

  reset();
  return { state, step, reset, buildStage };
}

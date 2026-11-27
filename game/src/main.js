// Boot and the one loop: input every frame, the world in fixed 1/60 s
// steps, the renderer painting what is there. Four screens: title, play,
// paused, and over (caught or escaped), each with a restart.
// ?seed=N fixes the stage layouts. ?variant=1|2|3 picks a variant.
// ?shot=start|play|chase|end stages one screenshot scene instead.

import { BEST_KEY, LIVES_START, STEP } from './config.js';
import { createRandom, hashSeed } from './random.js';
import { createWorld, EVENT_ESCAPED, EVENT_HIT, EVENT_LEVEL, EVENT_OVER, EVENT_PICKUP, EVENT_SPOTTED } from './world.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import {
  createRenderer,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';
import { pickVariant } from './variants.js';
import {
  isMuted,
  setMuted,
  soundCaught,
  soundGobble,
  soundHit,
  soundLevel,
  soundPickup,
  soundSpotted,
  soundWin,
  unlockAudio,
} from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const outcome = params.get('outcome') || 'escaped';
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : hashSeed('turkey-escape');
const variant = pickVariant(params.get('variant'));

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed), variant, seed);
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function runShot(name) {
  const staged = stageShot(name, world, variant, outcome);
  const best = Math.max(readBest(), name === 'end' ? world.state.score : 0);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, staged.screen, { best, variant });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    unlockAudio();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    soundGobble();
    announce(`Playing. ${LIVES_START} lives. ${variant.stageCount} stages to the Freedom Gate.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    if (world.state.outcome === 'escaped') soundWin();
    else soundCaught();
    announce(
      world.state.outcome === 'escaped'
        ? `Escaped! Score ${world.state.score}. Best ${best}.`
        : `Caught. Score ${world.state.score}. Best ${best}.`,
    );
  }

  function handleEvents(events) {
    if (events & EVENT_PICKUP) soundPickup();
    if (events & EVENT_SPOTTED) soundSpotted();
    if (events & EVENT_HIT) soundHit();
    if (events & EVENT_LEVEL) {
      soundLevel();
      announce(`Stage ${world.state.levelIndex + 1} of ${variant.stageCount}.`);
    }
    if (events & EVENT_ESCAPED) announce('Escaped!');
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    // Input is taken exactly once per frame; one-shot presses are queued
    // in input.js, so a tap between frames is never lost or counted twice.
    const actions = input.takeActions();
    let jumpQueued = Boolean(actions & ACTION_JUMP);

    if (actions & ACTION_MUTE) {
      setMuted(!isMuted());
      announce(isMuted() ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (screen === SCREEN_PAUSED && actions & (ACTION_PAUSE | ACTION_CONFIRM | ACTION_JUMP)) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (actions & (ACTION_CONFIRM | ACTION_JUMP) && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
      jumpQueued = false;
    }

    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        if (screen === SCREEN_PLAY) {
          const events = world.step(STEP, input.direction(), jumpQueued, input.hiding(), 0);
          jumpQueued = false;
          handleEvents(events);
        } else {
          world.state.time += STEP;
        }
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, { best, variant });
  }

  // R restarts from the end screen or mid-run.
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyR' && !event.repeat) {
      if (screen === SCREEN_OVER || screen === SCREEN_PLAY || screen === SCREEN_PAUSED) startGame();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Turkey Escape. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

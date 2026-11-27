// Keyboard and mouse input. Held keys steer; presses are queued once and
// taken once, so a tap between frames is never lost or double-counted.
// A mouse click confirms on menus and jumps while running.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;
export const ACTION_MUTE = 8;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW', 'Space']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Enter', 'Space']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);

export function createInput(target) {
  let left = false;
  let right = false;
  let down = false;
  let actions = 0;

  function press(flag, event) {
    if (!event.repeat) actions |= flag;
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (DOWN.has(event.code)) down = true;
    else if (UP.has(event.code)) press(ACTION_JUMP, event);
    else if (CONFIRM.has(event.code) && event.code !== 'Space') press(ACTION_CONFIRM, event);
    else if (PAUSE.has(event.code)) press(ACTION_PAUSE, event);
    else if (MUTE.has(event.code)) press(ACTION_MUTE, event);
    else return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (DOWN.has(event.code)) down = false;
  });
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    down = false;
  });
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_CONFIRM | ACTION_JUMP;
  });

  return {
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    hiding() {
      return down;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}

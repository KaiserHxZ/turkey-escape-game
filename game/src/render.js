// Drawing only: world state in, pixels out. The playfield is a fixed
// 1280x720 canvas, so a screenshot is exactly the game the player sees.
// Every figure is drawn from shapes here — the turkey, the farmer, the
// oven and the carving knife are this file's own autumn art, no assets.

import { FIELD, FONT, LEVEL_LENGTH, LEVELS, PALETTE, TURKEY } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const fonts = new Map();

  function text(value, x, y, size, color, align, weight) {
    const key = `${size}|${weight || ''}`;
    if (!fonts.has(key)) fonts.set(key, `${weight || ''} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function cameraX(state) {
    return Math.max(0, Math.min(LEVEL_LENGTH - FIELD.width, state.turkey.x - 320));
  }

  /** The turkey, drawn at screen coords. runPhase animates the legs. */
  function drawTurkeyAt(x, y, runPhase, facing, hidden, blink) {
    if (hidden) {
      context.fillStyle = PALETTE.hay;
      context.beginPath();
      context.ellipse(x + 32, y + 44, 52, 26, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = PALETTE.hayDark;
      for (let i = 0; i < 5; i += 1) {
        context.fillRect(x + 6 + i * 18, y + 30 + (i % 2) * 6, 14, 3);
      }
      // One tail feather gives the hiding place away — just barely.
      context.fillStyle = PALETTE.turkeyTail[0];
      context.beginPath();
      context.ellipse(x + 52, y + 18, 10, 18, 0.5, 0, Math.PI * 2);
      context.fill();
      return;
    }
    if (blink && Math.floor(blink * 10) % 2 === 0) context.globalAlpha = 0.45;
    const cx = x + TURKEY.width / 2;
    const step = Math.sin(runPhase) * 8;
    // Tail fan: five feathers.
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.45;
      context.save();
      context.translate(cx - facing * 8, y + 26);
      context.rotate(facing * angle * 0.4 - 0.2 + (i - 2) * 0.28);
      context.fillStyle = PALETTE.turkeyTail[i];
      context.beginPath();
      context.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = 'rgba(255,255,255,0.25)';
      context.beginPath();
      context.ellipse(0, -34, 4, 12, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
    // Legs.
    context.strokeStyle = PALETTE.turkeyLeg;
    context.lineWidth = 5;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(cx - 10, y + 46);
    context.lineTo(cx - 10 + step, y + 58);
    context.moveTo(cx + 10, y + 46);
    context.lineTo(cx + 10 - step, y + 58);
    context.stroke();
    // Body.
    context.fillStyle = PALETTE.turkeyBody;
    context.beginPath();
    context.ellipse(cx, y + 30, 32, 22, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.turkeyWing;
    context.beginPath();
    context.ellipse(cx - facing * 4, y + 30, 18, 12, -0.3, 0, Math.PI * 2);
    context.fill();
    // Head, beak, wattle, eye.
    const hx = cx + facing * 26;
    context.fillStyle = PALETTE.turkeyHead;
    context.beginPath();
    context.arc(hx, y + 6, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.turkeyBeak;
    context.beginPath();
    context.moveTo(hx + facing * 10, y + 4);
    context.lineTo(hx + facing * 24, y + 8);
    context.lineTo(hx + facing * 10, y + 12);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.turkeyWattle;
    context.beginPath();
    context.ellipse(hx + facing * 6, y + 18, 4, 8, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#1c1c22';
    context.beginPath();
    context.arc(hx + facing * 5, y + 3, 2.5, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
  }

  /** The farmer, drawn at screen coords, holding a carving knife. */
  function drawFarmerAt(x, y, mode, time) {
    const step = Math.sin(time * 9) * 7;
    context.strokeStyle = '#22242a';
    context.lineWidth = 7;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(x + 28, y + 62);
    context.lineTo(x + 28 + step, y + 94);
    context.moveTo(x + 46, y + 62);
    context.lineTo(x + 46 - step, y + 94);
    context.stroke();
    // Overalls and shirt.
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(x + 18, y + 44, 38, 34);
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(x + 14, y + 28, 46, 20);
    context.fillStyle = '#c9ced6';
    context.fillRect(x + 28, y + 44, 5, 22);
    context.fillRect(x + 42, y + 44, 5, 22);
    // Arm + carving knife.
    context.strokeStyle = PALETTE.farmerSkin;
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(x + 52, y + 34);
    context.lineTo(x + 70, y + 52);
    context.stroke();
    context.fillStyle = PALETTE.knifeBlade;
    context.beginPath();
    context.moveTo(x + 70, y + 48);
    context.lineTo(x + 92, y + 60);
    context.lineTo(x + 70, y + 62);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.knifeHandle;
    context.fillRect(x + 64, y + 46, 10, 7);
    // Head, beard, hat.
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(x + 37, y + 16, 14, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.farmerBeard;
    context.beginPath();
    context.arc(x + 37, y + 22, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    context.fill();
    context.fillStyle = '#1c1c22';
    context.beginPath();
    context.arc(x + 42, y + 13, 2.5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.farmerHat;
    context.fillRect(x + 18, y - 2, 40, 6);
    context.fillRect(x + 24, y - 16, 28, 15);
    // Alert mark.
    if (mode === 'chase' || mode === 'sprint') {
      text('!', x + 37, y - 24, 34, '#e63946', 'center', 'bold');
    } else if (mode === 'search') {
      text('?', x + 37, y - 24, 30, '#f2c94c', 'center', 'bold');
    }
  }

  /** An oven at screen coords; hot ovens glow and show flames. */
  function drawOvenAt(x, y, hot, time) {
    context.fillStyle = PALETTE.ovenBody;
    roundRect(context, x, y, 110, 120, 8);
    context.fill();
    context.fillStyle = PALETTE.ovenDoor;
    roundRect(context, x + 14, y + 42, 82, 56, 6);
    context.fill();
    context.fillStyle = hot ? PALETTE.ovenGlow : '#5a3a28';
    roundRect(context, x + 22, y + 50, 66, 40, 4);
    context.fill();
    if (hot) {
      const flicker = Math.sin(time * 14) * 4;
      context.fillStyle = '#ffb703';
      for (let i = 0; i < 3; i += 1) {
        context.beginPath();
        context.moveTo(x + 30 + i * 22, y + 46);
        context.lineTo(x + 38 + i * 22, y + 26 + flicker * (i % 2 ? 1 : -1));
        context.lineTo(x + 46 + i * 22, y + 46);
        context.closePath();
        context.fill();
      }
      text('HOT!', x + 55, y - 8, 22, '#ff6b35', 'center', 'bold');
    }
    context.fillStyle = '#eef1f5';
    context.fillRect(x + 18, y + 10, 74, 10);
    text('OVEN', x + 55, y + 19, 11, '#1c1c22', 'center', 'bold');
    context.fillStyle = '#1c1c22';
    for (let i = 0; i < 3; i += 1) context.fillRect(x + 24 + i * 26, y + 104, 12, 6);
  }

  function drawFallingKnifeAt(x, y, width, height) {
    context.fillStyle = PALETTE.knifeHandle;
    context.fillRect(x + width * 0.38, y, width * 0.24, height * 0.32);
    context.fillStyle = PALETTE.knifeBlade;
    context.beginPath();
    context.moveTo(x, y + height * 0.32);
    context.lineTo(x + width, y + height * 0.32);
    context.lineTo(x + width / 2, y + height);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.knifeEdge;
    context.beginPath();
    context.moveTo(x + width / 2, y + height * 0.32);
    context.lineTo(x + width / 2, y + height);
    context.lineTo(x + width * 0.62, y + height * 0.4);
    context.closePath();
    context.fill();
  }

  function drawBackground(state, cam) {
    const level = LEVELS[state.levelIndex];
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, level.sky[0]);
    gradient.addColorStop(1, level.sky[1]);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun and clouds.
    context.fillStyle = '#fff3c4';
    context.beginPath();
    context.arc(1080, 90, 46, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(255, 246, 232, 0.85)';
    const clouds = [120, 420, 760];
    for (const cx of clouds) {
      const x = ((cx - cam * 0.2) % 1400 + 1400) % 1400 - 60;
      context.beginPath();
      context.ellipse(x, 90, 70, 20, 0, 0, Math.PI * 2);
      context.ellipse(x + 40, 80, 50, 18, 0, 0, Math.PI * 2);
      context.fill();
    }
    // Distant hills.
    context.fillStyle = 'rgba(122, 74, 38, 0.45)';
    context.beginPath();
    context.moveTo(0, 470);
    for (let x = 0; x <= FIELD.width; x += 80) {
      context.lineTo(x, 470 - 60 * Math.abs(Math.sin((x + cam * 0.3) / 260)));
    }
    context.lineTo(FIELD.width, FIELD.groundY);
    context.lineTo(0, FIELD.groundY);
    context.closePath();
    context.fill();
    // Stage props, in world space.
    const prop = level.prop;
    for (let wx = 120; wx < LEVEL_LENGTH; wx += 300) {
      const sx = wx - cam;
      if (sx < -160 || sx > FIELD.width + 160) continue;
      if (prop === 'fence') {
        context.fillStyle = '#6b4423';
        context.fillRect(sx, FIELD.groundY - 52, 8, 52);
        context.fillRect(sx + 90, FIELD.groundY - 52, 8, 52);
        context.fillRect(sx - 8, FIELD.groundY - 46, 116, 7);
        context.fillRect(sx - 8, FIELD.groundY - 26, 116, 7);
      } else if (prop === 'cornstalks') {
        context.fillStyle = PALETTE.cornGreen;
        for (let i = 0; i < 4; i += 1) {
          const px = sx + i * 26;
          context.fillRect(px, FIELD.groundY - 110, 7, 110);
          context.beginPath();
          context.ellipse(px + 4, FIELD.groundY - 112, 9, 18, 0.3, 0, Math.PI * 2);
          context.fill();
        }
        context.fillStyle = PALETTE.cornYellow;
        context.beginPath();
        context.ellipse(sx + 40, FIELD.groundY - 84, 8, 16, 0.2, 0, Math.PI * 2);
        context.fill();
      } else if (prop === 'barn') {
        context.fillStyle = '#8c2f0b';
        context.fillRect(sx, FIELD.groundY - 150, 150, 150);
        context.beginPath();
        context.moveTo(sx - 10, FIELD.groundY - 150);
        context.lineTo(sx + 75, FIELD.groundY - 200);
        context.lineTo(sx + 160, FIELD.groundY - 150);
        context.closePath();
        context.fill();
        context.fillStyle = '#f2e8d5';
        context.fillRect(sx + 58, FIELD.groundY - 90, 34, 90);
      } else if (prop === 'trees') {
        context.fillStyle = '#5d3617';
        context.fillRect(sx + 30, FIELD.groundY - 110, 14, 110);
        context.fillStyle = '#c1440e';
        context.beginPath();
        context.arc(sx + 37, FIELD.groundY - 130, 44, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = '#e07b39';
        context.beginPath();
        context.arc(sx + 12, FIELD.groundY - 118, 26, 0, Math.PI * 2);
        context.fill();
      } else if (prop === 'kitchen') {
        context.fillStyle = '#f2e8d5';
        context.fillRect(sx, FIELD.groundY - 190, 130, 110);
        context.fillStyle = '#3a6ea5';
        context.fillRect(sx + 18, FIELD.groundY - 170, 94, 60);
        context.fillStyle = '#8fb8dd';
        context.fillRect(sx + 26, FIELD.groundY - 162, 78, 44);
        context.fillStyle = '#6b4423';
        context.fillRect(sx - 6, FIELD.groundY - 84, 142, 10);
      } else if (prop === 'gate') {
        context.fillStyle = '#7bc950';
        context.beginPath();
        context.arc(sx + 60, FIELD.groundY - 60, 60, Math.PI, 0);
        context.fill();
      }
    }
    // Ground.
    context.fillStyle = level.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = level.grass;
    context.fillRect(0, FIELD.groundY, FIELD.width, 8);
    context.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 0; x < FIELD.width; x += 90) {
      const wx = x + cam;
      context.fillRect(x + ((wx * 7) % 40), FIELD.groundY + 34 + ((wx * 13) % 50), 26, 4);
    }
    // Freedom gate at the end of every stage.
    const gateScreenX = state.gateX - cam;
    if (gateScreenX > -120 && gateScreenX < FIELD.width + 120) {
      context.fillStyle = '#4a2c14';
      context.fillRect(gateScreenX - 14, FIELD.groundY - 150, 14, 150);
      context.fillRect(gateScreenX + 84, FIELD.groundY - 150, 14, 150);
      context.fillStyle = '#7bc950';
      context.fillRect(gateScreenX - 20, FIELD.groundY - 168, 124, 30);
      text('FREEDOM', gateScreenX + 42, FIELD.groundY - 146, 20, '#1c2b12', 'center', 'bold');
    }
  }

  function drawField(state) {
    const cam = cameraX(state);
    drawBackground(state, cam);
    // Hay bales (hiding places).
    for (const hay of state.hays) {
      const sx = hay.x - cam;
      context.fillStyle = PALETTE.hay;
      roundRect(context, sx, FIELD.groundY - hay.height, hay.width, hay.height, 10);
      context.fill();
      context.fillStyle = PALETTE.hayDark;
      for (let i = 0; i < 4; i += 1) context.fillRect(sx + 10 + i * 28, FIELD.groundY - hay.height + 12 + (i % 2) * 18, 20, 3);
      if (sx > 20 && sx + hay.width < FIELD.width - 20) {
        text('HIDE', sx + hay.width / 2, FIELD.groundY - hay.height - 8, 15, '#fff6e8', 'center', 'bold');
      }
    }
    // Ovens.
    for (const oven of state.ovens) {
      drawOvenAt(oven.x - cam, FIELD.groundY - oven.height, oven.hot, state.time);
    }
    // Pickups.
    for (const pickup of state.pickups) {
      if (pickup.taken) continue;
      const bob = Math.sin((state.time + pickup.bob) * 3) * 4;
      const sx = pickup.x - cam;
      if (pickup.kind === 'corn') {
        context.fillStyle = PALETTE.cornYellow;
        context.beginPath();
        context.ellipse(sx + 15, pickup.y + bob, 11, 16, 0.2, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = PALETTE.cornGreen;
        context.fillRect(sx + 8, pickup.y + bob - 20, 14, 8);
      } else {
        context.fillStyle = PALETTE.feather;
        context.beginPath();
        context.ellipse(sx + 15, pickup.y + bob, 8, 16, -0.4, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = '#c1440e';
        context.fillRect(sx + 11, pickup.y + bob + 8, 8, 8);
      }
    }
    // Falling knives.
    for (const knife of state.knives) {
      if (knife.state === 'waiting' || knife.state === 'gone') continue;
      drawFallingKnifeAt(knife.x - cam, knife.y, knife.width, knife.height);
      if (knife.state === 'falling') text('!', knife.x - cam + 13, knife.y - 6, 24, '#e63946', 'center', 'bold');
    }
    // Thrown knives.
    for (const knife of state.thrown) {
      context.save();
      context.translate(knife.x - cam + 17, knife.y + 7);
      context.rotate(knife.spin);
      drawFallingKnifeAt(-10, -26, 20, 52);
      context.restore();
    }
    // Farmer, then the turkey in front.
    drawFarmerAt(state.farmer.x - cam, FIELD.groundY - 96, state.farmer.mode, state.time);
    drawTurkeyAt(
      state.turkey.x - cam,
      state.turkey.y,
      state.turkey.runPhase,
      state.turkey.facing,
      state.turkey.hidden,
      state.turkey.invuln,
    );
    if (state.turkey.hidden) {
      text('HIDDEN', state.turkey.x - cam + 32, state.turkey.y - 14, 18, '#fff6e8', 'center', 'bold');
    }
  }

  function drawHud(state, ui) {
    context.fillStyle = PALETTE.hud;
    context.fillRect(0, 0, FIELD.width, 58);
    text(`SCORE ${state.score}`, 24, 38, 26, PALETTE.text, 'left', 'bold');
    text(`DISTANCE ${state.distanceMetres}m`, 250, 38, 26, PALETTE.text, 'left', 'bold');
    text('LIVES', 520, 38, 22, PALETTE.muted, 'left', 'bold');
    for (let i = 0; i < 3; i += 1) {
      context.fillStyle = i < state.lives ? PALETTE.heart : 'rgba(255,255,255,0.25)';
      const hx = 600 + i * 32;
      context.beginPath();
      context.arc(hx, 30, 9, 0, Math.PI * 2);
      context.arc(hx + 14, 30, 9, 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.moveTo(hx - 7, 34);
      context.lineTo(hx + 7, 50);
      context.lineTo(hx + 21, 34);
      context.closePath();
      context.fill();
    }
    const level = LEVELS[state.levelIndex];
    text(`STAGE ${state.levelIndex + 1} · ${level.hud}`, 730, 38, 22, PALETTE.text, 'left', 'bold');
    const progress = Math.max(0, Math.min(1, state.turkey.x / LEVEL_LENGTH));
    context.fillStyle = 'rgba(255,255,255,0.25)';
    context.fillRect(980, 22, 150, 12);
    context.fillStyle = PALETTE.alertLow;
    context.fillRect(980, 22, 150 * progress, 12);
    text('CORN ' + state.corn, 1150, 38, 22, PALETTE.cornYellow, 'left', 'bold');
    // Alert meter on its own dark strip, so its label reads on any sky.
    context.fillStyle = 'rgba(28,16,8,0.82)';
    context.fillRect(720, 58, 280, 30);
    context.fillStyle = 'rgba(255,255,255,0.25)';
    context.fillRect(730, 64, 260, 8);
    context.fillStyle = state.farmer.alert > 0.7 ? PALETTE.alertHigh : PALETTE.alertLow;
    context.fillRect(730, 64, 260 * state.farmer.alert, 8);
    text('FARMER ALERT', 730, 83, 13, '#fff6e8', 'left', 'bold');
  }

  function drawBanner(state) {
    if (state.bannerTimer <= 0 || !state.banner) return;
    context.fillStyle = PALETTE.panel;
    roundRect(context, 390, 110, 500, 64, 12);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    roundRect(context, 390, 110, 500, 64, 12);
    context.stroke();
    text(state.banner.toUpperCase(), 640, 152, 30, PALETTE.text, 'center', 'bold');
  }

  function drawTitle(state, ui) {
    // Title panel on top; a full diorama band below it shows the turkey,
    // the farmer, an oven and a falling carving knife at once, so the cover
    // screenshot shows every brief-required element in one frame.
    const level = LEVELS[state.levelIndex];
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, level.sky[0]);
    gradient.addColorStop(1, level.sky[1]);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = '#fff3c4';
    context.beginPath();
    context.arc(1080, 90, 46, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = level.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = level.grass;
    context.fillRect(0, FIELD.groundY, FIELD.width, 8);
    drawHud(state, ui);
    // Title panel.
    context.fillStyle = PALETTE.panel;
    roundRect(context, 290, 96, 700, 300, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 4;
    roundRect(context, 290, 96, 700, 300, 16);
    context.stroke();
    text('TURKEY ESCAPE', 640, 178, 62, '#f2a541', 'center', 'bold');
    text("Gobble's Great Escape", 640, 218, 30, PALETTE.text, 'center');
    text('Escape becoming Thanksgiving dinner.', 640, 252, 22, PALETTE.muted, 'center');
    text('6 LEVELS  ·  9 SYSTEMS  ·  3 LIVES  ·  6 STAGES', 640, 290, 20, PALETTE.cornYellow, 'center', 'bold');
    text('Run, jump and hide. Dodge the oven and the carving knives.', 640, 326, 21, PALETTE.text, 'center');
    text('Outrun the farmer to the Freedom Gate.', 640, 352, 21, PALETTE.text, 'center');
    text('ARROWS / A D move · SPACE jump · S hide · P pause · M sound', 640, 380, 18, PALETTE.muted, 'center');
    const blink = Math.sin(state.time * 4) > -0.2;
    // Diorama band: turkey, falling knife, farmer, oven, hay, gate.
    drawTurkeyAt(150, FIELD.groundY - TURKEY.height, 0.6, 1, false, 0);
    text('TURKEY', 182, FIELD.groundY + 34, 18, '#fff6e8', 'center', 'bold');
    drawFallingKnifeAt(268, 430, 30, 72);
    text('CARVING KNIFE', 283, 530, 18, '#fff6e8', 'center', 'bold');
    drawFarmerAt(590, FIELD.groundY - 96, 'chase', state.time);
    text('FARMER — CHASING!', 626, FIELD.groundY + 34, 18, '#fff6e8', 'center', 'bold');
    context.fillStyle = PALETTE.hay;
    roundRect(context, 790, FIELD.groundY - 74, 120, 74, 10);
    context.fill();
    context.fillStyle = PALETTE.hayDark;
    for (let i = 0; i < 3; i += 1) context.fillRect(802 + i * 34, FIELD.groundY - 56 + (i % 2) * 20, 24, 3);
    text('HAY — HIDE', 850, FIELD.groundY + 34, 18, '#fff6e8', 'center', 'bold');
    drawOvenAt(980, FIELD.groundY - 120, true, state.time);
    text('OVEN — HOT!', 1035, FIELD.groundY + 34, 18, '#fff6e8', 'center', 'bold');
    context.fillStyle = '#4a2c14';
    context.fillRect(1180, FIELD.groundY - 150, 12, 150);
    context.fillStyle = '#7bc950';
    context.fillRect(1172, FIELD.groundY - 168, 90, 28);
    text('GATE', 1217, FIELD.groundY - 147, 18, '#1c2b12', 'center', 'bold');
    if (blink) {
      context.fillStyle = 'rgba(28, 16, 8, 0.82)';
      roundRect(context, 390, 424, 500, 52, 12);
      context.fill();
      text('PRESS SPACE OR CLICK TO START', 640, 459, 26, '#fff6e8', 'center', 'bold');
    }
  }

  function drawEnd(state, ui) {
    drawField(state);
    drawHud(state, ui);
    const escaped = state.outcome === 'escaped';
    context.fillStyle = 'rgba(20, 10, 5, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(context, 330, 150, 620, 400, 16);
    context.fill();
    context.strokeStyle = escaped ? '#7bc950' : '#e63946';
    context.lineWidth = 4;
    roundRect(context, 330, 150, 620, 400, 16);
    context.stroke();
    text(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 232, 64, escaped ? '#7bc950' : '#e63946', 'center', 'bold');
    text(
      escaped ? 'Gobble reaches the Freedom Gate.' : 'The farmer caught Gobble at last.',
      640,
      274,
      21,
      PALETTE.text,
      'center',
    );
    text(
      escaped ? 'The table stays empty tonight.' : 'Thanksgiving dinner is served…',
      640,
      300,
      21,
      PALETTE.text,
      'center',
    );
    text(`SCORE ${state.score}   ·   BEST ${Math.max(ui.best || 0, state.score)}`, 640, 326, 26, PALETTE.text, 'center', 'bold');
    text(`DISTANCE ${state.distanceMetres}m   ·   CORN ${state.corn}   ·   FEATHERS ${state.feathers}`, 640, 362, 22, PALETTE.muted, 'center');
    text(`6 LEVELS  ·  ${state.levelIndex + 1} REACHED  ·  LIVES LEFT ${state.lives}`, 640, 396, 20, PALETTE.muted, 'center');
    text('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 460, 26, '#fff6e8', 'center', 'bold');
    text('R restarts any time · a caught run can still escape next time', 640, 502, 18, PALETTE.muted, 'center');
  }

  function drawPaused(state, ui) {
    drawField(state);
    drawHud(state, ui);
    context.fillStyle = 'rgba(20, 10, 5, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(context, 430, 260, 420, 180, 14);
    context.fill();
    text('PAUSED', 640, 330, 44, PALETTE.text, 'center', 'bold');
    text('P or SPACE to keep running', 640, 380, 22, PALETTE.muted, 'center');
    text(`Score ${state.score} · ${LEVELS[state.levelIndex].name}`, 640, 412, 20, PALETTE.muted, 'center');
  }

  function draw(state, screen, ui) {
    context.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) drawTitle(state, ui);
    else if (screen === SCREEN_OVER) drawEnd(state, ui);
    else if (screen === SCREEN_PAUSED) drawPaused(state, ui);
    else {
      drawField(state);
      drawHud(state, ui);
      drawBanner(state);
    }
  }

  return { draw, drawTurkeyAt, drawFarmerAt, drawOvenAt, drawFallingKnifeAt };
}

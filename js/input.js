import { audio } from './audio.js';
import { LEVELS } from './levels.js';
import { triggerWaxSealVent } from './physics-governor.js';
import { HUD_HITBOXES } from './render-hud.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH, LAYOUT } from './state.js';

export const OVERLAY_HITBOXES = {
  primaryBtn: { x: 470, y: 470, w: 340, h: 56 },
  secondaryBtn: { x: 470, y: 540, w: 340, h: 46 },
};

function getCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function insideRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function attachInputHandlers(canvas, state, actions) {
  let draggingThrottle = false;

  const setSealFromMouse = (mx, my) => {
    const dialX = LAYOUT.tachometer.cx - 28;
    const dialY = LAYOUT.tachometer.cy + 4;
    state.tachometer.sealAngle = Math.atan2(my - dialY, mx - dialX);
  };

  const setThrottleFromMouse = (mx) => {
    const tb = HUD_HITBOXES.throttleBar;
    const ratio = (mx - tb.x) / tb.w;
    state.tachometer.throttle = Math.max(0.12, Math.min(1, ratio));
  };

  const switchLane = (targetLane) => {
    const cfg = LEVELS[state.levelIndex] || LEVELS[0];
    if (cfg.lanes.length <= 1) return;
    const next = Math.max(0, Math.min(cfg.lanes.length - 1, targetLane));
    if (next !== state.vehicle.lane) {
      state.vehicle.lane = next;
      state.vehicle.targetY = cfg.lanes[next];
      audio.playLaneSwitch();
    }
  };

  const handleKeyDown = (e) => {
    const code = e.code;
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(code)
    ) {
      e.preventDefault();
    }

    if (code === 'KeyR') {
      actions.restartLevel();
      return;
    }

    if (code === 'KeyM') {
      actions.toggleMute();
      return;
    }

    if (state.screen !== 'playing') {
      if (code === 'Enter' || code === 'Space') {
        actions.handlePrimaryOverlayAction();
      }
      return;
    }

    switch (code) {
      case 'KeyA':
      case 'ArrowLeft':
        state.input.left = true;
        break;
      case 'KeyD':
      case 'ArrowRight':
        state.input.right = true;
        break;
      case 'KeyQ':
        state.input.sealLeft = true;
        break;
      case 'KeyE':
        state.input.sealRight = true;
        break;
      case 'KeyW':
      case 'ArrowUp':
        state.input.up = true;
        if ((LEVELS[state.levelIndex]?.lanes.length || 1) > 1) {
          switchLane(0);
        }
        break;
      case 'KeyS':
      case 'ArrowDown':
        state.input.down = true;
        if ((LEVELS[state.levelIndex]?.lanes.length || 1) > 1) {
          switchLane(1);
        }
        break;
      case 'Space':
      case 'ShiftLeft':
      case 'ShiftRight':
        triggerWaxSealVent(state, actions.emitParticles);
        break;
      default:
        break;
    }
  };

  const handleKeyUp = (e) => {
    switch (e.code) {
      case 'KeyA':
      case 'ArrowLeft':
        state.input.left = false;
        break;
      case 'KeyD':
      case 'ArrowRight':
        state.input.right = false;
        break;
      case 'KeyQ':
        state.input.sealLeft = false;
        break;
      case 'KeyE':
        state.input.sealRight = false;
        break;
      case 'KeyW':
      case 'ArrowUp':
        state.input.up = false;
        break;
      case 'KeyS':
      case 'ArrowDown':
        state.input.down = false;
        break;
      default:
        break;
    }
  };

  const handleMouseDown = (e) => {
    audio.ensureContext();
    const { x, y } = getCanvasCoords(canvas, e.clientX, e.clientY);
    state.input.mouseX = x;
    state.input.mouseY = y;

    if (state.screen !== 'playing') {
      if (insideRect(x, y, OVERLAY_HITBOXES.primaryBtn)) {
        actions.handlePrimaryOverlayAction();
      } else if (
        (state.screen === 'win' || state.screen === 'lose' || state.screen === 'level_clear') &&
        insideRect(x, y, OVERLAY_HITBOXES.secondaryBtn)
      ) {
        actions.restartFromLevelOne();
      } else if (state.screen === 'title') {
        actions.handlePrimaryOverlayAction();
      }
      return;
    }

    // Check Tachometer dial click/drag
    const dialX = LAYOUT.tachometer.cx - 28;
    const dialY = LAYOUT.tachometer.cy + 4;
    const distDial = Math.hypot(x - dialX, y - dialY);
    if (distDial <= LAYOUT.tachometer.radius + 22) {
      state.input.draggingDial = true;
      setSealFromMouse(x, y);
      audio.playSealClick();
      return;
    }

    // Check Throttle Bar
    if (insideRect(x, y, HUD_HITBOXES.throttleBar)) {
      draggingThrottle = true;
      setThrottleFromMouse(x);
      return;
    }

    // Check Vent Button
    if (insideRect(x, y, HUD_HITBOXES.ventButton)) {
      triggerWaxSealVent(state, actions.emitParticles);
      return;
    }

    // Check Lane Switch Button
    if (insideRect(x, y, HUD_HITBOXES.laneButton)) {
      const cfg = LEVELS[state.levelIndex] || LEVELS[0];
      if (cfg.lanes.length > 1) {
        switchLane(state.vehicle.lane === 0 ? 1 : 0);
      }
      return;
    }

    // Click inside split-lane playfield switches to clicked lane
    if (insideRect(x, y, LAYOUT.track)) {
      const cfg = LEVELS[state.levelIndex] || LEVELS[0];
      if (cfg.lanes.length > 1) {
        const midY = (cfg.lanes[0] + cfg.lanes[1]) / 2;
        switchLane(y < midY ? 0 : 1);
      } else {
        state.vehicle.targetY = Math.max(210, Math.min(304, y));
      }
    }
  };

  const handleMouseMove = (e) => {
    const { x, y } = getCanvasCoords(canvas, e.clientX, e.clientY);
    state.input.mouseX = x;
    state.input.mouseY = y;
    if (state.screen !== 'playing') return;

    if (state.input.draggingDial) {
      setSealFromMouse(x, y);
    } else if (draggingThrottle) {
      setThrottleFromMouse(x);
    }
  };

  const handleMouseUp = () => {
    state.input.draggingDial = false;
    draggingThrottle = false;
  };

  const handleWheel = (e) => {
    if (state.screen !== 'playing') return;
    e.preventDefault();
    const delta = Math.sign(e.deltaY) * 0.14;
    state.tachometer.sealAngle += delta;
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  canvas.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
  canvas.addEventListener('wheel', handleWheel, { passive: false });

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
    canvas.removeEventListener('mousedown', handleMouseDown);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
    canvas.removeEventListener('wheel', handleWheel);
  };
}

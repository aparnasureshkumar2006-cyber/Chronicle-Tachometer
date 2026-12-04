import { audio } from './audio.js';
import { resolveSpriteCollisions } from './collisions.js';
import { attachInputHandlers } from './input.js';
import { initLevelState } from './levels.js';
import { emitParticles, renderParticles, updateParticlesAndCallouts } from './particles.js';
import { updateGovernorPhysics } from './physics-governor.js';
import { updateMarginaliaInk } from './physics-ink.js';
import { updatePuzzleRings } from './physics-rings.js';
import { renderHUD } from './render-hud.js';
import { renderMarginaliaInk } from './render-ink.js';
import { renderMechanisms } from './render-mechanisms.js';
import { renderParchmentBackground } from './render-parchment.js';
import { renderTachometer } from './render-tachometer.js';
import { renderLanesAndVehicle } from './render-vehicle.js';
import { createInitialState } from './state.js';
import { renderEndOrTransitionOverlay } from './ui-overlays.js';
import { renderTitleScreen } from './ui-screens.js';

export function stepGame(state, dt) {
  const safeDt = Math.min(0.05, Math.max(0, dt));
  state.time += safeDt;

  if (state.screen === 'playing') {
    state.levelTime += safeDt;
    const emit = (x, y, color, count) => emitParticles(state, x, y, color, count);
    updateGovernorPhysics(state, safeDt);
    if (state.screen === 'playing') {
      updatePuzzleRings(state, safeDt, emit);
    }
    if (state.screen === 'playing') {
      updateMarginaliaInk(state, safeDt);
    }
    if (state.screen === 'playing') {
      resolveSpriteCollisions(state, emit);
    }
  }

  updateParticlesAndCallouts(state, safeDt);
}

export function renderGame(ctx, state) {
  ctx.save();
  if (state.cameraShake > 0) {
    const mag = state.cameraShake * 18;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  renderParchmentBackground(ctx, state);
  renderLanesAndVehicle(ctx, state);
  renderMarginaliaInk(ctx, state);
  renderMechanisms(ctx, state);
  renderTachometer(ctx, state);
  renderParticles(ctx, state);
  renderHUD(ctx, state);

  if (state.screen === 'title') {
    renderTitleScreen(ctx, state);
  } else if (state.screen !== 'playing') {
    renderEndOrTransitionOverlay(ctx, state);
  }

  ctx.restore();
}

function bootstrap() {
  if (typeof document === 'undefined') return;
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const state = createInitialState(0);
  initLevelState(state, 0);

  const btnMute = document.getElementById('btnMute');
  const btnRestart = document.getElementById('btnRestart');

  const actions = {
    emitParticles: (x, y, color, count) => emitParticles(state, x, y, color, count),
    restartLevel: () => {
      initLevelState(state, state.levelIndex);
      state.screen = 'playing';
      audio.playSealClick();
    },
    restartFromLevelOne: () => {
      state.score = 0;
      state.nearRedlineSaves = 0;
      initLevelState(state, 0);
      state.screen = 'playing';
      audio.playSealClick();
    },
    toggleMute: () => {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      if (btnMute) {
        btnMute.textContent = state.muted ? 'Audio: OFF' : 'Audio: ON';
      }
    },
    handlePrimaryOverlayAction: () => {
      if (state.screen === 'title') {
        state.score = 0;
        initLevelState(state, 0);
        state.screen = 'playing';
        audio.playSealClick();
      } else if (state.screen === 'level_clear') {
        initLevelState(state, 1);
        state.screen = 'playing';
        audio.playLaneSwitch();
      } else if (state.screen === 'win') {
        state.score = 0;
        state.nearRedlineSaves = 0;
        initLevelState(state, 0);
        state.screen = 'playing';
        audio.playSealClick();
      } else if (state.screen === 'lose') {
        initLevelState(state, state.levelIndex);
        state.screen = 'playing';
        audio.playSealClick();
      }
    },
  };

  attachInputHandlers(canvas, state, actions);

  if (btnMute) {
    btnMute.addEventListener('click', () => {
      actions.toggleMute();
      canvas.focus();
    });
  }

  if (btnRestart) {
    btnRestart.addEventListener('click', () => {
      actions.restartLevel();
      canvas.focus();
    });
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    stepGame(state, dt);
    renderGame(ctx, state);
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

bootstrap();

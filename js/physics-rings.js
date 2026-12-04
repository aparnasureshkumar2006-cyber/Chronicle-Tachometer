import { audio } from './audio.js';
import { LEVELS } from './levels.js';

export function updatePuzzleRings(state, dt, emitParticles) {
  const cfg = LEVELS[state.levelIndex] || LEVELS[0];
  const tach = state.tachometer;
  const activeLane = state.vehicle.lane;

  let allLocked = true;

  state.puzzleRings.forEach((pr, idx) => {
    const pairedFw = state.flywheels[idx] || state.flywheels[0];
    if (pr.locked) {
      pr.angle += 0.35 * dt;
      return;
    }

    allLocked = false;

    const belowRedline = pairedFw ? pairedFw.rpm < pairedFw.redline : true;
    const isActiveLane = pr.laneIndex === activeLane;

    // Coupled gear momentum transfer rate
    const throttleFactor = 0.55 + tach.throttle * 0.65;
    const laneFactor = isActiveLane ? 1.0 : 0.32;

    if (tach.alignment >= 0.58 && belowRedline) {
      const gain =
        cfg.ringMomentumRate *
        tach.alignment *
        throttleFactor *
        laneFactor *
        dt;
      pr.progress = Math.min(100, pr.progress + gain);
      pr.momentum = gain / Math.max(0.001, dt);
      pr.angle += (1.0 + tach.alignment * 2.2) * dt;
      state.score += gain * 3.2;
    } else {
      // Slight gear backlash if redlining or completely misaligned
      const slip = belowRedline ? 0 : 1.8 * dt;
      pr.progress = Math.max(0, pr.progress - slip);
      pr.momentum = 0;
      pr.angle += 0.4 * dt;
    }

    if (pr.progress >= 100 && !pr.locked) {
      pr.locked = true;
      pr.progress = 100;
      state.score += 350;
      audio.playRingLock();

      state.callouts.push({
        x: pr.cx,
        y: pr.cy - pr.radius - 18,
        text: `${pr.label} SEALED!`,
        color: '#f6d16d',
        life: 1.5,
        maxLife: 1.5,
      });

      if (emitParticles) {
        emitParticles(pr.cx, pr.cy, '#f6d16d', 20);
      }
    }
  });

  if (allLocked && state.screen === 'playing') {
    const timeBonus = Math.round(state.timeRemaining * 12);
    state.score += timeBonus;
    audio.playVictory();
    if (state.levelIndex < LEVELS.length - 1) {
      state.screen = 'level_clear';
    } else {
      state.screen = 'win';
    }
  }
}

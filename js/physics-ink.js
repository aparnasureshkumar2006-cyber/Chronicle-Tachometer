import { audio } from './audio.js';
import { LEVELS } from './levels.js';
import { LAYOUT } from './state.js';

export function updateMarginaliaInk(state, dt) {
  const cfg = LEVELS[state.levelIndex] || LEVELS[0];
  const marg = state.marginalia;

  // Countdown timer
  state.timeRemaining = Math.max(0, state.timeRemaining - dt);
  if (state.timeRemaining <= 0 && state.screen === 'playing') {
    state.screen = 'lose';
    state.loseReason = 'Time expired before all Chronicle Puzzle Rings were sealed!';
    audio.playDefeat();
    return;
  }

  // Determine whether marginalia ink cycling has started (Level 1 tutorial calm period)
  if (state.levelTime >= cfg.inkCycleStartDelay) {
    marg.cycleActive = true;
  }

  // Tutorial banner guidance
  if (state.levelIndex === 0) {
    if (state.levelTime < 5) {
      state.tutorialBanner =
        'TUTORIAL: Align the Parchment Seal (Q/E or Drag Dial) inside the green zone to govern torque.';
    } else if (state.levelTime < cfg.inkCycleStartDelay) {
      const rem = Math.ceil(cfg.inkCycleStartDelay - state.levelTime);
      state.tutorialBanner = `Keep Flywheel I below Redline (82%) to charge Ring I! Marginalia Ink cycles in ${rem}s.`;
    } else {
      state.tutorialBanner =
        'INK CYCLING: Collect Green Gold Seals & press SPACE to vent heat and purge Marginalia Ink!';
    }
  } else {
    state.tutorialBanner =
      'FOLIO II: Switch split lanes (W/S), govern both coupled Flywheels below 82%, and seal both Puzzle Rings!';
  }

  // Passive & cycling ink accumulation
  if (marg.cycleActive) {
    marg.cyclePhase += (Math.PI * 2 * dt) / cfg.inkCyclePeriod;
    marg.cycleIntensity = 0.5 + 0.5 * Math.sin(marg.cyclePhase);
    const surge = marg.cycleIntensity > 0.65 ? cfg.inkSurgeRate : cfg.inkPassiveRate;
    // Aligned tachometer slows ink bleed slightly
    const sealResistance = state.tachometer.alignment * 0.45;
    marg.inkLevel += Math.max(0.35, surge - sealResistance) * dt;
  } else {
    marg.inkLevel += 0.25 * dt;
  }

  if (marg.inkLevel >= 100 && state.screen === 'playing') {
    marg.inkLevel = 100;
    state.screen = 'lose';
    state.loseReason = 'Fading Marginalia Ink overwhelmed the illuminated manuscript page!';
    audio.playDefeat();
    return;
  }

  // Spawn Marginalia Ink Hazards
  marg.spawnTimer -= dt;
  if (marg.spawnTimer <= 0) {
    marg.spawnTimer = cfg.hazardSpawnInterval * (0.82 + Math.random() * 0.36);
    if (marg.cycleActive || state.levelIndex > 0) {
      const laneIdx = Math.floor(Math.random() * cfg.lanes.length);
      const laneY = cfg.lanes[laneIdx];
      const jitterY = cfg.lanes.length === 1 ? (Math.random() - 0.5) * 68 : (Math.random() - 0.5) * 32;
      marg.hazards.push({
        x: LAYOUT.track.x + LAYOUT.track.w + 36,
        y: laneY + jitterY,
        lane: laneIdx,
        radius: 17 + Math.random() * 6,
        seed: Math.random() * 10,
        fadePhase: Math.random() * Math.PI * 2,
        fadeAlpha: 1,
        solid: true,
      });
    }
  }

  // Spawn Brass Dampening Seals (Pickups)
  marg.pickupTimer -= dt;
  if (marg.pickupTimer <= 0) {
    marg.pickupTimer = cfg.pickupSpawnInterval * (0.85 + Math.random() * 0.35);
    const laneIdx = Math.floor(Math.random() * cfg.lanes.length);
    const laneY = cfg.lanes[laneIdx];
    const jitterY = cfg.lanes.length === 1 ? (Math.random() - 0.5) * 62 : (Math.random() - 0.5) * 26;
    marg.pickups.push({
      x: LAYOUT.track.x + LAYOUT.track.w + 36,
      y: laneY + jitterY,
      lane: laneIdx,
      radius: 14,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Scroll & fade hazards/pickups leftward with vehicle speed
  const scrollDx = state.vehicle.speed * dt;
  for (let i = marg.hazards.length - 1; i >= 0; i--) {
    const h = marg.hazards[i];
    h.x -= scrollDx * 1.05;
    h.fadePhase += dt * (state.levelIndex === 0 ? 2.4 : 3.4);
    h.fadeAlpha = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(h.fadePhase));
    h.solid = h.fadeAlpha >= 0.62;
    if (h.x < LAYOUT.track.x - 40) {
      marg.hazards.splice(i, 1);
    }
  }

  for (let i = marg.pickups.length - 1; i >= 0; i--) {
    const p = marg.pickups[i];
    p.x -= scrollDx;
    if (p.x < LAYOUT.track.x - 40) {
      marg.pickups.splice(i, 1);
    }
  }
}

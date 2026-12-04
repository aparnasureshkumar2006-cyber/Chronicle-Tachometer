import { audio } from './audio.js';
import { LEVELS } from './levels.js';

export function normalizeAngle(a) {
  let res = a;
  while (res > Math.PI) res -= Math.PI * 2;
  while (res < -Math.PI) res += Math.PI * 2;
  return res;
}

export function shortestAngleDiff(a, b) {
  return normalizeAngle(a - b);
}

export function updateGovernorPhysics(state, dt) {
  const cfg = LEVELS[state.levelIndex] || LEVELS[0];
  const tach = state.tachometer;
  const v = state.vehicle;

  // 1. Update throttle from keyboard input
  if (state.input.right) {
    tach.throttle = Math.min(1, tach.throttle + 0.52 * dt);
  }
  if (state.input.left) {
    tach.throttle = Math.max(0.12, tach.throttle - 0.56 * dt);
  }

  // 2. Update Parchment-Seal angle from Q/E keys
  const sealSpeed = 2.15;
  if (state.input.sealLeft) {
    tach.sealAngle = normalizeAngle(tach.sealAngle - sealSpeed * dt);
  }
  if (state.input.sealRight) {
    tach.sealAngle = normalizeAngle(tach.sealAngle + sealSpeed * dt);
  }

  // 3. Oscillate/drift target governing window smoothly
  const minTarget = -Math.PI * 0.92;
  const maxTarget = -Math.PI * 0.08;
  tach.targetAngle += tach.targetVel * dt;
  if (tach.targetAngle > maxTarget) {
    tach.targetAngle = maxTarget;
    tach.targetVel = -Math.abs(cfg.tachometerDriftSpeed) * (0.85 + 0.3 * Math.sin(state.levelTime));
  } else if (tach.targetAngle < minTarget) {
    tach.targetAngle = minTarget;
    tach.targetVel = Math.abs(cfg.tachometerDriftSpeed) * (0.85 + 0.3 * Math.cos(state.levelTime));
  }

  // Clamp player seal angle into sensible upper/side dial range if desired, or keep full circle
  const diff = Math.abs(shortestAngleDiff(tach.sealAngle, tach.targetAngle));
  const halfWin = tach.windowWidth / 2;
  if (diff <= halfWin) {
    tach.alignment = 0.74 + 0.26 * (1 - diff / halfWin);
  } else {
    const excess = Math.min(1.4, diff - halfWin);
    tach.alignment = Math.max(0, 0.74 - excess * 0.68);
  }

  if (tach.alignment >= 0.72) {
    state.alignmentStreak += dt;
    if (state.alignmentStreak > state.peakAlignmentStreak) {
      state.peakAlignmentStreak = state.alignmentStreak;
    }
  } else {
    state.alignmentStreak = 0;
  }

  // 4. Compute main drive shaft RPM
  const baseRpm = 1700 + tach.throttle * 7100;
  const unalignedSurge = (1 - tach.alignment) * 2100;
  const targetShaftRpm = Math.min(tach.maxRpm, baseRpm + unalignedSurge);
  tach.shaftRpm += (targetShaftRpm - tach.shaftRpm) * Math.min(1, dt * 5.2);

  // 5. Vehicle speed & smooth lane/vertical interpolation
  if (cfg.lanes.length === 1) {
    const steerSpeed = 165;
    if (state.input.up) v.targetY = Math.max(210, v.targetY - steerSpeed * dt);
    if (state.input.down) v.targetY = Math.min(304, v.targetY + steerSpeed * dt);
  } else {
    v.targetY = cfg.lanes[v.lane] ?? cfg.lanes[0];
  }
  v.y += (v.targetY - v.y) * Math.min(1, dt * 11);
  v.speed = 115 + (tach.shaftRpm / tach.maxRpm) * 210;
  v.wheelAngle += (v.speed / 28) * dt;
  v.bobPhase += dt * (4 + tach.throttle * 6);
  v.x = 175 + tach.throttle * 120;

  if (v.invulnTimer > 0) v.invulnTimer = Math.max(0, v.invulnTimer - dt);
  if (v.ventCooldown > 0) v.ventCooldown = Math.max(0, v.ventCooldown - dt);
  if (v.ventFlash > 0) v.ventFlash = Math.max(0, v.ventFlash - dt * 2.4);

  // 6. Coupled Flywheel RPM & Stress Physics
  const rpmRatio = tach.shaftRpm / tach.maxRpm; // 0..1
  const governorDamping = tach.alignment * 22;

  state.flywheels.forEach((fw) => {
    const isActive = fw.laneIndex === v.lane;
    const prevOver = fw.rpm >= fw.redline;

    let desiredRpm;
    if (isActive) {
      // Active lane flywheel tracks shaft drive, damped when seal is aligned
      desiredRpm = Math.max(22, rpmRatio * 106 - governorDamping);
    } else {
      // Off-lane coupled flywheel receives transfer gear bleed momentum
      const bleed = 32 + rpmRatio * 58 - tach.alignment * 10;
      desiredRpm = Math.max(24, bleed);
    }

    const response = isActive ? 2.4 : 1.15;
    fw.rpm += (desiredRpm - fw.rpm) * Math.min(1, dt * response);
    fw.rpm = Math.max(10, Math.min(100, fw.rpm));
    fw.angle += (0.8 + (fw.rpm / 100) * 8.2) * dt;

    if (fw.rpm >= fw.redline) {
      const overAmount = 1 + (fw.rpm - fw.redline) * 0.11;
      fw.stress = Math.min(100, fw.stress + 20 * overAmount * dt);
      audio.playRedlineWarning(state.time);
    } else {
      fw.stress = Math.max(0, fw.stress - 16 * dt);
      if (prevOver && fw.rpm < fw.redline - 3) {
        state.nearRedlineSaves += 1;
      }
    }

    if (fw.stress >= 100) {
      state.screen = 'lose';
      state.loseReason = `${fw.label} exceeded Redline Limit and shattered the drive shaft!`;
      audio.playDefeat();
    }
  });

  // 7. Transfer Gear rotation speed
  state.transferGear.omega = 1.1 + rpmRatio * 5.2;
  state.transferGear.angle += state.transferGear.omega * dt;
}

export function triggerWaxSealVent(state, emitParticles) {
  const v = state.vehicle;
  if (v.ventCooldown > 0 || state.screen !== 'playing') return false;

  v.ventCooldown = 4.2;
  v.ventFlash = 1.0;

  const alignedBonus = state.tachometer.alignment >= 0.65 ? 1.35 : 0.9;

  // Bleed flywheel RPM & stress
  state.flywheels.forEach((fw) => {
    fw.rpm = Math.max(22, fw.rpm - 22 * alignedBonus);
    fw.stress = Math.max(0, fw.stress - 35 * alignedBonus);
  });

  // Purge encroaching marginalia ink
  const purged = 14 * alignedBonus;
  state.marginalia.inkLevel = Math.max(0, state.marginalia.inkLevel - purged);
  state.score += Math.round(45 * alignedBonus);

  state.callouts.push({
    x: v.x + 12,
    y: v.y - 36,
    text: alignedBonus > 1 ? 'GOVERNED VENT!' : 'VENT RELEASED',
    color: '#47a685',
    life: 1.1,
    maxLife: 1.1,
  });

  if (emitParticles) {
    emitParticles(v.x, v.y, '#47a685', 14);
  }
  audio.playVentBurst();
  return true;
}

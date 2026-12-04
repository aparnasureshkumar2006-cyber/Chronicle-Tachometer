import { audio } from './audio.js';

export function circleRectOverlap(cx, cy, cr, rx, ry, rw, rh) {
  const halfW = rw / 2;
  const halfH = rh / 2;
  const closestX = Math.max(rx - halfW, Math.min(cx, rx + halfW));
  const closestY = Math.max(ry - halfH, Math.min(cy, ry + halfH));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= cr * cr;
}

export function resolveSpriteCollisions(state, emitParticles) {
  const v = state.vehicle;
  const marg = state.marginalia;

  // 1. Check Brass Dampening Seal Pickups (sprite circle vs vehicle box)
  for (let i = marg.pickups.length - 1; i >= 0; i--) {
    const p = marg.pickups[i];
    if (circleRectOverlap(p.x, p.y, p.radius, v.x, v.y, v.width, v.height)) {
      marg.pickups.splice(i, 1);
      marg.inkLevel = Math.max(0, marg.inkLevel - 10);
      state.score += 120;

      // Cool coupled flywheels & boost active puzzle ring slightly
      state.flywheels.forEach((fw) => {
        fw.rpm = Math.max(20, fw.rpm - 11);
        fw.stress = Math.max(0, fw.stress - 16);
      });
      const activeRing = state.puzzleRings.find((r) => r.laneIndex === v.lane && !r.locked);
      if (activeRing) {
        activeRing.progress = Math.min(100, activeRing.progress + 4.5);
      }

      state.callouts.push({
        x: p.x,
        y: p.y - 16,
        text: '+120 SEAL',
        color: '#f6d16d',
        life: 0.9,
        maxLife: 0.9,
      });

      if (emitParticles) {
        emitParticles(p.x, p.y, '#f6d16d', 12);
      }
      audio.playPickupSeal();
    }
  }

  // 2. Check Fading Marginalia Ink Hazards
  if (v.invulnTimer > 0) return;

  for (let i = marg.hazards.length - 1; i >= 0; i--) {
    const h = marg.hazards[i];
    if (!h.solid) continue; // Faded-out marginalia ink passes harmlessly

    if (circleRectOverlap(h.x, h.y, h.radius * 0.85, v.x, v.y, v.width * 0.86, v.height * 0.84)) {
      marg.hazards.splice(i, 1);
      v.invulnTimer = 0.85;
      state.cameraShake = 0.25;

      // Ink hit raises page ink corruption & spikes active flywheel momentum
      marg.inkLevel = Math.min(100, marg.inkLevel + 13);
      const activeFw = state.flywheels.find((fw) => fw.laneIndex === v.lane) || state.flywheels[0];
      if (activeFw) {
        activeFw.rpm = Math.min(100, activeFw.rpm + 15);
      }

      state.callouts.push({
        x: v.x,
        y: v.y - 32,
        text: 'INK SURGE!',
        color: '#e04238',
        life: 1.0,
        maxLife: 1.0,
      });

      if (emitParticles) {
        emitParticles(h.x, h.y, '#241810', 14);
      }
      audio.playInkHit();
      break;
    }
  }
}

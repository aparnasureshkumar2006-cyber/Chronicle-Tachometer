export function emitParticles(state, x, y, color = '#f6d16d', count = 12) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 55 + Math.random() * 145;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.5 + Math.random() * 3.5,
      color,
      life: 0.45 + Math.random() * 0.4,
      maxLife: 0.85,
    });
  }
}

export function updateParticlesAndCallouts(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    }
  }

  for (let i = state.callouts.length - 1; i >= 0; i--) {
    const c = state.callouts[i];
    c.y -= 28 * dt;
    c.life -= dt;
    if (c.life <= 0) {
      state.callouts.splice(i, 1);
    }
  }

  if (state.cameraShake > 0) {
    state.cameraShake = Math.max(0, state.cameraShake - dt);
  }
}

export function renderParticles(ctx, state) {
  ctx.save();
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

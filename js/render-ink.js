import { LAYOUT, PALETTE } from './state.js';

export function renderMarginaliaInk(ctx, state) {
  const { x, y, w, h } = LAYOUT.track;
  const marg = state.marginalia;
  const inkRatio = Math.max(0, Math.min(1, marg.inkLevel / 100));

  ctx.save();

  // Creeping marginalia ink tendrils along top & bottom margins of the playfield
  const creepHeight = 8 + inkRatio * 42;
  const topGrad = ctx.createLinearGradient(0, y, 0, y + creepHeight);
  topGrad.addColorStop(0, `rgba(23, 17, 23, ${(0.25 + inkRatio * 0.65).toFixed(2)})`);
  topGrad.addColorStop(1, 'rgba(23, 17, 23, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(x + 4, y + 4, w - 8, creepHeight);

  const botGrad = ctx.createLinearGradient(0, y + h, 0, y + h - creepHeight);
  botGrad.addColorStop(0, `rgba(23, 17, 23, ${(0.25 + inkRatio * 0.65).toFixed(2)})`);
  botGrad.addColorStop(1, 'rgba(23, 17, 23, 0)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(x + 4, y + h - creepHeight, w - 8, creepHeight);

  // Pulsing ink tendrils along margins when cycling is active
  if (marg.cycleActive) {
    const waveAmp = 8 + marg.cycleIntensity * 14;
    ctx.strokeStyle = `rgba(38, 18, 40, ${(0.28 + marg.cycleIntensity * 0.45).toFixed(2)})`;
    ctx.lineWidth = 2.2;
    for (let tx = x + 36; tx < x + w - 36; tx += 64) {
      const sway = Math.sin(state.time * 2.4 + tx * 0.03) * 8;
      ctx.beginPath();
      ctx.moveTo(tx, y + 4);
      ctx.quadraticCurveTo(tx + sway, y + waveAmp * 0.7, tx + sway * 0.6, y + waveAmp + inkRatio * 14);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(tx + 24, y + h - 4);
      ctx.quadraticCurveTo(
        tx + 24 - sway,
        y + h - waveAmp * 0.7,
        tx + 24 - sway * 0.6,
        y + h - waveAmp - inkRatio * 14
      );
      ctx.stroke();
    }
  }

  // Render collectible Brass Dampening Seals
  for (const p of marg.pickups) {
    const pulse = 1 + Math.sin(state.time * 5 + p.phase) * 0.08;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(pulse, pulse);

    // Outer gilt halo
    ctx.fillStyle = 'rgba(246, 209, 109, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 7, 0, Math.PI * 2);
    ctx.fill();

    // Wax-gold medallion
    ctx.fillStyle = PALETTE.verdigris;
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner rune cross
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.restore();
  }

  // Render Fading Marginalia Ink Blots (hazards)
  for (const hObj of marg.hazards) {
    const fadeAlpha = hObj.fadeAlpha !== undefined ? hObj.fadeAlpha : 1;
    ctx.save();
    ctx.translate(hObj.x, hObj.y);
    ctx.globalAlpha = fadeAlpha;

    // Ink aura
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, hObj.radius + 10);
    aura.addColorStop(0, 'rgba(20, 12, 22, 0.92)');
    aura.addColorStop(0.65, 'rgba(65, 24, 58, 0.55)');
    aura.addColorStop(1, 'rgba(65, 24, 58, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, hObj.radius + 10, 0, Math.PI * 2);
    ctx.fill();

    // Organic ink-blot silhouette
    ctx.fillStyle = PALETTE.marginaliaInk;
    ctx.strokeStyle = hObj.solid ? PALETTE.crimsonBright : 'rgba(140, 90, 130, 0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const lobes = 7;
    for (let i = 0; i <= lobes * 4; i++) {
      const a = (i / (lobes * 4)) * Math.PI * 2;
      const wobble = 1 + 0.18 * Math.sin(a * lobes + state.time * 4 + hObj.seed);
      const r = hObj.radius * wobble;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glyph eye
    ctx.fillStyle = hObj.solid ? '#d9483b' : '#9c6d8e';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

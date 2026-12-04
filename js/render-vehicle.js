import { LEVELS } from './levels.js';
import { LAYOUT, PALETTE } from './state.js';

export function renderLanesAndVehicle(ctx, state) {
  const cfg = LEVELS[state.levelIndex] || LEVELS[0];
  const { x, w } = LAYOUT.track;

  ctx.save();

  // Render each manuscript lane track
  cfg.lanes.forEach((laneY, idx) => {
    const laneHeight = cfg.lanes.length === 1 ? 124 : 96;
    const top = laneY - laneHeight / 2;
    const isActiveLane = state.vehicle.lane === idx;

    // Rubricated track band
    ctx.fillStyle = isActiveLane
      ? 'rgba(212, 162, 52, 0.14)'
      : 'rgba(130, 96, 52, 0.08)';
    ctx.fillRect(x + 10, top, w - 20, laneHeight);

    // Top and bottom double ink rules
    ctx.strokeStyle = isActiveLane ? PALETTE.crimson : PALETTE.inkSepia;
    ctx.lineWidth = isActiveLane ? 2 : 1.25;
    ctx.beginPath();
    ctx.moveTo(x + 10, top);
    ctx.lineTo(x + w - 10, top);
    ctx.moveTo(x + 10, top + laneHeight);
    ctx.lineTo(x + w - 10, top + laneHeight);
    ctx.stroke();

    // Scrolling manuscript folio tick marks
    const scrollOffset = (state.vehicle.wheelAngle * 28) % 90;
    ctx.strokeStyle = 'rgba(115, 78, 38, 0.28)';
    ctx.lineWidth = 1;
    for (let tx = x + 36 - scrollOffset; tx < x + w - 24; tx += 90) {
      if (tx < x + 14) continue;
      ctx.beginPath();
      ctx.moveTo(tx, top + 6);
      ctx.lineTo(tx, top + 18);
      ctx.moveTo(tx, top + laneHeight - 18);
      ctx.lineTo(tx, top + laneHeight - 6);
      ctx.stroke();
    }

    // Lane rubric label
    ctx.fillStyle = isActiveLane ? PALETTE.crimson : PALETTE.inkSepia;
    ctx.font = '700 12px "Cinzel", Georgia, serif';
    ctx.textAlign = 'left';
    const laneTitle =
      cfg.lanes.length === 1
        ? 'SCRIPTORIUM DRIVE TRACK'
        : idx === 0
        ? 'UPPER RUBRIC LANE (FW-I)'
        : 'LOWER GLOSS LANE (FW-II)';
    ctx.fillText(laneTitle, x + 22, top + 20);
  });

  // Draw lane switch bridge indicator in Level 2
  if (cfg.lanes.length > 1) {
    ctx.fillStyle = 'rgba(31, 78, 115, 0.72)';
    ctx.font = '600 11px "Crimson Text", Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('W / S or Click Lane to Switch Track', x + w - 24, LAYOUT.track.y + LAYOUT.track.h - 10);
  }

  // Render the Chronicle Carriage (Govern-Driven Vehicle)
  const v = state.vehicle;
  const bob = Math.sin(v.bobPhase) * 1.8;
  const vx = v.x;
  const vy = v.y + bob;

  ctx.save();
  ctx.translate(vx, vy);

  // Blink gently if invulnerable after hitting ink
  if (v.invulnTimer > 0 && Math.floor(v.invulnTimer * 14) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(36, 24, 16, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 42, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wax-Seal Vent aura when triggered
  if (v.ventFlash > 0) {
    ctx.strokeStyle = `rgba(71, 166, 133, ${v.ventFlash.toFixed(2)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 48 + (1 - v.ventFlash) * 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Chassis base (gilt brass & walnut coach)
  const bodyGrad = ctx.createLinearGradient(-36, -18, 36, 14);
  bodyGrad.addColorStop(0, '#785023');
  bodyGrad.addColorStop(0.5, '#b8893a');
  bodyGrad.addColorStop(1, '#5e3c18');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(-36, 12);
  ctx.lineTo(-32, -8);
  ctx.lineTo(-10, -20);
  ctx.lineTo(24, -18);
  ctx.lineTo(38, -2);
  ctx.lineTo(36, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Parchment scroll canopy / tachometer crest on vehicle
  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-18, -28, 32, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Crimson wax seal emblem on carriage door
  const aligned = state.tachometer.alignment > 0.65;
  ctx.fillStyle = aligned ? PALETTE.verdigrisBright : PALETTE.crimsonBright;
  ctx.beginPath();
  ctx.arc(4, -2, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Brass prow bumper
  ctx.fillStyle = PALETTE.goldLeaf;
  ctx.beginPath();
  ctx.moveTo(35, -3);
  ctx.lineTo(44, 4);
  ctx.lineTo(35, 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Spinning spoked carriage wheels
  drawSpokedWheel(ctx, -22, 13, 12, v.wheelAngle);
  drawSpokedWheel(ctx, 21, 13, 12, v.wheelAngle);

  ctx.restore();
  ctx.restore();
}

function drawSpokedWheel(ctx, cx, cy, r, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.fillStyle = '#3b2716';
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }

  ctx.fillStyle = PALETTE.goldBright;
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

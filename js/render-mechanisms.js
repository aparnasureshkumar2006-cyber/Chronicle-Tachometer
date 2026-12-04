import { LAYOUT, PALETTE } from './state.js';

export function renderMechanisms(ctx, state) {
  const box = LAYOUT.mechanisms;
  ctx.save();

  // Mechanism schematic bay background
  ctx.fillStyle = 'rgba(247, 236, 206, 0.74)';
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.stroke();

  // Bay title
  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '700 12px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COUPLED FLYWHEELS & PUZZLE RING ASSEMBLY', box.x + box.w / 2, box.y + 19);

  const gear = state.transferGear;

  // Draw mechanical coupling conduits from Flywheels -> Transfer Gear -> Puzzle Rings
  state.flywheels.forEach((fw) => {
    const isActive = fw.laneIndex === state.vehicle.lane;
    drawConduit(ctx, fw.cx, fw.cy, gear.cx, gear.cy, isActive, fw.rpm >= fw.redline);
  });

  state.puzzleRings.forEach((pr) => {
    const isActive = pr.laneIndex === state.vehicle.lane;
    drawConduit(ctx, gear.cx, gear.cy, pr.cx, pr.cy, isActive || pr.locked, false, pr.locked);
  });

  // Central Coupled Transfer Gear
  drawToothedGear(
    ctx,
    gear.cx,
    gear.cy,
    gear.radius,
    12,
    gear.angle,
    state.tachometer.alignment > 0.65 ? PALETTE.goldLeaf : PALETTE.brass,
    PALETTE.inkBlack
  );

  // Label below transfer gear
  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '600 10px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TRANSFER GEAR', gear.cx, gear.cy + gear.radius + 15);

  // Draw Coupled Flywheels
  state.flywheels.forEach((fw) => {
    drawFlywheel(ctx, fw, fw.laneIndex === state.vehicle.lane);
  });

  // Draw Neighboring Puzzle Rings
  state.puzzleRings.forEach((pr) => {
    drawPuzzleRing(ctx, pr, pr.laneIndex === state.vehicle.lane);
  });

  ctx.restore();
}

function drawConduit(ctx, x1, y1, x2, y2, active, redline, locked = false) {
  ctx.save();
  ctx.strokeStyle = redline
    ? PALETTE.crimsonBright
    : locked
    ? PALETTE.verdigrisBright
    : active
    ? PALETTE.goldLeaf
    : 'rgba(110, 82, 48, 0.35)';
  ctx.lineWidth = active || redline || locked ? 4.5 : 2.5;
  ctx.setLineDash(active ? [8, 5] : []);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawToothedGear(ctx, cx, cy, r, teeth, angle, fill, stroke) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.8;

  ctx.beginPath();
  const outer = r + 6;
  const inner = r - 3;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.32) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.82) / teeth) * Math.PI * 2;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    } else {
      ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    }
    ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
    ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.crimson;
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFlywheel(ctx, fw, isActiveLane) {
  const { cx, cy, radius, rpm, redline, stress, angle, label } = fw;
  const overRedline = rpm >= redline;
  const shakeX = overRedline ? (Math.random() - 0.5) * 3 : 0;
  const shakeY = overRedline ? (Math.random() - 0.5) * 3 : 0;

  ctx.save();
  ctx.translate(cx + shakeX, cy + shakeY);

  // Stress / Redline halo arc
  ctx.strokeStyle = 'rgba(36, 24, 16, 0.16)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 8, 0, Math.PI * 2);
  ctx.stroke();

  // Current RPM arc
  const rpmRatio = Math.max(0, Math.min(1, rpm / 100));
  ctx.strokeStyle = overRedline
    ? PALETTE.crimsonBright
    : rpmRatio > 0.68
    ? '#d97706'
    : PALETTE.lapisBright;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rpmRatio);
  ctx.stroke();

  // Redline limit tick mark
  const redAngle = -Math.PI / 2 + Math.PI * 2 * (redline / 100);
  ctx.strokeStyle = PALETTE.crimson;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(Math.cos(redAngle) * (radius + 2), Math.sin(redAngle) * (radius + 2));
  ctx.lineTo(Math.cos(redAngle) * (radius + 14), Math.sin(redAngle) * (radius + 14));
  ctx.stroke();

  // Spinning Flywheel body
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = overRedline ? '#5e1a18' : isActiveLane ? '#4e3924' : '#3a2b1c';
  ctx.strokeStyle = isActiveLane ? PALETTE.goldBright : PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Heavy rim & spokes
  ctx.fillStyle = PALETTE.parchmentMid;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.35;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
    ctx.arc(0, 0, radius - 12, a, a + 0.85);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Center readout
  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = overRedline ? PALETTE.crimsonBright : PALETTE.inkBlack;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = overRedline ? PALETTE.crimson : PALETTE.inkBlack;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${Math.round(rpm)}%`, 0, 0);

  // Overheat stress bar if > 0
  if (stress > 0.02) {
    const bw = radius * 1.4;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-bw / 2, radius + 14, bw, 6);
    ctx.fillStyle = PALETTE.crimsonBright;
    ctx.fillRect(-bw / 2, radius + 14, bw * Math.min(1, stress / 100), 6);
  }

  ctx.fillStyle = overRedline ? PALETTE.crimson : PALETTE.inkSepia;
  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(overRedline ? `${label} REDLINE!` : label, 0, -radius - 13);

  ctx.restore();
}

function drawPuzzleRing(ctx, pr, isActiveLane) {
  const { cx, cy, radius, angle, progress, locked, label } = pr;
  ctx.save();
  ctx.translate(cx, cy);

  // Outer completion ring
  ctx.strokeStyle = 'rgba(36, 24, 16, 0.16)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 8, 0, Math.PI * 2);
  ctx.stroke();

  const progRatio = Math.max(0, Math.min(1, progress / 100));
  ctx.strokeStyle = locked ? PALETTE.verdigrisBright : PALETTE.goldLeaf;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progRatio);
  ctx.stroke();

  // Rotating puzzle rune ring
  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = locked ? '#1f4f3f' : isActiveLane ? '#214563' : '#2c3d4f';
  ctx.strokeStyle = locked ? PALETTE.goldBright : PALETTE.parchmentMid;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cipher segments
  ctx.strokeStyle = locked ? PALETTE.goldBright : 'rgba(245, 234, 208, 0.55)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
    ctx.lineTo(Math.cos(a) * (radius - 4), Math.sin(a) * (radius - 4));
    ctx.stroke();
  }

  // Alignment notch gem
  ctx.fillStyle = locked ? PALETTE.goldBright : PALETTE.crimsonBright;
  ctx.beginPath();
  ctx.arc(radius - 10, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Inner wax seal center
  ctx.fillStyle = locked ? PALETTE.goldBright : PALETTE.parchmentLight;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = locked ? PALETTE.verdigris : PALETTE.inkBlack;
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(locked ? 'SEAL' : `${Math.floor(progress)}%`, 0, 0);

  ctx.fillStyle = locked ? PALETTE.verdigris : PALETTE.inkSepia;
  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(label, 0, -radius - 13);

  ctx.restore();
}

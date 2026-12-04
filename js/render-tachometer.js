import { LAYOUT, PALETTE } from './state.js';

export function renderTachometer(ctx, state) {
  const { cx, cy, radius } = LAYOUT.tachometer;
  const tach = state.tachometer;

  ctx.save();

  // Housing panel behind tachometer
  ctx.fillStyle = 'rgba(247, 236, 206, 0.8)';
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(40, 424, 304, 270, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '700 12px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PARCHMENT-SEAL TACHOMETER', 192, 443);

  ctx.translate(cx - 28, cy + 4);

  // Outer brass bezel
  const bezelGrad = ctx.createRadialGradient(-20, -25, 16, 0, 0, radius + 8);
  bezelGrad.addColorStop(0, '#f3d177');
  bezelGrad.addColorStop(0.75, '#b68432');
  bezelGrad.addColorStop(1, '#5d3e14');
  ctx.fillStyle = bezelGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.inkBlack;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner vellum dial face
  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Target Governing Window arc (drifts gently; player aligns seal to this)
  const winHalf = tach.windowWidth / 2;
  ctx.strokeStyle = 'rgba(44, 110, 88, 0.34)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 17, tach.targetAngle - winHalf, tach.targetAngle + winHalf);
  ctx.stroke();

  // Gold center mark of target window
  ctx.strokeStyle = PALETTE.verdigris;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(
    Math.cos(tach.targetAngle) * (radius - 28),
    Math.sin(tach.targetAngle) * (radius - 28)
  );
  ctx.lineTo(
    Math.cos(tach.targetAngle) * (radius - 6),
    Math.sin(tach.targetAngle) * (radius - 6)
  );
  ctx.stroke();

  // Redline RPM danger zone on inner gauge (from 82% to 100% of sweep)
  const startSweep = Math.PI * 0.75;
  const totalSweep = Math.PI * 1.5;
  const redStart = startSweep + totalSweep * (tach.redlineRpm / tach.maxRpm);
  const endSweep = startSweep + totalSweep;

  ctx.strokeStyle = 'rgba(161, 35, 30, 0.78)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 34, redStart, endSweep);
  ctx.stroke();

  // RPM tick marks
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const a = startSweep + totalSweep * t;
    const isRed = i >= 8;
    ctx.strokeStyle = isRed ? PALETTE.crimson : PALETTE.inkBlack;
    ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (radius - 42), Math.sin(a) * (radius - 42));
    ctx.lineTo(Math.cos(a) * (radius - 30), Math.sin(a) * (radius - 30));
    ctx.stroke();

    if (i % 2 === 0) {
      ctx.fillStyle = isRed ? PALETTE.crimson : PALETTE.inkSepia;
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i), Math.cos(a) * (radius - 52), Math.sin(a) * (radius - 52));
    }
  }

  // Player-controlled Parchment-Seal Ring Indicator
  const sealR = radius - 17;
  const sx = Math.cos(tach.sealAngle) * sealR;
  const sy = Math.sin(tach.sealAngle) * sealR;
  const isAligned = tach.alignment >= 0.7;

  // Parchment ribbon ring arc
  ctx.strokeStyle = isAligned ? PALETTE.goldBright : PALETTE.crimsonBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, sealR, tach.sealAngle - 0.18, tach.sealAngle + 0.18);
  ctx.stroke();

  // Wax Seal Knob on dial
  ctx.fillStyle = isAligned ? PALETTE.verdigrisBright : PALETTE.crimson;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Analog Tachometer Needle
  const rpmRatio = Math.max(0, Math.min(1, tach.shaftRpm / tach.maxRpm));
  const needleAngle = startSweep + totalSweep * rpmRatio;
  ctx.save();
  ctx.rotate(needleAngle);
  ctx.fillStyle = rpmRatio > 0.82 ? PALETTE.crimsonBright : PALETTE.inkBlack;
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(radius - 36, 0);
  ctx.lineTo(-12, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Center cap & digital RPM readout
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${Math.round(tach.shaftRpm)} RPM`, 0, 44);

  // Alignment badge
  ctx.fillStyle = isAligned ? PALETTE.verdigris : PALETTE.crimson;
  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.fillText(
    isAligned
      ? `SEAL ALIGNED (${Math.round(tach.alignment * 100)}%)`
      : `UNALIGNED (${Math.round(tach.alignment * 100)}%)`,
    0,
    60
  );

  ctx.restore();

  // Controls hint at bottom of tachometer panel
  ctx.save();
  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '600 11px "Crimson Text", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Q / E or Drag Dial to Align Seal', 192, 684);
  ctx.restore();
}

import { LEVELS } from './levels.js';
import { LAYOUT, PALETTE } from './state.js';

export const HUD_HITBOXES = {
  throttleBar: { x: 890, y: 484, w: 308, h: 28 },
  ventButton: { x: 890, y: 536, w: 150, h: 42 },
  laneButton: { x: 1052, y: 536, w: 146, h: 42 },
};

export function renderHUD(ctx, state) {
  const cfg = LEVELS[state.levelIndex] || LEVELS[0];
  const hud = LAYOUT.hud;

  ctx.save();

  // Top illuminated banner
  ctx.fillStyle = 'rgba(247, 236, 206, 0.9)';
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(hud.x, hud.y, hud.w, hud.h, 8);
  ctx.fill();
  ctx.stroke();

  // Level badge
  ctx.fillStyle = PALETTE.crimson;
  ctx.beginPath();
  ctx.roundRect(hud.x + 14, hud.y + 12, 108, 48, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '800 13px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(cfg.code, hud.x + 68, hud.y + 32);
  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.font = '600 11px "Crimson Text", Georgia, serif';
  ctx.fillText(`Level ${cfg.id} / 2`, hud.x + 68, hud.y + 50);

  // Title & Chronicle Ring Progress
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = '700 16px "Cinzel", Georgia, serif';
  ctx.fillText(cfg.title, hud.x + 138, hud.y + 28);

  const avgRingProgress =
    state.puzzleRings.reduce((acc, r) => acc + r.progress, 0) /
    Math.max(1, state.puzzleRings.length);
  const lockedCount = state.puzzleRings.filter((r) => r.locked).length;

  drawMeterBar(
    ctx,
    hud.x + 138,
    hud.y + 38,
    270,
    18,
    avgRingProgress / 100,
    PALETTE.goldLeaf,
    `CHRONICLE SEALS: ${lockedCount}/${state.puzzleRings.length} (${Math.floor(avgRingProgress)}%)`
  );

  // Marginalia Ink Meter
  const inkRatio = state.marginalia.inkLevel / 100;
  const inkColor = inkRatio > 0.72 ? PALETTE.crimsonBright : '#4d234a';
  const inkStatus = state.marginalia.cycleActive ? 'INK CYCLING' : 'TUTORIAL CALM';
  drawMeterBar(
    ctx,
    hud.x + 436,
    hud.y + 38,
    280,
    18,
    inkRatio,
    inkColor,
    `MARGINALIA INK: ${Math.round(state.marginalia.inkLevel)}%`
  );
  ctx.fillStyle = state.marginalia.cycleActive ? PALETTE.crimson : PALETTE.verdigris;
  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.fillText(inkStatus, hud.x + 436, hud.y + 26);

  // Max Flywheel Redline readout
  const maxFwRpm = state.flywheels.reduce((m, fw) => Math.max(m, fw.rpm), 0);
  const redline = state.flywheels[0]?.redline ?? 82;
  ctx.fillStyle = maxFwRpm >= redline ? PALETTE.crimson : PALETTE.inkSepia;
  ctx.font = '700 12px "Cinzel", Georgia, serif';
  ctx.fillText('PEAK FLYWHEEL', hud.x + 744, hud.y + 26);
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(`${Math.round(maxFwRpm)}% / ${redline}%`, hud.x + 744, hud.y + 54);

  // Timer
  const secs = Math.max(0, Math.ceil(state.timeRemaining));
  ctx.textAlign = 'center';
  ctx.fillStyle = secs <= 15 ? PALETTE.crimson : PALETTE.inkSepia;
  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.fillText('TIME REMAINING', hud.x + 984, hud.y + 24);
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(`${secs}s`, hud.x + 984, hud.y + 54);

  // Score
  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.fillText('CHRONICLE SCORE', hud.x + 1120, hud.y + 24);
  ctx.fillStyle = PALETTE.lapis;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(String(Math.floor(state.score)), hud.x + 1120, hud.y + 54);

  // Right Controls & Governor Folio Panel
  renderControlsPanel(ctx, state, cfg);

  // Tutorial / Active Status Banner in top of playfield
  if (state.tutorialBanner) {
    ctx.save();
    ctx.fillStyle = 'rgba(37, 25, 17, 0.86)';
    ctx.strokeStyle = PALETTE.goldBright;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(LAYOUT.track.x + 210, LAYOUT.track.y + 8, 750, 28, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.parchmentLight;
    ctx.font = '600 13px "Crimson Text", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.tutorialBanner, LAYOUT.track.x + 585, LAYOUT.track.y + 27);
    ctx.restore();
  }

  // Redline border pulse warning
  if (maxFwRpm >= redline) {
    const pulse = 0.22 + Math.abs(Math.sin(state.time * 10)) * 0.25;
    ctx.strokeStyle = `rgba(224, 66, 56, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 1260, 700);
  }

  // Floating callouts
  for (const c of state.callouts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, c.life / c.maxLife));
    ctx.font = '700 15px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = c.color || PALETTE.goldBright;
    ctx.strokeStyle = PALETTE.inkBlack;
    ctx.lineWidth = 3;
    ctx.strokeText(c.text, c.x, c.y);
    ctx.fillText(c.text, c.x, c.y);
    ctx.restore();
  }

  ctx.restore();
}

function renderControlsPanel(ctx, state, cfg) {
  const panel = LAYOUT.controlsPanel;
  ctx.save();
  ctx.fillStyle = 'rgba(247, 236, 206, 0.84)';
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '700 12px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOVERNOR & CARRIAGE CONTROLS', panel.x + panel.w / 2, panel.y + 20);

  // Throttle bar (clickable/draggable)
  const tb = HUD_HITBOXES.throttleBar;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = '700 12px "Cinzel", Georgia, serif';
  ctx.fillText(
    `DRIVE THROTTLE (A / D): ${Math.round(state.tachometer.throttle * 100)}%`,
    tb.x,
    tb.y - 8
  );

  ctx.fillStyle = '#3a2a1d';
  ctx.beginPath();
  ctx.roundRect(tb.x, tb.y, tb.w, tb.h, 6);
  ctx.fill();

  const fillW = Math.max(8, tb.w * state.tachometer.throttle);
  const tGrad = ctx.createLinearGradient(tb.x, 0, tb.x + tb.w, 0);
  tGrad.addColorStop(0, PALETTE.verdigrisBright);
  tGrad.addColorStop(0.7, PALETTE.goldBright);
  tGrad.addColorStop(1, PALETTE.crimsonBright);
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.roundRect(tb.x, tb.y, fillW, tb.h, 6);
  ctx.fill();

  ctx.strokeStyle = PALETTE.goldLeaf;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(tb.x, tb.y, tb.w, tb.h, 6);
  ctx.stroke();

  // Vent button
  const vb = HUD_HITBOXES.ventButton;
  const ventReady = state.vehicle.ventCooldown <= 0;
  ctx.fillStyle = ventReady ? PALETTE.verdigris : '#6d6258';
  ctx.strokeStyle = ventReady ? PALETTE.goldBright : PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(vb.x, vb.y, vb.w, vb.h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.font = '700 11px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    ventReady ? 'VENT SEAL (SPACE)' : `COOLING ${state.vehicle.ventCooldown.toFixed(1)}s`,
    vb.x + vb.w / 2,
    vb.y + 25
  );

  // Lane switch button
  const lb = HUD_HITBOXES.laneButton;
  const dualLane = cfg.lanes.length > 1;
  ctx.fillStyle = dualLane ? PALETTE.lapis : '#8f8273';
  ctx.strokeStyle = dualLane ? PALETTE.goldBright : PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(lb.x, lb.y, lb.w, lb.h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.fillText(
    dualLane ? `LANE ${state.vehicle.lane + 1} (W/S)` : 'SINGLE TRACK',
    lb.x + lb.w / 2,
    lb.y + 25
  );

  // Key legend card
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '600 12.5px "Crimson Text", Georgia, serif';
  const lines = [
    '• Q / E or Mouse Drag Dial: Align Parchment Seal',
    '• A / D or Click Throttle: Govern Shaft RPM',
    '• SPACE / SHIFT: Vent Flywheels & Purge Ink',
    dualLane
      ? '• W / S or Click Lane: Switch Split Manuscript Lanes'
      : '• Collect Gold Seals (+Score) & Dodge Ink Blots',
  ];
  lines.forEach((line, idx) => {
    ctx.fillText(line, panel.x + 20, 606 + idx * 18);
  });

  ctx.restore();
}

function drawMeterBar(ctx, x, y, w, h, ratio, color, label) {
  const clamped = Math.max(0, Math.min(1, ratio));
  ctx.save();
  ctx.fillStyle = '#332418';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();

  if (clamped > 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(4, w * clamped), h, 4);
    ctx.fill();
  }

  ctx.strokeStyle = PALETTE.goldLeaf;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.stroke();

  ctx.fillStyle = '#fff9eb';
  ctx.font = '700 10.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

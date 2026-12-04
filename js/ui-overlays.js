import { OVERLAY_HITBOXES } from './input.js';
import { LEVELS } from './levels.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE } from './state.js';
import { wrapText } from './ui-screens.js';

export function renderEndOrTransitionOverlay(ctx, state) {
  if (state.screen === 'playing' || state.screen === 'title') return;

  const cfg = LEVELS[state.levelIndex] || LEVELS[0];

  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 10, 0.78)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const px = 270;
  const py = 120;
  const pw = 740;
  const ph = 490;

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.strokeStyle = state.screen === 'lose' ? PALETTE.crimsonBright : PALETTE.goldBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px + 14, py + 14, pw - 28, ph - 28);

  let badge = '';
  let heading = '';
  let subcopy = '';
  let primaryLabel = '';
  let secondaryLabel = 'RESTART FROM FOLIO I';
  let badgeColor = PALETTE.verdigris;

  if (state.screen === 'level_clear') {
    badge = `${cfg.code} COMPLETE`;
    heading = 'SCRIPTORIUM SEAL LOCKED';
    subcopy =
      'You mastered the Parchment-Seal Tachometer and sealed Puzzle Ring I! Advance to Folio II for the split-lane dual-flywheel challenge.';
    primaryLabel = 'ADVANCE TO FOLIO II (ENTER)';
    secondaryLabel = 'REPLAY FOLIO I';
  } else if (state.screen === 'win') {
    badge = 'CHRONICLE MASTERED';
    heading = 'ALL FOLIOS ILLUMINATED!';
    subcopy =
      'Every coupled flywheel stayed governed and both split-lane Puzzle Rings locked before Marginalia Ink claimed the manuscript.';
    primaryLabel = 'PLAY AGAIN FROM FOLIO I (ENTER)';
    secondaryLabel = 'REPLAY FOLIO II';
    badgeColor = PALETTE.goldShadow;
  } else {
    badge = 'CHRONICLE RUPTURED';
    heading = 'MANUSCRIPT LOST';
    subcopy = state.loseReason || 'The tachometer mechanism failed under pressure.';
    primaryLabel = 'INSTANT RESTART (R / ENTER)';
    secondaryLabel = 'RETURN TO FOLIO I';
    badgeColor = PALETTE.crimson;
  }

  // Top badge
  ctx.fillStyle = badgeColor;
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH / 2 - 140, py + 32, 280, 32, 6);
  ctx.fill();

  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '700 13px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(badge, CANVAS_WIDTH / 2, py + 53);

  // Heading
  ctx.fillStyle = state.screen === 'lose' ? PALETTE.crimson : PALETTE.inkBlack;
  ctx.font = '800 34px "Cinzel", Georgia, serif';
  ctx.fillText(heading, CANVAS_WIDTH / 2, py + 112);

  // Body description
  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '600 17px "Crimson Text", Georgia, serif';
  ctx.textAlign = 'center';
  // Draw wrapped centered lines manually by using left-aligned block
  ctx.save();
  ctx.textAlign = 'left';
  wrapText(ctx, subcopy, px + 60, py + 148, pw - 120, 24);
  ctx.restore();

  // Telemetry stats box
  ctx.fillStyle = 'rgba(207, 179, 124, 0.38)';
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(px + 60, py + 230, pw - 120, 96, 8);
  ctx.fill();
  ctx.stroke();

  const stats = [
    ['SCORE', `${Math.floor(state.score)}`],
    ['TIME LEFT', `${Math.ceil(state.timeRemaining)}s`],
    ['INK LEVEL', `${Math.round(state.marginalia.inkLevel)}%`],
    ['REDLINE SAVES', `${state.nearRedlineSaves}`],
  ];

  stats.forEach(([label, val], idx) => {
    const sx = px + 135 + idx * 155;
    ctx.fillStyle = PALETTE.inkSepia;
    ctx.font = '700 11px "Cinzel", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, sx, py + 260);
    ctx.fillStyle = PALETTE.inkBlack;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(val, sx, py + 296);
  });

  // Primary button
  const btn = OVERLAY_HITBOXES.primaryBtn;
  const hoverPrimary =
    state.input.mouseX >= btn.x &&
    state.input.mouseX <= btn.x + btn.w &&
    state.input.mouseY >= btn.y &&
    state.input.mouseY <= btn.y + btn.h;

  ctx.fillStyle =
    state.screen === 'lose'
      ? hoverPrimary
        ? '#b82c25'
        : PALETTE.crimson
      : hoverPrimary
      ? '#347d64'
      : PALETTE.verdigris;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.font = '800 16px "Cinzel", Georgia, serif';
  ctx.fillText(primaryLabel, CANVAS_WIDTH / 2, btn.y + 34);

  // Secondary button
  const sbtn = OVERLAY_HITBOXES.secondaryBtn;
  const hoverSec =
    state.input.mouseX >= sbtn.x &&
    state.input.mouseX <= sbtn.x + sbtn.w &&
    state.input.mouseY >= sbtn.y &&
    state.input.mouseY <= sbtn.y + sbtn.h;

  ctx.fillStyle = hoverSec ? 'rgba(78, 55, 38, 0.92)' : 'rgba(56, 38, 25, 0.85)';
  ctx.strokeStyle = PALETTE.goldLeaf;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(sbtn.x, sbtn.y, sbtn.w, sbtn.h, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.font = '700 13px "Cinzel", Georgia, serif';
  ctx.fillText(secondaryLabel, CANVAS_WIDTH / 2, sbtn.y + 28);

  ctx.restore();
}

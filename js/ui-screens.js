import { OVERLAY_HITBOXES } from './input.js';
import { CANVAS_HEIGHT, CANVAS_WIDTH, PALETTE } from './state.js';

export function renderTitleScreen(ctx, state) {
  ctx.save();

  // Translucent dark scriptorium veil
  ctx.fillStyle = 'rgba(26, 17, 11, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Central illuminated manuscript plaque
  const px = 190;
  const py = 64;
  const pw = 900;
  const ph = 592;

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 14);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 14, py + 14, pw - 28, ph - 28);

  // Header badge
  ctx.fillStyle = PALETTE.crimson;
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH / 2 - 140, py + 28, 280, 32, 6);
  ctx.fill();

  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '700 13px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('G0761 • ILLUMINATED VEHICLE MECHANISM', CANVAS_WIDTH / 2, py + 49);

  // Main Title
  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = '800 44px "Cinzel", Georgia, serif';
  ctx.fillText('CHRONICLE TACHOMETER', CANVAS_WIDTH / 2, py + 114);

  // Subtitle
  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = 'italic 600 19px "Crimson Text", Georgia, serif';
  ctx.fillText(
    'Govern the Parchment-Seal Shaft, Keep Coupled Flywheels Below Redline & Seal the Puzzle Rings',
    CANVAS_WIDTH / 2,
    py + 148
  );

  // Two folio summary cards
  drawFolioPreviewCard(
    ctx,
    px + 42,
    py + 178,
    396,
    136,
    'FOLIO I — CONTROLLED TUTORIAL',
    'Single track • Master parchment-seal alignment and flywheel governor limits before Marginalia Ink cycles.'
  );
  drawFolioPreviewCard(
    ctx,
    px + 462,
    py + 178,
    396,
    136,
    'FOLIO II — SPLIT-LANE CHALLENGE',
    'Dual lanes • Balance two coupled flywheels & transfer gears feeding dual Puzzle Rings under tight timing.'
  );

  // Controls summary box
  ctx.fillStyle = 'rgba(207, 179, 124, 0.35)';
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(px + 42, py + 330, pw - 84, 72, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = '700 14px "Cinzel", Georgia, serif';
  ctx.fillText('CONTROLS (KEYBOARD & MOUSE)', CANVAS_WIDTH / 2, py + 354);
  ctx.font = '600 15px "Crimson Text", Georgia, serif';
  ctx.fillText(
    'Q / E or Drag Dial: Align Seal   •   A / D or Click Bar: Throttle   •   W / S or Click Lane: Steer / Switch   •   SPACE: Vent Seal',
    CANVAS_WIDTH / 2,
    py + 382
  );

  // Start button
  const btn = OVERLAY_HITBOXES.primaryBtn;
  const hover =
    state.input.mouseX >= btn.x &&
    state.input.mouseX <= btn.x + btn.w &&
    state.input.mouseY >= btn.y &&
    state.input.mouseY <= btn.y + btn.h;

  ctx.fillStyle = hover ? '#b82c25' : PALETTE.crimson;
  ctx.strokeStyle = PALETTE.goldBright;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.parchmentLight;
  ctx.font = '800 18px "Cinzel", Georgia, serif';
  ctx.fillText('UNSEAL FOLIO I (ENTER)', CANVAS_WIDTH / 2, btn.y + 35);

  ctx.fillStyle = PALETTE.inkSepia;
  ctx.font = '600 13px "Crimson Text", Georgia, serif';
  ctx.fillText('Press R anytime for instant restart • M to mute clockwork audio', CANVAS_WIDTH / 2, py + 558);

  ctx.restore();
}

function drawFolioPreviewCard(ctx, x, y, w, h, title, desc) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 249, 232, 0.72)';
  ctx.strokeStyle = PALETTE.goldLeaf;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.lapis;
  ctx.font = '700 14px "Cinzel", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 16, y + 28);

  ctx.fillStyle = PALETTE.inkBlack;
  ctx.font = '400 15px "Crimson Text", Georgia, serif';
  wrapText(ctx, desc, x + 16, y + 54, w - 32, 22);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[n] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
  }
}

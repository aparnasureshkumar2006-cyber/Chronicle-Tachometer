import { CANVAS_HEIGHT, CANVAS_WIDTH, LAYOUT, PALETTE } from './state.js';

let cachedParchment = null;

function buildParchmentLayer() {
  if (typeof document === 'undefined') return null;
  const off = document.createElement('canvas');
  off.width = CANVAS_WIDTH;
  off.height = CANVAS_HEIGHT;
  const octx = off.getContext('2d');

  // Base aged vellum gradient
  const bg = octx.createRadialGradient(
    CANVAS_WIDTH * 0.48,
    CANVAS_HEIGHT * 0.46,
    120,
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.5,
    CANVAS_WIDTH * 0.68
  );
  bg.addColorStop(0, '#f7edd3');
  bg.addColorStop(0.58, '#ebd9ae');
  bg.addColorStop(1, '#cfB27b');
  octx.fillStyle = bg;
  octx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle deterministic vellum fiber specks & tea-stain blooms
  let seed = 761;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 18; i++) {
    const x = rand() * CANVAS_WIDTH;
    const y = rand() * CANVAS_HEIGHT;
    const r = 60 + rand() * 140;
    const stain = octx.createRadialGradient(x, y, 5, x, y, r);
    stain.addColorStop(0, 'rgba(155, 114, 58, 0.08)');
    stain.addColorStop(1, 'rgba(155, 114, 58, 0)');
    octx.fillStyle = stain;
    octx.beginPath();
    octx.arc(x, y, r, 0, Math.PI * 2);
    octx.fill();
  }

  octx.fillStyle = 'rgba(72, 48, 24, 0.05)';
  for (let i = 0; i < 1600; i++) {
    const x = rand() * CANVAS_WIDTH;
    const y = rand() * CANVAS_HEIGHT;
    const w = 1 + rand() * 2;
    octx.fillRect(x, y, w, 1);
  }

  // Outer illuminated manuscript double-border
  octx.strokeStyle = PALETTE.inkSepia;
  octx.lineWidth = 2.5;
  octx.strokeRect(14, 14, CANVAS_WIDTH - 28, CANVAS_HEIGHT - 28);

  octx.strokeStyle = PALETTE.goldLeaf;
  octx.lineWidth = 1.5;
  octx.strokeRect(20, 20, CANVAS_WIDTH - 40, CANVAS_HEIGHT - 40);

  // Corner illuminated medallions
  const corners = [
    [24, 24],
    [CANVAS_WIDTH - 24, 24],
    [24, CANVAS_HEIGHT - 24],
    [CANVAS_WIDTH - 24, CANVAS_HEIGHT - 24],
  ];
  for (const [cx, cy] of corners) {
    octx.fillStyle = PALETTE.crimson;
    octx.beginPath();
    octx.arc(cx, cy, 10, 0, Math.PI * 2);
    octx.fill();
    octx.strokeStyle = PALETTE.goldBright;
    octx.lineWidth = 2;
    octx.stroke();

    octx.fillStyle = PALETTE.goldBright;
    octx.beginPath();
    octx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    octx.fill();
  }

  // Subtle manuscript folio fold & watermark lines
  octx.strokeStyle = 'rgba(122, 86, 46, 0.14)';
  octx.lineWidth = 1;
  for (let y = 112; y <= 406; y += 22) {
    octx.beginPath();
    octx.moveTo(LAYOUT.track.x + 8, y);
    octx.lineTo(LAYOUT.track.x + LAYOUT.track.w - 8, y);
    octx.stroke();
  }

  return off;
}

export function renderParchmentBackground(ctx, state) {
  if (!cachedParchment) {
    cachedParchment = buildParchmentLayer();
  }
  if (cachedParchment) {
    ctx.drawImage(cachedParchment, 0, 0);
  } else {
    ctx.fillStyle = PALETTE.parchmentLight;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  // Subtle vignette glow when marginalia ink climbs high
  const inkRatio = Math.max(0, Math.min(1, state.marginalia.inkLevel / 100));
  if (inkRatio > 0.25) {
    const alpha = (inkRatio - 0.25) * 0.42;
    const edgeGlow = ctx.createRadialGradient(
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      CANVAS_WIDTH * 0.28,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      CANVAS_WIDTH * 0.62
    );
    edgeGlow.addColorStop(0, 'rgba(20, 12, 18, 0)');
    edgeGlow.addColorStop(1, `rgba(22, 11, 20, ${alpha.toFixed(3)})`);
    ctx.fillStyle = edgeGlow;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  // Playfield frame border
  const { x, y, w, h } = LAYOUT.track;
  ctx.save();
  ctx.fillStyle = 'rgba(252, 243, 219, 0.42)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.inkSepia;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(212, 162, 52, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
  ctx.restore();
}

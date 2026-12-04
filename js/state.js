export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const PALETTE = {
  parchmentLight: '#f5ead0',
  parchmentMid: '#e7d3a5',
  parchmentDark: '#cfb37c',
  parchmentEdge: '#ab8950',
  inkBlack: '#241810',
  inkSepia: '#4e3726',
  inkFaded: '#3d3028',
  marginaliaInk: '#171117',
  marginaliaGlow: '#4d234a',
  goldLeaf: '#d4a234',
  goldBright: '#f6d16d',
  goldShadow: '#8c6216',
  crimson: '#a1231e',
  crimsonBright: '#e04238',
  lapis: '#1f4e73',
  lapisBright: '#3b82b6',
  verdigris: '#2c6e58',
  verdigrisBright: '#47a685',
  brass: '#b8893a',
  brassDark: '#6b4d1b',
};

export const LAYOUT = {
  hud: { x: 40, y: 18, w: 1200, h: 72 },
  track: { x: 54, y: 104, w: 1172, h: 306 },
  tachometer: { cx: 220, cy: 562, radius: 112 },
  mechanisms: { x: 360, y: 424, w: 486, h: 270 },
  controlsPanel: { x: 862, y: 424, w: 364, h: 270 },
};

export function createInitialState(levelIndex = 0) {
  return {
    screen: 'title', // 'title' | 'playing' | 'level_clear' | 'win' | 'lose'
    levelIndex,
    time: 0,
    levelTime: 0,
    timeRemaining: 90,
    score: 0,
    nearRedlineSaves: 0,
    peakAlignmentStreak: 0,
    alignmentStreak: 0,
    loseReason: '',
    muted: false,
    cameraShake: 0,
    tutorialStep: 0,
    tutorialBanner: '',
    vehicle: {
      x: 210,
      y: 257,
      targetY: 257,
      lane: 0,
      width: 78,
      height: 44,
      wheelAngle: 0,
      bobPhase: 0,
      invulnTimer: 0,
      ventCooldown: 0,
      ventFlash: 0,
      speed: 180,
    },
    tachometer: {
      shaftRpm: 3400,
      maxRpm: 10000,
      redlineRpm: 8200,
      throttle: 0.42, // 0..1
      sealAngle: -Math.PI * 0.5,
      targetAngle: -Math.PI * 0.5,
      targetVel: 0.45,
      windowWidth: 0.62,
      alignment: 1.0, // 0..1
      needleAngle: -Math.PI * 0.75,
    },
    flywheels: [],
    transferGear: {
      angle: 0,
      omega: 1.2,
      pulse: 0,
    },
    puzzleRings: [],
    marginalia: {
      inkLevel: 12, // 0..100 (100 = overwhelmed)
      cyclePhase: 0,
      cycleActive: false,
      cycleIntensity: 0,
      hazards: [],
      pickups: [],
      spawnTimer: 1.5,
      pickupTimer: 2.2,
    },
    particles: [],
    callouts: [],
    input: {
      left: false,
      right: false,
      up: false,
      down: false,
      sealLeft: false,
      sealRight: false,
      ventPressed: false,
      draggingDial: false,
      mouseX: 0,
      mouseY: 0,
    },
  };
}

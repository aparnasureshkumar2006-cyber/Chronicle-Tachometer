export const LEVELS = [
  {
    id: 1,
    code: 'FOLIO I',
    title: 'The Scriptorium Seal',
    subtitle: 'Controlled Tutorial Room',
    description:
      'Align the Parchment-Seal Tachometer to govern shaft torque, keep Flywheel I below Redline, and lock the Neighboring Puzzle Ring before Fading Marginalia Ink cycles.',
    lanes: [257],
    timeLimit: 95,
    targetRings: 1,
    inkCycleStartDelay: 12,
    inkCyclePeriod: 11,
    inkPassiveRate: 1.35,
    inkSurgeRate: 3.1,
    hazardSpawnInterval: 2.4,
    pickupSpawnInterval: 2.7,
    tachometerWindow: 0.68,
    tachometerDriftSpeed: 0.34,
    ringMomentumRate: 11.8,
    flywheelConfigs: [
      {
        id: 'FW-I',
        label: 'Flywheel I',
        cx: 486,
        cy: 558,
        radius: 66,
        rpm: 38,
        redline: 82,
        stress: 0,
        angle: 0,
        laneIndex: 0,
      },
    ],
    puzzleRingConfigs: [
      {
        id: 'PR-I',
        label: 'Chronicle Ring I',
        cx: 734,
        cy: 558,
        radius: 66,
        angle: 0,
        targetAngle: 0,
        momentum: 0,
        progress: 0,
        locked: false,
        laneIndex: 0,
      },
    ],
    transferGear: { cx: 610, cy: 558, radius: 36 },
  },
  {
    id: 2,
    code: 'FOLIO II',
    title: 'The Bifurcated Gloss',
    subtitle: 'Split-Lane Dual-Target Challenge',
    description:
      'Switch between split illuminated lanes (W/S), govern dual coupled flywheels below Redline as the transfer gear feeds both Puzzle Rings, and survive rapid Marginalia Ink cycles.',
    lanes: [188, 326],
    timeLimit: 78,
    targetRings: 2,
    inkCycleStartDelay: 2.5,
    inkCyclePeriod: 7.5,
    inkPassiveRate: 2.15,
    inkSurgeRate: 4.5,
    hazardSpawnInterval: 1.55,
    pickupSpawnInterval: 2.45,
    tachometerWindow: 0.54,
    tachometerDriftSpeed: 0.58,
    ringMomentumRate: 10.6,
    flywheelConfigs: [
      {
        id: 'FW-I',
        label: 'Upper Flywheel',
        cx: 480,
        cy: 496,
        radius: 52,
        rpm: 44,
        redline: 82,
        stress: 0,
        angle: 0,
        laneIndex: 0,
      },
      {
        id: 'FW-II',
        label: 'Lower Flywheel',
        cx: 480,
        cy: 622,
        radius: 52,
        rpm: 40,
        redline: 82,
        stress: 0,
        angle: 0.8,
        laneIndex: 1,
      },
    ],
    puzzleRingConfigs: [
      {
        id: 'PR-I',
        label: 'Rubric Ring I',
        cx: 742,
        cy: 496,
        radius: 52,
        angle: 0,
        targetAngle: 0,
        momentum: 0,
        progress: 0,
        locked: false,
        laneIndex: 0,
      },
      {
        id: 'PR-II',
        label: 'Gloss Ring II',
        cx: 742,
        cy: 622,
        radius: 52,
        angle: 1.1,
        targetAngle: 0,
        momentum: 0,
        progress: 0,
        locked: false,
        laneIndex: 1,
      },
    ],
    transferGear: { cx: 612, cy: 559, radius: 42 },
  },
];

export function initLevelState(state, levelIndex) {
  const cfg = LEVELS[levelIndex] || LEVELS[0];
  state.levelIndex = levelIndex;
  state.levelTime = 0;
  state.timeRemaining = cfg.timeLimit;
  state.loseReason = '';
  state.cameraShake = 0;
  state.tutorialStep = 0;

  state.vehicle.x = 210;
  state.vehicle.lane = 0;
  state.vehicle.y = cfg.lanes[0];
  state.vehicle.targetY = cfg.lanes[0];
  state.vehicle.invulnTimer = 0;
  state.vehicle.ventCooldown = 0;
  state.vehicle.ventFlash = 0;

  state.tachometer.shaftRpm = 3600;
  state.tachometer.throttle = 0.44;
  state.tachometer.sealAngle = -Math.PI * 0.5;
  state.tachometer.targetAngle = -Math.PI * 0.5;
  state.tachometer.windowWidth = cfg.tachometerWindow;
  state.tachometer.targetVel = cfg.tachometerDriftSpeed;
  state.tachometer.alignment = 1;

  state.flywheels = cfg.flywheelConfigs.map((fw) => ({ ...fw }));
  state.puzzleRings = cfg.puzzleRingConfigs.map((pr) => ({ ...pr }));
  state.transferGear = {
    ...cfg.transferGear,
    angle: 0,
    omega: 1.6,
    pulse: 0,
  };

  state.marginalia.inkLevel = levelIndex === 0 ? 8 : 16;
  state.marginalia.cyclePhase = 0;
  state.marginalia.cycleActive = false;
  state.marginalia.cycleIntensity = 0;
  state.marginalia.hazards = [];
  state.marginalia.pickups = [];
  state.marginalia.spawnTimer = levelIndex === 0 ? 4.2 : 1.4;
  state.marginalia.pickupTimer = 2.0;

  state.particles = [];
  state.callouts = [];

  return cfg;
}

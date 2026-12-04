import assert from 'node:assert/strict';
import test from 'node:test';
import { circleRectOverlap, resolveSpriteCollisions } from '../js/collisions.js';
import { initLevelState } from '../js/levels.js';
import { stepGame } from '../js/main.js';
import { triggerWaxSealVent, updateGovernorPhysics } from '../js/physics-governor.js';
import { createInitialState } from '../js/state.js';

test('Level 1 initializes single lane, 1 flywheel, and 1 puzzle ring', () => {
  const state = createInitialState(0);
  initLevelState(state, 0);
  assert.equal(state.flywheels.length, 1);
  assert.equal(state.puzzleRings.length, 1);
  assert.equal(state.marginalia.cycleActive, false);
});

test('Level 2 initializes split lanes, 2 coupled flywheels, and 2 puzzle rings', () => {
  const state = createInitialState(1);
  initLevelState(state, 1);
  assert.equal(state.flywheels.length, 2);
  assert.equal(state.puzzleRings.length, 2);
  assert.equal(state.timeRemaining, 78);
});

test('Aligned parchment-seal tachometer keeps flywheel below redline and charges puzzle ring', () => {
  const state = createInitialState(0);
  initLevelState(state, 0);
  state.screen = 'playing';

  for (let i = 0; i < 400; i++) {
    // Keep seal perfectly tracking target window
    state.tachometer.sealAngle = state.tachometer.targetAngle;
    // Dodge any spawned hazards cleanly
    state.marginalia.hazards = [];
    stepGame(state, 0.05);
  }

  assert.ok(state.flywheels[0].rpm < state.flywheels[0].redline);
  assert.ok(state.puzzleRings[0].progress > 60);
});

test('Level 1 completes into level_clear when Puzzle Ring I locks', () => {
  const state = createInitialState(0);
  initLevelState(state, 0);
  state.screen = 'playing';

  for (let i = 0; i < 700 && state.screen === 'playing'; i++) {
    state.tachometer.sealAngle = state.tachometer.targetAngle;
    state.marginalia.hazards = [];
    stepGame(state, 0.05);
  }

  assert.equal(state.screen, 'level_clear');
  assert.equal(state.puzzleRings[0].locked, true);
});

test('Level 2 completes into win when both Puzzle Rings lock across split lanes', () => {
  const state = createInitialState(1);
  initLevelState(state, 1);
  state.screen = 'playing';

  for (let i = 0; i < 1200 && state.screen === 'playing'; i++) {
    state.tachometer.sealAngle = state.tachometer.targetAngle;
    state.marginalia.hazards = [];
    // Switch lanes once Ring I locks
    if (state.puzzleRings[0].locked) {
      state.vehicle.lane = 1;
    }
    stepGame(state, 0.05);
  }

  assert.equal(state.screen, 'win');
  assert.equal(state.puzzleRings[0].locked, true);
  assert.equal(state.puzzleRings[1].locked, true);
});

test('Unaligned max throttle pushes flywheel past redline and triggers lose state', () => {
  const state = createInitialState(0);
  initLevelState(state, 0);
  state.screen = 'playing';
  state.tachometer.throttle = 1.0;

  for (let i = 0; i < 400 && state.screen === 'playing'; i++) {
    // Deliberately hold seal 180 degrees out of alignment
    state.tachometer.sealAngle = state.tachometer.targetAngle + Math.PI;
    updateGovernorPhysics(state, 0.05);
  }

  assert.equal(state.screen, 'lose');
  assert.match(state.loseReason, /Redline Limit/i);
});

test('Sprite collisions detect seal pickups and solid marginalia ink hazards', () => {
  const state = createInitialState(0);
  initLevelState(state, 0);
  state.screen = 'playing';

  assert.equal(circleRectOverlap(210, 257, 14, 210, 257, 78, 44), true);

  state.marginalia.pickups.push({ x: state.vehicle.x, y: state.vehicle.y, radius: 14, phase: 0 });
  const scoreBefore = state.score;
  resolveSpriteCollisions(state);
  assert.ok(state.score > scoreBefore);
  assert.equal(state.marginalia.pickups.length, 0);

  state.marginalia.hazards.push({
    x: state.vehicle.x,
    y: state.vehicle.y,
    radius: 18,
    solid: true,
    fadeAlpha: 1,
    seed: 1,
  });
  const inkBefore = state.marginalia.inkLevel;
  resolveSpriteCollisions(state);
  assert.ok(state.marginalia.inkLevel > inkBefore);
});

test('Wax-Seal Vent cools flywheels and purges encroaching marginalia ink', () => {
  const state = createInitialState(0);
  initLevelState(state, 0);
  state.screen = 'playing';
  state.flywheels[0].rpm = 85;
  state.flywheels[0].stress = 50;
  state.marginalia.inkLevel = 45;

  const triggered = triggerWaxSealVent(state);
  assert.equal(triggered, true);
  assert.ok(state.flywheels[0].rpm < 85);
  assert.ok(state.flywheels[0].stress < 50);
  assert.ok(state.marginalia.inkLevel < 45);
});

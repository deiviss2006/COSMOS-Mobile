
export type RunStatus = 'ready' | 'running' | 'paused' | 'won' | 'lost';

export type RunObstacle = {
  id: number;
  x: number;
  y: number;
  radius: number;
  drift: number;
};

export type ScientificSample = {
  id: number;
  x: number;
  y: number;
};

export type EngineParticle = {
  id: number;
  x: number;
  y: number;
  life: number;
};

export type AsteroidRunState = {
  status: RunStatus;
  elapsed: number;
  distance: number;
  score: number;
  energy: number;
  integrity: number;
  samples: number;
  ship: { x: number; y: number };
  obstacles: RunObstacle[];
  samplesInField: ScientificSample[];
  particles: EngineParticle[];
  seed: number;
  nextId: number;
  obstacleSpawn: number;
  sampleSpawn: number;
  particleSpawn: number;
  collisionCooldown: number;
};

export type RunInput = {
  x?: number;
  y?: number;
  dx?: number;
  dy?: number;
};

export const EXTRACTION_SECONDS = 75;
export const SIMULATION_STEP_SECONDS = 1 / 30;
export const SHIP_Y = 0.84;
export const SHIP_MARGIN = 0.12;
const ENERGY_DRAIN_PER_SECOND = 0.75;
const COLLISION_ENERGY_LOSS = 22;

function nextRandom(state: AsteroidRunState): number {
  let value = state.seed | 0;
  value ^= value << 13;
  value ^= value >>> 17;
  value ^= value << 5;
  state.seed = value | 0;
  return (value >>> 0) / 4_294_967_296;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function createRun(seed = 0xC05A05): AsteroidRunState {
  return {
    status: 'ready',
    elapsed: 0,
    distance: 0,
    score: 0,
    energy: 100,
    integrity: 100,
    samples: 0,
    ship: { x: 0.5, y: SHIP_Y },
    obstacles: [],
    samplesInField: [],
    particles: [],
    seed: seed | 0,
    nextId: 1,
    obstacleSpawn: 0.8,
    sampleSpawn: 4.5,
    particleSpawn: 0,
    collisionCooldown: 0,
  };
}

export function startRun(state: AsteroidRunState): AsteroidRunState {
  if (state.status !== 'ready') return state;
  return { ...state, status: 'running' };
}

export function pauseRun(state: AsteroidRunState): AsteroidRunState {
  if (state.status !== 'running') return state;
  return { ...state, status: 'paused' };
}

export function resumeRun(state: AsteroidRunState): AsteroidRunState {
  if (state.status !== 'paused') return state;
  return { ...state, status: 'running' };
}

export function tickRun(
  current: AsteroidRunState,
  input: RunInput = {},
  delta = SIMULATION_STEP_SECONDS,
): AsteroidRunState {
  if (current.status !== 'running' || !Number.isFinite(delta) || delta <= 0) return current;

  const dt = Math.min(delta, 0.1);
  const elapsed = current.elapsed + dt;
  const difficulty = 1 + Math.min(elapsed / 26, 3.2);
  const shipSpeed = 3.5 * dt;
  const desiredX = input.x === undefined
    ? current.ship.x + clamp(Number.isFinite(input.dx) ? input.dx ?? 0 : 0, -1, 1) * shipSpeed
    : Number.isFinite(input.x) ? input.x : current.ship.x;
  const targetX = clamp(desiredX, SHIP_MARGIN, 1 - SHIP_MARGIN);
  const ship = {
    x: clamp(current.ship.x + clamp(targetX - current.ship.x, -shipSpeed, shipSpeed), SHIP_MARGIN, 1 - SHIP_MARGIN),
    y: SHIP_Y,
  };
  let nextId = current.nextId;
  let obstacleSpawn = current.obstacleSpawn - dt;
  let sampleSpawn = current.sampleSpawn - dt;
  let particleSpawn = current.particleSpawn - dt;
  let seed = current.seed;
  const randomState = { ...current, seed };
  let obstacles = current.obstacles
    .map(obstacle => ({
      ...obstacle,
      x: clamp(obstacle.x + obstacle.drift * dt, 0.04, 0.96),
      y: obstacle.y + (0.25 + difficulty * 0.065) * dt,
    }))
    .filter(obstacle => obstacle.y < 1.12);
  let samplesInField = current.samplesInField
    .map(sample => ({ ...sample, y: sample.y + 0.22 * dt }))
    .filter(sample => sample.y < 1.08);
  let spawnedParticles: EngineParticle[] = [];

  if (obstacleSpawn <= 0) {
    const x = 0.08 + nextRandom(randomState) * 0.84;
    const drift = (nextRandom(randomState) - 0.5) * 0.08;
    obstacles = [
      ...obstacles,
      { id: nextId++, x, y: -0.08, radius: 0.042 + nextRandom(randomState) * 0.025, drift },
    ];
    obstacleSpawn = Math.max(0.42, 1.35 - elapsed * 0.009) + nextRandom(randomState) * 0.48;
  }

  if (sampleSpawn <= 0) {
    samplesInField = [
      ...samplesInField,
      { id: nextId++, x: 0.12 + nextRandom(randomState) * 0.76, y: -0.05 },
    ];
    sampleSpawn = 6.2 + nextRandom(randomState) * 3.4;
  }

  if (particleSpawn <= 0) {
    particleSpawn = 0.075;
    spawnedParticles = [{
      id: nextId++,
      x: ship.x + (nextRandom(randomState) - 0.5) * 0.035,
      y: ship.y + 0.045,
      life: 0.45,
    }];
  }

  let energy = Math.max(0, current.energy - dt * ENERGY_DRAIN_PER_SECOND);
  let integrity = current.integrity;
  let sampleCount = current.samples;
  let collisionCooldown = Math.max(0, current.collisionCooldown - dt);

  samplesInField = samplesInField.filter(sample => {
    const distance = Math.hypot((sample.x - ship.x) * 0.8, sample.y - ship.y);
    if (distance > 0.085) return true;
    sampleCount += 1;
    energy = Math.min(100, energy + 14);
    return false;
  });

  if (collisionCooldown === 0) {
    const hit = obstacles.find(obstacle =>
      Math.hypot((obstacle.x - ship.x) * 0.8, obstacle.y - ship.y) < obstacle.radius + 0.04);
    if (hit) {
      obstacles = obstacles.filter(obstacle => obstacle.id !== hit.id);
      integrity = Math.max(0, integrity - 34);
      energy = Math.max(0, energy - COLLISION_ENERGY_LOSS);
      collisionCooldown = 0.85;
    }
  }

  const particles = [
    ...spawnedParticles,
    ...current.particles
      .map(particle => ({ ...particle, y: particle.y + dt * 0.13, life: particle.life - dt }))
      .filter(particle => particle.life > 0),
  ];
  const status: RunStatus = energy <= 0 || integrity <= 0
    ? 'lost'
    : elapsed >= EXTRACTION_SECONDS
      ? 'won'
      : 'running';
  const distance = Math.min(EXTRACTION_SECONDS * 26, elapsed * 26);

  return {
    ...current,
    status,
    elapsed,
    distance,
    score: Math.floor(elapsed * 12) + sampleCount * 200,
    energy,
    integrity,
    samples: sampleCount,
    ship,
    obstacles,
    samplesInField,
    particles,
    seed: randomState.seed,
    nextId,
    obstacleSpawn,
    sampleSpawn,
    particleSpawn,
    collisionCooldown,
  };
}

export function restartRun(seed = 0xC05A05): AsteroidRunState {
  return createRun(seed);
}

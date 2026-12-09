import {
  createPowerupState,
  tickPowerups,
  type PowerupState,
} from "./powerups";

import { createCombat, tickCombat, type CombatState } from "./combat";

import {
  createUpgradeLevels,
  normalizeUpgrades,
  getUpgradeStats,
  type UpgradeLevels,
} from "./upgrades";

import {
  createAbilityState,
  tickAbility,
  activateAbility,
  canActivateAbility,
  getQuantumDamage,
  addAbilityCharge,
  type AbilityState,
} from "./abilities";

import { isBossWave } from "./bosses";

export type RunStatus = "ready" | "running" | "paused" | "won" | "lost";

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

  maxEnergy: number;
  maxIntegrity: number;

  permanentUpgrades: UpgradeLevels;

  ability: AbilityState;

  powerups: PowerupState;

  samples: number;

  ship: {
    x: number;
    y: number;
  };

  obstacles: RunObstacle[];
  samplesInField: ScientificSample[];
  particles: EngineParticle[];

  seed: number;
  nextId: number;

  obstacleSpawn: number;
  sampleSpawn: number;
  particleSpawn: number;
  collisionCooldown: number;

  combat: CombatState;
};

export type RunInput = {
  x?: number;
  y?: number;
  dx?: number;
  dy?: number;
};

export const EXTRACTION_SECONDS = 75;

export const SIMULATION_STEP_SECONDS = 1 / 60;
export const SHIP_Y = 0.84;
export const SHIP_MARGIN = 0.12;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function nextRandom(state: AsteroidRunState) {
  let value = state.seed | 0;

  value ^= value << 13;
  value ^= value >>> 17;
  value ^= value << 5;

  state.seed = value | 0;

  return (value >>> 0) / 4294967296;
}

/* =========================================
   CREACIÓN DE PARTIDA
========================================= */

export function createRun(
  seed = 0xc05a05,
  permanentUpgrades: UpgradeLevels = createUpgradeLevels(),
): AsteroidRunState {
  const levels = normalizeUpgrades(permanentUpgrades);

  const stats = getUpgradeStats(levels);

  return {
    status: "ready",

    elapsed: 0,
    distance: 0,
    score: 0,

    energy: stats.maxShield,
    integrity: stats.maxIntegrity,

    maxEnergy: stats.maxShield,
    maxIntegrity: stats.maxIntegrity,

    permanentUpgrades: levels,

    ability: createAbilityState(),

    powerups: createPowerupState(seed ^ 0xab1205),

    samples: 0,

    ship: {
      x: 0.5,
      y: SHIP_Y,
    },

    obstacles: [],
    samplesInField: [],
    particles: [],

    seed: seed | 0 || 1,
    nextId: 1,

    obstacleSpawn: 2,
    sampleSpawn: 8,
    particleSpawn: 0,
    collisionCooldown: 0,

    combat: {
      ...createCombat(),
      seed: (seed ^ 0xcafe123) | 0 || 1,
    },
  };
}

/* =========================================
   CONTROL DE PARTIDA
========================================= */

export function startRun(state: AsteroidRunState): AsteroidRunState {
  if (state.status !== "ready") {
    return state;
  }

  return {
    ...state,
    status: "running",
  };
}

export function pauseRun(state: AsteroidRunState): AsteroidRunState {
  if (state.status !== "running") {
    return state;
  }

  return {
    ...state,
    status: "paused",
  };
}

export function resumeRun(state: AsteroidRunState): AsteroidRunState {
  if (state.status !== "paused") {
    return state;
  }

  return {
    ...state,
    status: "running",
  };
}

/* =========================================
   QUANTUM BLAST
========================================= */

export function activateQuantumBlast(
  current: AsteroidRunState,
): AsteroidRunState {
  if (current.status !== "running" || !canActivateAbility(current.ability)) {
    return current;
  }

  const damage = getQuantumDamage(current.permanentUpgrades);

  const boss = current.combat.boss;

  return {
    ...current,

    ability: activateAbility(current.ability),

    obstacles: [],

    obstacleSpawn: 2,

    combat: {
      ...current.combat,

      // El motor de combate procesará
      // las bajas y sus recompensas.

      enemies: current.combat.enemies.map((enemy) => ({
        ...enemy,
        hp: 0,
      })),

      projectiles: current.combat.projectiles.filter(
        (projectile) => !projectile.hostile,
      ),

      boss:
        boss && !boss.entering
          ? {
              ...boss,
              hp: Math.max(0, boss.hp - damage),
            }
          : boss,
    },
  };
}

/* =========================================
   MOTOR DE SIMULACIÓN
========================================= */

export function tickRun(
  current: AsteroidRunState,
  input: RunInput = {},
  delta = SIMULATION_STEP_SECONDS,
): AsteroidRunState {
  if (current.status !== "running" || !Number.isFinite(delta) || delta <= 0) {
    return current;
  }

  const dt = Math.min(delta, 0.1);

  const elapsed = current.elapsed + dt;

  const stats = getUpgradeStats(current.permanentUpgrades);

  const difficulty = 1 + Math.min(elapsed / 90, 2);

  /* Movimiento */

  const shipSpeed = 3.5 * dt;

  const horizontalInput =
    typeof input.dx === "number" && Number.isFinite(input.dx) ? input.dx : 0;

  const desiredX =
    input.x === undefined
      ? current.ship.x + clamp(horizontalInput, -1, 1) * shipSpeed
      : Number.isFinite(input.x)
        ? input.x
        : current.ship.x;

  const targetX = clamp(desiredX, SHIP_MARGIN, 1 - SHIP_MARGIN);

  const ship = {
    x: clamp(
      current.ship.x + clamp(targetX - current.ship.x, -shipSpeed, shipSpeed),
      SHIP_MARGIN,
      1 - SHIP_MARGIN,
    ),

    y: SHIP_Y,
  };

  let nextId = current.nextId;

  let obstacleSpawn = current.obstacleSpawn - dt;

  let sampleSpawn = current.sampleSpawn - dt;

  let particleSpawn = current.particleSpawn - dt;

  const randomState = { ...current };

  const powerupResult = tickPowerups(
    current.powerups,
    ship,
    dt,
    stats.collectionMultiplier,
  );

  const powerups = powerupResult.powerups;

  /* Sistema de combate */

  const battle = tickCombat(
    current.combat,
    ship,
    elapsed,
    dt,
    current.permanentUpgrades,
    powerups.effects,
  );

  const combat = battle.combat;

  const newKills = Math.max(0, combat.kills - current.combat.kills);

  const ability = addAbilityCharge(
    tickAbility(current.ability, dt, newKills),
    powerupResult.quantumCharge,
  );

  const quantumActive = ability.remaining > 0;

  const bossEncounter = isBossWave(combat.wave);

  /* =========================================
     ASTEROIDES
  ========================================= */

  let obstacles = current.obstacles
    .map((obstacle) => ({
      ...obstacle,

      x: clamp(obstacle.x + obstacle.drift * dt, 0.04, 0.96),

      y: obstacle.y + (0.18 + difficulty * 0.035) * dt,
    }))
    .filter((obstacle) => obstacle.y < 1.12);

  if (bossEncounter || quantumActive) {
    obstacles = [];
    obstacleSpawn = 2;
  } else if (obstacleSpawn <= 0 && obstacles.length < 24) {
    obstacles.push({
      id: nextId++,

      x: 0.08 + nextRandom(randomState) * 0.84,

      y: -0.08,

      radius: 0.035 + nextRandom(randomState) * 0.025,

      drift: (nextRandom(randomState) - 0.5) * 0.08,
    });

    obstacleSpawn =
      Math.max(0.9, 2.4 / difficulty) + nextRandom(randomState) * 0.5;
  }

  /* =========================================
     RECURSOS DE REPARACIÓN
  ========================================= */

  let samplesInField = current.samplesInField
    .map((sample) => ({
      ...sample,
      y: sample.y + 0.17 * dt,
    }))
    .filter((sample) => sample.y < 1.08);

  if (sampleSpawn <= 0) {
    samplesInField.push({
      id: nextId++,

      x: 0.12 + nextRandom(randomState) * 0.76,

      y: -0.05,
    });

    sampleSpawn = 9 + nextRandom(randomState) * 5;
  }

  let energy = current.energy;

  let integrity = Math.min(
    current.maxIntegrity,
    current.integrity + current.maxIntegrity * powerupResult.repairFraction,
  );

  let samples = current.samples;

  let collisionCooldown = Math.max(0, current.collisionCooldown - dt);

  /* Recolección magnética */

  const collectionRadius = 0.065 * stats.collectionMultiplier;

  samplesInField = samplesInField.filter((sample) => {
    const distance = Math.hypot((sample.x - ship.x) * 0.8, sample.y - ship.y);

    if (distance > collectionRadius) {
      return true;
    }

    samples++;

    integrity = Math.min(current.maxIntegrity, integrity + 18);

    energy = Math.min(current.maxEnergy, energy + 25);

    return false;
  });

  /* =========================================
   IMPACTOS Y ESCUDO
========================================= */

  let incomingDamage = battle.damage;

  const shieldActive = powerups.effects.shield > 0;

  if (collisionCooldown === 0 || shieldActive) {
    const hit = obstacles.find(
      (obstacle) =>
        Math.hypot((obstacle.x - ship.x) * 0.8, obstacle.y - ship.y) <
        obstacle.radius + 0.025,
    );

    if (hit) {
      obstacles = obstacles.filter((obstacle) => obstacle.id !== hit.id);

      incomingDamage += 24;
    }

    if (incomingDamage > 0 && !shieldActive) {
      const absorbed = Math.min(energy, incomingDamage * 0.65);

      energy = Math.max(0, energy - absorbed);

      integrity = Math.max(0, integrity - (incomingDamage - absorbed));

      collisionCooldown = 0.55;
    }
  }

  /* =========================================
     PARTÍCULAS DEL MOTOR
  ========================================= */

  const particles = current.particles
    .map((particle) => ({
      ...particle,

      y: particle.y + dt * 0.13,

      life: particle.life - dt,
    }))
    .filter((particle) => particle.life > 0);

  if (particleSpawn <= 0) {
    particles.push({
      id: nextId++,

      x: ship.x + (nextRandom(randomState) - 0.5) * 0.035,

      y: ship.y + 0.045,

      life: 0.45,
    });

    particleSpawn = 0.075;
  }

  /* =========================================
     ESTADO Y PUNTUACIÓN
  ========================================= */

  const status: RunStatus = integrity <= 0 ? "lost" : "running";

  return {
    ...current,

    status,
    elapsed,
    distance: elapsed * 26,

    score: Math.floor(elapsed * 12) + samples * 200 + combat.bonusScore,

    energy,
    integrity,
    samples,
    ship,
    ability,
    powerups,

    obstacles,
    samplesInField,
    particles,

    seed: randomState.seed,
    nextId,

    obstacleSpawn,
    sampleSpawn,
    particleSpawn,
    collisionCooldown,

    combat,
  };
}

/* =========================================
   REINICIAR PARTIDA
========================================= */

export function restartRun(
  seed = 0xc05a05,
  permanentUpgrades: UpgradeLevels = createUpgradeLevels(),
): AsteroidRunState {
  return createRun(seed, permanentUpgrades);
}

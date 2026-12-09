import type { PowerupEffects } from "./powerups";

import {
  createUpgradeLevels,
  getUpgradeStats,
  type UpgradeLevels,
} from "./upgrades";

import {
  createBoss,
  tickBoss,
  isBossWave,
  BOSS_WARNING_SECONDS,
  type BossState,
} from "./bosses";

/* =========================================
   TIPOS DE COMBATE
========================================= */

export type EnemyKind = "scout" | "interceptor" | "destroyer";

export type Enemy = {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  originX: number;
  age: number;
  fireTimer: number;
};

export type Projectile = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  hostile: boolean;
};

export type Coin = {
  id: number;
  x: number;
  y: number;
  value: number;
};

export type Explosion = {
  id: number;
  x: number;
  y: number;
  life: number;
};

export type WeaponUpgrade = {
  id: number;
  x: number;
  y: number;
};

export type CombatState = {
  enemies: Enemy[];
  projectiles: Projectile[];
  coins: Coin[];
  explosions: Explosion[];
  upgrades: WeaponUpgrade[];

  boss: BossState | null;
  bossWarning: number;
  bossesDefeated: number;

  collectedCoins: number;
  kills: number;
  bonusScore: number;
  weaponLevel: number;

  wave: number;
  waveElapsed: number;

  fireTimer: number;
  enemyTimer: number;
  nextId: number;
  seed: number;
};

/* =========================================
   CONFIGURACIÓN
========================================= */

export const MAX_ENEMIES = 16;
export const MAX_PROJECTILES = 100;
export const MAX_COINS = 32;
export const MAX_EXPLOSIONS = 16;
export const MAX_UPGRADES = 4;

export const WAVE_DURATION = 20;

const enemyConfig = {
  scout: {
    hp: 20,
    speed: 0.13,
    reward: 5,
    score: 100,
    fireRate: 2.8,
  },

  interceptor: {
    hp: 40,
    speed: 0.19,
    reward: 10,
    score: 250,
    fireRate: 1.9,
  },

  destroyer: {
    hp: 100,
    speed: 0.085,
    reward: 25,
    score: 500,
    fireRate: 1.3,
  },
};

/* =========================================
   ESTADO INICIAL
========================================= */

export function createCombat(): CombatState {
  return {
    enemies: [],
    projectiles: [],
    coins: [],
    explosions: [],
    upgrades: [],

    boss: null,
    bossWarning: 0,
    bossesDefeated: 0,

    collectedCoins: 0,
    kills: 0,
    bonusScore: 0,
    weaponLevel: 1,

    wave: 1,
    waveElapsed: 0,

    fireTimer: 0,
    enemyTimer: 2,
    nextId: 1,
    seed: 0xcafe123,
  };
}

/* =========================================
   UTILIDADES
========================================= */

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function intersects(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  rx: number,
  ry: number,
) {
  const dx = (ax - bx) / rx;
  const dy = (ay - by) / ry;

  return dx * dx + dy * dy < 1;
}

/* =========================================
   MOTOR DE COMBATE
========================================= */

export function tickCombat(
  current: CombatState,
  ship: { x: number; y: number },
  _elapsed: number,
  dt: number,
  permanentUpgrades: UpgradeLevels = createUpgradeLevels(),
  effects: PowerupEffects = {
    shield: 0,
    magnet: 0,
    overdrive: 0,
  },
): {
  combat: CombatState;
  damage: number;
} {
  const stats = getUpgradeStats(permanentUpgrades);

  let nextId = current.nextId;
  let seed = current.seed || 1;
  let damage = 0;

  function random() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;

    return (seed >>> 0) / 4294967296;
  }

  /* =========================================
     ESTADO DE OLEADAS
  ========================================= */

  let wave = current.wave;
  let waveElapsed = current.waveElapsed + dt;

  let boss = current.boss ? { ...current.boss } : null;

  let bossWarning = current.bossWarning;
  let bossesDefeated = current.bossesDefeated;

  let fireTimer = current.fireTimer - dt;
  let enemyTimer = current.enemyTimer - dt;

  let kills = current.kills;
  let bonusScore = current.bonusScore;
  let collectedCoins = current.collectedCoins;
  let weaponLevel = current.weaponLevel;

  let enemies = current.enemies.map((enemy) => ({ ...enemy }));

  let projectiles = current.projectiles.map((projectile) => ({
    ...projectile,
  }));

  /* =========================================
     AVANCE DE OLEADA
  ========================================= */

  if (!isBossWave(wave) && waveElapsed >= WAVE_DURATION) {
    wave++;
    waveElapsed = 0;

    if (isBossWave(wave)) {
      bossWarning = BOSS_WARNING_SECONDS;

      // Limpiar enemigos normales antes
      // del enfrentamiento especial.

      enemies = [];

      projectiles = projectiles.filter((projectile) => !projectile.hostile);
    }
  }

  const bossWave = isBossWave(wave);

  const difficulty = 1 + Math.min((wave - 1) * 0.12, 2);

  /* =========================================
     ADVERTENCIA DE JEFE
  ========================================= */

  if (bossWave && !boss) {
    bossWarning = Math.max(0, bossWarning - dt);

    if (bossWarning <= 0) {
      boss = createBoss(wave);
    }
  }

  /* =========================================
     MOVIMIENTO DE ENEMIGOS
  ========================================= */

  enemies = enemies
    .map((enemy) => {
      const age = enemy.age + dt;

      const movement =
        enemy.kind === "interceptor"
          ? Math.sin(age * 3.5) * 0.16
          : Math.sin(age * 1.5) * 0.035;

      return {
        ...enemy,

        age,

        x: clamp(enemy.originX + movement, 0.07, 0.93),

        y: enemy.y + enemy.speed * dt,

        fireTimer: enemy.fireTimer - dt,
      };
    })
    .filter((enemy) => enemy.y < 1.12);

  /* =========================================
     MOVIMIENTO DE PROYECTILES
  ========================================= */

  projectiles = projectiles
    .map((projectile) => ({
      ...projectile,

      x: projectile.x + projectile.vx * dt,

      y: projectile.y + projectile.vy * dt,
    }))
    .filter(
      (projectile) =>
        projectile.y > -0.12 &&
        projectile.y < 1.12 &&
        projectile.x > -0.1 &&
        projectile.x < 1.1,
    );

  /* =========================================
     MONEDAS Y POTENCIADORES
  ========================================= */

  let coins = current.coins
    .map((coin) => {
      let x = coin.x;
      let y = coin.y + dt * 0.13;

      if (effects.magnet > 0) {
        const dx = ship.x - x;
        const dy = ship.y - y;

        const distance = Math.hypot(dx, dy);

        if (distance < 0.45 && distance > 0) {
          const speed = Math.min(distance, dt * 0.85);

          x += (dx / distance) * speed;
          y += (dy / distance) * speed;
        }
      }

      return {
        ...coin,
        x,
        y,
      };
    })
    .filter((coin) => coin.y < 1.08);

  let upgrades = current.upgrades
    .map((upgrade) => ({
      ...upgrade,
      y: upgrade.y + dt * 0.14,
    }))
    .filter((upgrade) => upgrade.y < 1.08);

  const explosions = current.explosions
    .map((explosion) => ({
      ...explosion,
      life: explosion.life - dt,
    }))
    .filter((explosion) => explosion.life > 0);

  /* =========================================
     APARICIÓN DE ENEMIGOS NORMALES
  ========================================= */

  if (!bossWave && enemyTimer <= 0 && enemies.length < MAX_ENEMIES) {
    const roll = random();

    const kind: EnemyKind =
      wave >= 3 && roll > 0.78
        ? "destroyer"
        : wave >= 2 && roll > 0.45
          ? "interceptor"
          : "scout";

    const config = enemyConfig[kind];

    const x = 0.12 + random() * 0.76;

    const hp = Math.round(config.hp * difficulty);

    enemies.push({
      id: nextId++,
      kind,
      x,
      originX: x,
      y: -0.08,
      hp,
      maxHp: hp,
      age: 0,
      speed: config.speed * difficulty,
      fireTimer: 1.4 + random(),
    });

    enemyTimer = Math.max(0.55, 2.3 / difficulty) + random() * 0.5;
  }

  /* =========================================
     ARMAMENTO DEL JUGADOR
  ========================================= */

  if (fireTimer <= 0) {
    const shots = Math.min(weaponLevel, 5);

    const baseDamage = 10 + (weaponLevel - 1) * 3;

    const projectileDamage = baseDamage * stats.damageMultiplier;

    for (let i = 0; i < shots; i++) {
      if (projectiles.length >= MAX_PROJECTILES) {
        break;
      }

      const offset = i - (shots - 1) / 2;

      projectiles.push({
        id: nextId++,

        x: ship.x + offset * 0.025,

        y: ship.y - 0.045,

        vx: offset * 0.045,

        vy: -1.1,

        damage: projectileDamage,

        hostile: false,
      });
    }

    const baseInterval = Math.max(0.13, 0.34 - weaponLevel * 0.035);

    const overdriveMultiplier = effects.overdrive > 0 ? 2 : 1;

    fireTimer +=
      baseInterval / (stats.fireRateMultiplier * overdriveMultiplier);
  }

  /* =========================================
     DISPAROS DE ENEMIGOS NORMALES
  ========================================= */

  enemies = enemies.map((enemy) => {
    if (enemy.fireTimer > 0 || enemy.y < 0.06 || enemy.y > ship.y - 0.12) {
      return enemy;
    }

    const config = enemyConfig[enemy.kind];

    if (projectiles.length < MAX_PROJECTILES) {
      const direction = clamp((ship.x - enemy.x) * 0.65, -0.3, 0.3);

      projectiles.push({
        id: nextId++,

        x: enemy.x,

        y: enemy.y + 0.035,

        vx: direction,

        vy: Math.min(0.85, 0.42 + wave * 0.015),

        damage: enemy.kind === "destroyer" ? 24 : 12,

        hostile: true,
      });
    }

    return {
      ...enemy,

      fireTimer: config.fireRate / difficulty,
    };
  });

  /* =========================================
     MOVIMIENTO Y ATAQUES DEL JEFE
  ========================================= */

  if (boss) {
    const result = tickBoss(boss, ship, dt);

    boss = result.boss;

    for (const shot of result.shots) {
      if (projectiles.length >= MAX_PROJECTILES) {
        break;
      }

      projectiles.push({
        id: nextId++,
        ...shot,
      });
    }
  }

  /* =========================================
     COLISIONES DE PROYECTILES
  ========================================= */

  projectiles = projectiles.filter((projectile) => {
    /* Impacto contra el jugador */

    if (projectile.hostile) {
      if (
        intersects(projectile.x, projectile.y, ship.x, ship.y, 0.045, 0.025)
      ) {
        damage += projectile.damage;

        return false;
      }

      return true;
    }

    /* Impacto contra el jefe */

    if (
      boss &&
      boss.hp > 0 &&
      !boss.entering &&
      intersects(projectile.x, projectile.y, boss.x, boss.y, 0.19, 0.055)
    ) {
      boss.hp = Math.max(0, boss.hp - projectile.damage);

      return false;
    }

    /* Impacto contra enemigo normal */

    const target = enemies.find(
      (enemy) =>
        enemy.hp > 0 &&
        intersects(
          projectile.x,
          projectile.y,
          enemy.x,
          enemy.y,

          enemy.kind === "destroyer" ? 0.075 : 0.055,

          0.035,
        ),
    );

    if (!target) {
      return true;
    }

    target.hp = Math.max(0, target.hp - projectile.damage);

    return false;
  });

  /* =========================================
     DESTRUCCIÓN DE ENEMIGOS
  ========================================= */

  enemies = enemies.filter((enemy) => {
    if (enemy.hp > 0) {
      if (intersects(enemy.x, enemy.y, ship.x, ship.y, 0.075, 0.045)) {
        damage += 25;

        explosions.push({
          id: nextId++,
          x: enemy.x,
          y: enemy.y,
          life: 0.5,
        });

        return false;
      }

      return true;
    }

    kills++;

    const config = enemyConfig[enemy.kind];

    bonusScore += config.score;

    coins.push({
      id: nextId++,
      x: enemy.x,
      y: enemy.y,
      value: config.reward,
    });

    explosions.push({
      id: nextId++,
      x: enemy.x,
      y: enemy.y,
      life: 0.5,
    });

    if (kills % 5 === 0 && weaponLevel < 5 && upgrades.length < MAX_UPGRADES) {
      upgrades.push({
        id: nextId++,
        x: enemy.x,
        y: enemy.y,
      });
    }

    return false;
  });

  /* =========================================
     DESTRUCCIÓN DEL JEFE
  ========================================= */

  if (boss && boss.hp <= 0) {
    bossesDefeated++;
    kills++;

    bonusScore += boss.score;

    // La recompensa del jefe se acredita
    // directamente al saldo de la partida.

    collectedCoins += boss.reward;

    /* Explosión múltiple */

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;

      const radius = 0.035 + random() * 0.12;

      explosions.push({
        id: nextId++,

        x: clamp(boss.x + Math.cos(angle) * radius, 0.04, 0.96),

        y: clamp(boss.y + Math.sin(angle) * radius * 0.5, 0.04, 0.96),

        life: 0.5,
      });
    }

    /* Potenciador de armamento */

    if (weaponLevel < 5 && upgrades.length < MAX_UPGRADES) {
      upgrades.push({
        id: nextId++,
        x: boss.x,
        y: boss.y,
      });
    }

    /* Eliminar proyectiles hostiles */

    projectiles = projectiles.filter((projectile) => !projectile.hostile);

    /* Finalizar enfrentamiento */

    boss = null;
    bossWarning = 0;

    wave++;
    waveElapsed = 0;

    // Breve descanso antes de que
    // aparezcan nuevos enemigos.

    enemyTimer = 3;
  }

  /* =========================================
     RECOLECCIÓN MAGNÉTICA
  ========================================= */

  const collectionMultiplier = stats.collectionMultiplier;

  coins = coins.filter((coin) => {
    if (
      intersects(
        coin.x,
        coin.y,
        ship.x,
        ship.y,

        0.09 * collectionMultiplier,

        0.05 * collectionMultiplier,
      )
    ) {
      collectedCoins += coin.value;

      return false;
    }

    return true;
  });

  /* =========================================
     POTENCIADORES TEMPORALES
  ========================================= */

  upgrades = upgrades.filter((upgrade) => {
    if (
      intersects(
        upgrade.x,
        upgrade.y,
        ship.x,
        ship.y,

        0.085 * collectionMultiplier,

        0.045 * collectionMultiplier,
      )
    ) {
      weaponLevel = Math.min(5, weaponLevel + 1);

      return false;
    }

    return true;
  });

  /* =========================================
     ACTUALIZAR ESTADO
  ========================================= */

  const combat: CombatState = {
    enemies,

    projectiles,

    coins: coins.slice(-MAX_COINS),

    explosions: explosions.slice(-MAX_EXPLOSIONS),

    upgrades,

    boss,
    bossWarning,
    bossesDefeated,

    kills,
    bonusScore,
    collectedCoins,
    weaponLevel,

    wave,
    waveElapsed,

    fireTimer,
    enemyTimer,
    nextId,
    seed,
  };

  return {
    combat,
    damage,
  };
}

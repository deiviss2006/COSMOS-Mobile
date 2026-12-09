
export type BossKind =
  | 'sentinel'
  | 'phantom'
  | 'titan'
  | 'oblivion';

export type BossDefinition = {
  id: BossKind;
  name: string;
  hp: number;
  reward: number;
  score: number;
  tone: string;
  fireInterval: number;
};

export const BOSSES: BossDefinition[] = [
  {
    id: 'sentinel',
    name: 'Sentinel',
    hp: 650,
    reward: 100,
    score: 2500,
    tone: '#FF667A',
    fireInterval: 1.8,
  },
  {
    id: 'phantom',
    name: 'Phantom Overlord',
    hp: 1300,
    reward: 250,
    score: 5000,
    tone: '#AE85FF',
    fireInterval: 1.5,
  },
  {
    id: 'titan',
    name: 'Titan',
    hp: 2400,
    reward: 500,
    score: 10000,
    tone: '#FFB45E',
    fireInterval: 1.25,
  },
  {
    id: 'oblivion',
    name: 'Oblivion',
    hp: 4000,
    reward: 1000,
    score: 20000,
    tone: '#FF4081',
    fireInterval: 1,
  },
];

export type BossState = {
  kind: BossKind;
  name: string;
  wave: number;

  x: number;
  y: number;

  hp: number;
  maxHp: number;

  age: number;
  phase: number;

  fireTimer: number;
  attackIndex: number;

  entering: boolean;

  reward: number;
  score: number;
};

export type BossShot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  hostile: true;
};

export const BOSS_WARNING_SECONDS = 3;

export function getBossDefinition(
  kind: BossKind,
): BossDefinition {
  return (
    BOSSES.find(boss => boss.id === kind) ??
    BOSSES[0]
  );
}

export function isBossWave(wave: number) {
  return wave >= 5 && wave % 5 === 0;
}

export function createBoss(
  wave: number,
): BossState {
  const index = Math.max(
    0,
    Math.floor(wave / 5) - 1,
  );

  const definition =
    BOSSES[index % BOSSES.length];

  const cycle = Math.floor(
    index / BOSSES.length,
  );

  const multiplier = 1 + cycle * 0.5;

  const hp = Math.round(
    definition.hp * multiplier,
  );

  return {
    kind: definition.id,
    name: definition.name,
    wave,

    x: 0.5,
    y: -0.2,

    hp,
    maxHp: hp,

    age: 0,
    phase: 1,

    fireTimer: 1.5,
    attackIndex: 0,

    entering: true,

    reward: Math.round(
      definition.reward * multiplier,
    ),

    score: Math.round(
      definition.score * multiplier,
    ),
  };
}

function clamp(
  value: number,
  min: number,
  max: number,
) {
  return Math.max(
    min,
    Math.min(max, value),
  );
}

export function tickBoss(
  current: BossState,
  ship: { x: number; y: number },
  dt: number,
): {
  boss: BossState;
  shots: BossShot[];
} {
  const boss = {
    ...current,
    age: current.age + dt,
  };

  const shots: BossShot[] = [];

  if (boss.hp <= 0) {
    return { boss, shots };
  }

  /* Entrada cinematográfica */

  if (boss.entering) {
    boss.y = Math.min(
      0.19,
      boss.y + dt * 0.18,
    );

    if (boss.y >= 0.19) {
      boss.entering = false;
      boss.age = 0;
    }

    return { boss, shots };
  }

  /* Fases de combate */

  const health =
    boss.hp / boss.maxHp;

  boss.phase =
    health <= 0.25
      ? 3
      : health <= 0.6
        ? 2
        : 1;

  const phaseBoost =
    1 + (boss.phase - 1) * 0.2;

  /* Movimiento individual */

  switch (boss.kind) {
    case 'sentinel':
      boss.x =
        0.5 +
        Math.sin(boss.age * 0.85) * 0.25;

      boss.y = 0.19;
      break;

    case 'phantom':
      boss.x =
        0.5 +
        Math.sin(
          boss.age * 1.6 * phaseBoost,
        ) * 0.28;

      boss.y =
        0.19 +
        Math.sin(boss.age * 2) * 0.045;
      break;

    case 'titan':
      boss.x =
        0.5 +
        Math.sin(boss.age * 0.55) * 0.2;

      boss.y = 0.21;
      break;

    case 'oblivion':
      boss.x =
        0.5 +
        Math.sin(
          boss.age * 1.25 * phaseBoost,
        ) * 0.26;

      boss.y =
        0.2 +
        Math.sin(boss.age * 1.7) * 0.06;
      break;
  }

  boss.x = clamp(boss.x, 0.2, 0.8);

  boss.fireTimer -= dt;

  if (boss.fireTimer > 0) {
    return { boss, shots };
  }

  /* Generador de proyectiles */

  function shoot(
    vx: number,
    vy: number,
    damage: number,
    offsetX = 0,
  ) {
    shots.push({
      x: boss.x + offsetX,
      y: boss.y + 0.055,
      vx,
      vy,
      damage,
      hostile: true,
    });
  }

  function fan(
    count: number,
    spread: number,
    speed: number,
    damage: number,
  ) {
    for (let i = 0; i < count; i++) {
      const angle =
        count === 1
          ? 0
          : -spread +
            (i / (count - 1)) *
              spread * 2;

      shoot(
        Math.sin(angle) * speed,
        Math.cos(angle) * speed,
        damage,
      );
    }
  }

  function aimed(
    speed: number,
    damage: number,
    offsetX = 0,
  ) {
    const dx =
      ship.x - (boss.x + offsetX);

    const dy =
      ship.y - (boss.y + 0.055);

    const length =
      Math.hypot(dx, dy) || 1;

    shoot(
      (dx / length) * speed,
      (dy / length) * speed,
      damage,
      offsetX,
    );
  }

  /* Patrones de ataque */

  switch (boss.kind) {
    case 'sentinel':
      fan(
        boss.phase === 1 ? 5 : 7,
        0.65,
        0.42,
        12,
      );
      break;

    case 'phantom':
      aimed(0.65, 14, -0.045);
      aimed(0.65, 14, 0.045);

      if (boss.phase >= 2) {
        fan(3, 0.45, 0.45, 10);
      }
      break;

    case 'titan':
      for (let i = -2; i <= 2; i++) {
        shoot(
          i * 0.055,
          0.48,
          18,
          i * 0.045,
        );
      }

      if (boss.phase >= 2) {
        aimed(0.7, 20);
      }
      break;

    case 'oblivion':
      if (boss.attackIndex % 2 === 0) {
        fan(
          boss.phase === 3 ? 11 : 7,
          0.95,
          0.48,
          16,
        );
      } else {
        aimed(0.75, 20, -0.065);
        aimed(0.75, 20, 0);
        aimed(0.75, 20, 0.065);
      }
      break;
  }

  boss.attackIndex++;

  boss.fireTimer =
    getBossDefinition(boss.kind)
      .fireInterval / phaseBoost;

  return { boss, shots };
}


export type PowerupKind =
  | 'shield'
  | 'repair'
  | 'magnet'
  | 'overdrive'
  | 'quantum';

export type PowerupDefinition = {
  name: string;
  tone: string;
  symbol: string;
  duration: number;
};

export type Powerup = {
  id: number;
  kind: PowerupKind;
  x: number;
  y: number;
};

export type PowerupEffects = {
  shield: number;
  magnet: number;
  overdrive: number;
};

export type PowerupState = {
  items: Powerup[];
  effects: PowerupEffects;
  spawnTimer: number;
  nextId: number;
  seed: number;
  collected: number;
  lastCollected: PowerupKind | null;
  notificationTimer: number;
};

export const MAX_POWERUPS = 4;

export const POWERUP_DEFINITIONS: Record<
  PowerupKind,
  PowerupDefinition
> = {
  shield: {
    name: 'Energy Shield',
    tone: '#537DFF',
    symbol: '⬡',
    duration: 8,
  },

  repair: {
    name: 'Nano Repair',
    tone: '#75DFB5',
    symbol: '+',
    duration: 0,
  },

  magnet: {
    name: 'Gravity Magnet',
    tone: '#F2C879',
    symbol: '◎',
    duration: 10,
  },

  overdrive: {
    name: 'Overdrive',
    tone: '#AE85FF',
    symbol: 'ϟ',
    duration: 8,
  },

  quantum: {
    name: 'Quantum Core',
    tone: '#81DFFF',
    symbol: '◇',
    duration: 0,
  },
};

const POWERUP_KINDS: PowerupKind[] = [
  'shield',
  'repair',
  'magnet',
  'overdrive',
  'quantum',
];

export function createPowerupState(
  seed = 0xAB1205,
): PowerupState {
  return {
    items: [],

    effects: {
      shield: 0,
      magnet: 0,
      overdrive: 0,
    },

    spawnTimer: 12,
    nextId: 1,
    seed: (seed | 0) || 1,
    collected: 0,
    lastCollected: null,
    notificationTimer: 0,
  };
}

export function getPowerupDefinition(
  kind: PowerupKind,
): PowerupDefinition {
  return POWERUP_DEFINITIONS[kind];
}

export function tickPowerups(
  current: PowerupState,
  ship: { x: number; y: number },
  dt: number,
  collectionMultiplier = 1,
): {
  powerups: PowerupState;
  repairFraction: number;
  quantumCharge: number;
} {
  if (!Number.isFinite(dt) || dt <= 0) {
    return {
      powerups: current,
      repairFraction: 0,
      quantumCharge: 0,
    };
  }

  let seed = current.seed || 1;
  let nextId = current.nextId;

  function random() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;

    return (seed >>> 0) / 4294967296;
  }

  let spawnTimer =
    current.spawnTimer - dt;

  let collected = current.collected;

  let lastCollected =
    current.lastCollected;

  let notificationTimer = Math.max(
    0,
    current.notificationTimer - dt,
  );

  let repairFraction = 0;
  let quantumCharge = 0;

  /* Duración de efectos */

  const effects: PowerupEffects = {
    shield: Math.max(
      0,
      current.effects.shield - dt,
    ),

    magnet: Math.max(
      0,
      current.effects.magnet - dt,
    ),

    overdrive: Math.max(
      0,
      current.effects.overdrive - dt,
    ),
  };

  /* Movimiento */

  let items = current.items
    .map(item => ({
      ...item,
      y: item.y + dt * 0.12,
    }))
    .filter(item => item.y < 1.08);

  /* Generación */

  if (
    spawnTimer <= 0 &&
    items.length < MAX_POWERUPS
  ) {
    const kind =
      POWERUP_KINDS[
        Math.floor(
          random() * POWERUP_KINDS.length,
        )
      ];

    items.push({
      id: nextId++,
      kind,
      x: 0.12 + random() * 0.76,
      y: -0.06,
    });

    spawnTimer = 12 + random() * 8;
  }

  /* Recolección */

  items = items.filter(item => {
    const dx =
      (item.x - ship.x) /
      (0.085 * collectionMultiplier);

    const dy =
      (item.y - ship.y) /
      (0.045 * collectionMultiplier);

    if (dx * dx + dy * dy >= 1) {
      return true;
    }

    collected++;
    lastCollected = item.kind;
    notificationTimer = 2;

    switch (item.kind) {
      case 'shield':
        effects.shield =
          POWERUP_DEFINITIONS.shield.duration;
        break;

      case 'repair':
        repairFraction += 0.3;
        break;

      case 'magnet':
        effects.magnet =
          POWERUP_DEFINITIONS.magnet.duration;
        break;

      case 'overdrive':
        effects.overdrive =
          POWERUP_DEFINITIONS.overdrive.duration;
        break;

      case 'quantum':
        quantumCharge += 50;
        break;
    }

    return false;
  });

  return {
    powerups: {
      items,
      effects,
      spawnTimer,
      nextId,
      seed,
      collected,
      lastCollected,
      notificationTimer,
    },

    repairFraction,
    quantumCharge,
  };
}

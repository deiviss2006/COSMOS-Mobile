import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  MISSIONS,
  isMissionId,
  getMissionStatus,
  type MissionId,
} from "./missions";

import {
  createUpgradeLevels,
  normalizeUpgrades,
  getUpgradePrice,
  UPGRADES,
  type UpgradeId,
  type UpgradeLevels,
} from "./upgrades";

const STORAGE_KEY = "cosmos.odyssey.progression.v1";

export type ShipId = "cosmos" | "phantom" | "solaris" | "nova";

export type ShipSkin = {
  id: ShipId;
  name: string;
  description: string;
  price: number;
  primary: string;
  secondary: string;
  glow: string;
};

export const SHIP_SKINS: ShipSkin[] = [
  {
    id: "cosmos",
    name: "COSMOS–01",
    description: "Nave de reconocimiento original.",
    price: 0,
    primary: "#C3D5E8",
    secondary: "#647C9A",
    glow: "#81DFFF",
  },
  {
    id: "phantom",
    name: "PHANTOM",
    description: "Diseño oscuro de tecnología experimental.",
    price: 250,
    primary: "#47405D",
    secondary: "#262033",
    glow: "#AE85FF",
  },
  {
    id: "solaris",
    name: "SOLARIS",
    description: "Inspirada en la energía de las estrellas.",
    price: 750,
    primary: "#C78B37",
    secondary: "#75451D",
    glow: "#FFB45E",
  },
  {
    id: "nova",
    name: "NOVA–X",
    description: "Edición avanzada de la flota espacial.",
    price: 1500,
    primary: "#A8B4C9",
    secondary: "#374151",
    glow: "#FF667A",
  },
];

export type PlayerProgress = {
  version: 1;

  coins: number;
  lifetimeCoins: number;

  totalKills: number;
  totalGames: number;

  bestScore: number;
  bestWave: number;
  bestSurvival: number;

  ownedShips: ShipId[];
  equippedShip: ShipId;

  settledRuns: string[];

  upgrades: UpgradeLevels;

  claimedMissions: MissionId[];
};

export type BattleReward = {
  runId: string;
  coins: number;
  kills: number;
  score: number;
  wave: number;
  elapsed: number;
};

export function createProgress(): PlayerProgress {
  return {
    version: 1,

    coins: 0,
    lifetimeCoins: 0,

    totalKills: 0,
    totalGames: 0,

    bestScore: 0,
    bestWave: 0,
    bestSurvival: 0,

    ownedShips: ["cosmos"],
    equippedShip: "cosmos",

    settledRuns: [],

    upgrades: createUpgradeLevels(),

    claimedMissions: [],
  };
}
function safeNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
}

function isShipId(value: unknown): value is ShipId {
  return SHIP_SKINS.some((ship) => ship.id === value);
}

export function getShipSkin(id: ShipId): ShipSkin {
  return SHIP_SKINS.find((ship) => ship.id === id) ?? SHIP_SKINS[0];
}

export async function loadProgress(): Promise<PlayerProgress> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return createProgress();
  }

  try {
    const saved = JSON.parse(raw);

    if (!saved || saved.version !== 1) {
      return createProgress();
    }

    const ownedShips: ShipId[] = ["cosmos"];

    if (Array.isArray(saved.ownedShips)) {
      for (const id of saved.ownedShips) {
        if (isShipId(id) && !ownedShips.includes(id)) {
          ownedShips.push(id);
        }
      }
    }

    const equippedShip =
      isShipId(saved.equippedShip) && ownedShips.includes(saved.equippedShip)
        ? saved.equippedShip
        : "cosmos";

    const settledRuns: string[] = Array.isArray(saved.settledRuns)
      ? saved.settledRuns
          .filter((id: unknown): id is string => typeof id === "string")
          .slice(-100)
      : [];

    return {
      version: 1,

      coins: safeNumber(saved.coins),
      lifetimeCoins: safeNumber(saved.lifetimeCoins),

      totalKills: safeNumber(saved.totalKills),
      totalGames: safeNumber(saved.totalGames),

      bestScore: safeNumber(saved.bestScore),
      bestWave: safeNumber(saved.bestWave),
      bestSurvival: safeNumber(saved.bestSurvival),

      ownedShips,
      equippedShip,
      settledRuns,

      upgrades: normalizeUpgrades(saved.upgrades),

      claimedMissions: Array.isArray(saved.claimedMissions)
        ? Array.from(
            new Set<MissionId>(saved.claimedMissions.filter(isMissionId)),
          )
        : [],
    };
  } catch {
    return createProgress();
  }
}

// Serializa las operaciones para evitar que dos
// escrituras simultáneas sobrescriban el progreso.

let pending: Promise<unknown> = Promise.resolve();

function updateProgress(
  update: (current: PlayerProgress) => PlayerProgress,
): Promise<PlayerProgress> {
  const operation = pending.then(async () => {
    const current = await loadProgress();
    const next = update(current);

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));

    return next;
  });

  pending = operation.catch(() => undefined);

  return operation;
}

export function settleBattle(reward: BattleReward): Promise<PlayerProgress> {
  return updateProgress((current) => {
    if (current.settledRuns.includes(reward.runId)) {
      return current;
    }

    const coins = safeNumber(reward.coins);

    return {
      ...current,

      coins: current.coins + coins,

      lifetimeCoins: current.lifetimeCoins + coins,

      totalKills: current.totalKills + safeNumber(reward.kills),

      totalGames: current.totalGames + 1,

      bestScore: Math.max(current.bestScore, safeNumber(reward.score)),

      bestWave: Math.max(current.bestWave, safeNumber(reward.wave)),

      bestSurvival: Math.max(current.bestSurvival, safeNumber(reward.elapsed)),

      settledRuns: [...current.settledRuns, reward.runId].slice(-100),
    };
  });
}

export function purchaseShip(id: ShipId): Promise<PlayerProgress> {
  return updateProgress((current) => {
    const ship = getShipSkin(id);

    if (current.ownedShips.includes(ship.id)) {
      return current;
    }

    if (current.coins < ship.price) {
      throw new Error("No tienes suficientes monedas.");
    }

    return {
      ...current,

      coins: current.coins - ship.price,

      ownedShips: [...current.ownedShips, ship.id],

      equippedShip: ship.id,
    };
  });
}

export function equipShip(id: ShipId): Promise<PlayerProgress> {
  return updateProgress((current) => {
    if (!current.ownedShips.includes(id)) {
      throw new Error("Esta nave todavía está bloqueada.");
    }

    return {
      ...current,
      equippedShip: id,
    };
  });
}

export function purchaseUpgrade(id: UpgradeId): Promise<PlayerProgress> {
  return updateProgress((current) => {
    const definition = UPGRADES.find((upgrade) => upgrade.id === id);

    if (!definition) {
      throw new Error("Mejora no disponible.");
    }

    const level = current.upgrades[id];

    const price = getUpgradePrice(level);

    if (price === null) {
      throw new Error("Esta mejora alcanzó su nivel máximo.");
    }

    if (current.coins < price) {
      throw new Error("No tienes suficientes monedas.");
    }

    return {
      ...current,

      coins: current.coins - price,

      upgrades: {
        ...current.upgrades,
        [id]: level + 1,
      },
    };
  });
}

export function claimMission(
  id: MissionId,
): Promise<PlayerProgress> {
  return updateProgress(current => {
    const mission = MISSIONS.find(
      item => item.id === id,
    );

    if (!mission) {
      throw new Error("Misión no disponible.");
    }

    const status = getMissionStatus(
      mission,
      current,
    );

    if (status.claimed) {
      throw new Error(
        "Esta recompensa ya fue reclamada.",
      );
    }

    if (!status.completed) {
      throw new Error(
        "Todavía no has completado esta misión.",
      );
    }

    return {
      ...current,

      coins: current.coins + mission.reward,

      lifetimeCoins:
        current.lifetimeCoins + mission.reward,

      claimedMissions: [
        ...current.claimedMissions,
        mission.id,
      ],
    };
  });
}

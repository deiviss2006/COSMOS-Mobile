export type UpgradeId =
  | "damage"
  | "fireRate"
  | "shield"
  | "armor"
  | "magnet";

export type UpgradeLevels = Record<UpgradeId, number>;

export type UpgradeDefinition = {
  id: UpgradeId;
  name: string;
  description: string;
  symbol: string;
  tone: string;
  benefit: string;
};

export const MAX_UPGRADE_LEVEL = 5;

export const UPGRADE_PRICES = [
  100, 250, 500, 1000, 2000,
];

export const UPGRADES: UpgradeDefinition[] = [
  {
    id: "damage",
    name: "Potencia de fuego",
    description: "Amplifica el daño de los proyectiles.",
    symbol: "ϟ",
    tone: "#FF667A",
    benefit: "+15% de daño por nivel",
  },
  {
    id: "fireRate",
    name: "Cadencia de disparo",
    description: "Aumenta la frecuencia de disparo.",
    symbol: "⌖",
    tone: "#81DFFF",
    benefit: "+10% de cadencia por nivel",
  },
  {
    id: "shield",
    name: "Escudo energético",
    description: "Amplía la reserva de energía defensiva.",
    symbol: "⬡",
    tone: "#AE85FF",
    benefit: "+10 de escudo por nivel",
  },
  {
    id: "armor",
    name: "Blindaje estructural",
    description: "Refuerza la integridad del fuselaje.",
    symbol: "◇",
    tone: "#75DFB5",
    benefit: "+10 de integridad por nivel",
  },
  {
    id: "magnet",
    name: "Recolección magnética",
    description: "Amplía el alcance de recolección.",
    symbol: "◎",
    tone: "#F2C879",
    benefit: "+15% de alcance por nivel",
  },
];

export function createUpgradeLevels(): UpgradeLevels {
  return {
    damage: 0,
    fireRate: 0,
    shield: 0,
    armor: 0,
    magnet: 0,
  };
}

export function normalizeUpgrades(
  value: unknown,
): UpgradeLevels {
  const levels = createUpgradeLevels();

  if (!value || typeof value !== "object") {
    return levels;
  }

  const saved = value as Record<string, unknown>;

  for (const upgrade of UPGRADES) {
    const level = saved[upgrade.id];

    if (
      typeof level === "number" &&
      Number.isFinite(level)
    ) {
      levels[upgrade.id] = Math.max(
        0,
        Math.min(
          MAX_UPGRADE_LEVEL,
          Math.floor(level),
        ),
      );
    }
  }

  return levels;
}

export function getUpgradePrice(
  level: number,
): number | null {
  return UPGRADE_PRICES[level] ?? null;
}

export function getUpgradeStats(
  levels: UpgradeLevels,
) {
  return {
    damageMultiplier: 1 + levels.damage * 0.15,
    fireRateMultiplier: 1 + levels.fireRate * 0.1,
    maxShield: 100 + levels.shield * 10,
    maxIntegrity: 100 + levels.armor * 10,
    collectionMultiplier: 1 + levels.magnet * 0.15,
  };
}
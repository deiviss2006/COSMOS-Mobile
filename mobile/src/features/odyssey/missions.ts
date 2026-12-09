import type { PlayerProgress } from "./progression";

import {
  MAX_UPGRADE_LEVEL,
  UPGRADES,
} from "./upgrades";

export type MissionId =
  | "first-contact"
  | "elite-pilot"
  | "survivor"
  | "hostile-frontier"
  | "space-legend"
  | "veteran"
  | "collector"
  | "ultimate-arsenal";

export type MissionDefinition = {
  id: MissionId;
  name: string;
  description: string;
  symbol: string;
  tone: string;
  target: number;
  reward: number;
  getProgress: (progress: PlayerProgress) => number;
};

export const MISSIONS: MissionDefinition[] = [
  {
    id: "first-contact",
    name: "Primer contacto",
    description: "Elimina 25 enemigos.",
    symbol: "⌖",
    tone: "#81DFFF",
    target: 25,
    reward: 100,
    getProgress: progress => progress.totalKills,
  },
  {
    id: "elite-pilot",
    name: "Piloto de élite",
    description: "Elimina 100 enemigos.",
    symbol: "✦",
    tone: "#FF667A",
    target: 100,
    reward: 250,
    getProgress: progress => progress.totalKills,
  },
  {
    id: "survivor",
    name: "Superviviente",
    description: "Sobrevive 180 segundos en una partida.",
    symbol: "◷",
    tone: "#75DFB5",
    target: 180,
    reward: 150,
    getProgress: progress => progress.bestSurvival,
  },
  {
    id: "hostile-frontier",
    name: "Frontera hostil",
    description: "Alcanza la oleada 10.",
    symbol: "△",
    tone: "#AE85FF",
    target: 10,
    reward: 300,
    getProgress: progress => progress.bestWave,
  },
  {
    id: "space-legend",
    name: "Leyenda espacial",
    description: "Consigue 20.000 puntos en una partida.",
    symbol: "★",
    tone: "#F2C879",
    target: 20000,
    reward: 500,
    getProgress: progress => progress.bestScore,
  },
  {
    id: "veteran",
    name: "Veterano",
    description: "Completa 20 partidas.",
    symbol: "◎",
    tone: "#537DFF",
    target: 20,
    reward: 200,
    getProgress: progress => progress.totalGames,
  },
  {
    id: "collector",
    name: "Coleccionista",
    description: "Desbloquea las cuatro naves.",
    symbol: "◇",
    tone: "#FFB45E",
    target: 4,
    reward: 500,
    getProgress: progress => progress.ownedShips.length,
  },
  {
    id: "ultimate-arsenal",
    name: "Arsenal definitivo",
    description: "Maximiza todas las mejoras permanentes.",
    symbol: "ϟ",
    tone: "#AE85FF",
    target: UPGRADES.length * MAX_UPGRADE_LEVEL,
    reward: 1000,
    getProgress: progress =>
      UPGRADES.reduce(
        (total, upgrade) =>
          total + progress.upgrades[upgrade.id],
        0,
      ),
  },
];

export function isMissionId(
  value: unknown,
): value is MissionId {
  return MISSIONS.some(
    mission => mission.id === value,
  );
}

export function getMissionStatus(
  mission: MissionDefinition,
  progress: PlayerProgress,
) {
  const current = Math.max(
    0,
    Math.min(
      mission.target,
      mission.getProgress(progress),
    ),
  );

  const completed = current >= mission.target;

  const claimed = progress.claimedMissions.includes(
    mission.id,
  );

  return {
    current,
    completed,
    claimed,
    claimable: completed && !claimed,
    percentage: (current / mission.target) * 100,
  };
}
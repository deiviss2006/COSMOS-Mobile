import {
  useCallback,
  useRef,
  useState,
} from "react";

import { useFocusEffect } from "expo-router";

import {
  createProgress,
  loadProgress,
  purchaseShip,
  equipShip,
  purchaseUpgrade,
  claimMission,
  type ShipId,
  type PlayerProgress,
} from "./progression";

import type { UpgradeId } from "./upgrades";
import type { MissionId } from "./missions";

export function usePlayerProgress() {
  const [progress, setProgress] =
    useState<PlayerProgress>(createProgress);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const operationRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);
      setError(null);

      loadProgress()
        .then(next => {
          if (active) {
            setProgress(next);
          }
        })
        .catch(() => {
          if (active) {
            setError(
              "No se pudo cargar el progreso.",
            );
          }
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });

      return () => {
        active = false;
      };
    }, []),
  );

  const execute = useCallback(
    async (
      operation: () => Promise<PlayerProgress>,
      fallbackMessage: string,
    ) => {
      if (operationRef.current) {
        return false;
      }

      operationRef.current = true;

      setBusy(true);
      setError(null);

      try {
        const next = await operation();

        setProgress(next);

        return true;
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : fallbackMessage,
        );

        return false;
      } finally {
        operationRef.current = false;

        setBusy(false);
      }
    },
    [],
  );

  const buy = useCallback(
    (id: ShipId) =>
      execute(
        () => purchaseShip(id),
        "No se pudo comprar la nave.",
      ),
    [execute],
  );

  const equip = useCallback(
    (id: ShipId) =>
      execute(
        () => equipShip(id),
        "No se pudo equipar la nave.",
      ),
    [execute],
  );

  const improve = useCallback(
    (id: UpgradeId) =>
      execute(
        () => purchaseUpgrade(id),
        "No se pudo adquirir la mejora.",
      ),
    [execute],
  );

  const claim = useCallback(
    (id: MissionId) =>
      execute(
        () => claimMission(id),
        "No se pudo reclamar la recompensa.",
      ),
    [execute],
  );

  return {
    progress,
    loading,
    busy,
    error,
    buy,
    equip,
    improve,
    claim,
  };
}
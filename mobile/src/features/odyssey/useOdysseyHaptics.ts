import {
  useCallback,
  useEffect,
  useRef,
} from "react";

import * as Haptics from "expo-haptics";

import {
  useAppPreferences,
} from "../../ui/AppPreferences";

import type {
  AsteroidRunState,
} from "./simulation";

export function useOdysseyHaptics(
  game: AsteroidRunState,
  enabled = true,
) {
  const {
    preferences,
    isReady,
  } = useAppPreferences();

  const vibrationEnabled =
    enabled &&
    isReady &&
    preferences.vibration;

  const previous = useRef({
    status: game.status,
    samples: game.samples,
    integrity: game.integrity,
    energy: game.energy,
    coins: game.combat.collectedCoins,
  });

  const impact = useCallback(
    (style: Haptics.ImpactFeedbackStyle) => {
      if (!vibrationEnabled) return;

      void Haptics
        .impactAsync(style)
        .catch(() => {});
    },
    [vibrationEnabled],
  );

  const notification = useCallback(
    (
      type: Haptics.NotificationFeedbackType,
    ) => {
      if (!vibrationEnabled) return;

      void Haptics
        .notificationAsync(type)
        .catch(() => {});
    },
    [vibrationEnabled],
  );

  useEffect(() => {
    const last = previous.current;

    previous.current = {
      status: game.status,
      samples: game.samples,
      integrity: game.integrity,
      energy: game.energy,
      coins: game.combat.collectedCoins,
    };

    if (!vibrationEnabled) {
      return;
    }

    if (game.status !== last.status) {
      switch (game.status) {
        case "running":
          impact(
            Haptics.ImpactFeedbackStyle.Light,
          );
          return;

        case "won":
          notification(
            Haptics.NotificationFeedbackType.Success,
          );
          return;

        case "lost":
          notification(
            Haptics.NotificationFeedbackType.Error,
          );
          return;
      }
    }

    if (game.status !== "running") {
      return;
    }

    const damaged =
      game.integrity < last.integrity ||
      game.energy < last.energy;

    if (damaged) {
      impact(
        Haptics.ImpactFeedbackStyle.Heavy,
      );
      return;
    }

    const collected =
      game.samples > last.samples ||
      game.combat.collectedCoins > last.coins;

    if (collected) {
      impact(
        Haptics.ImpactFeedbackStyle.Light,
      );
    }
  }, [
    game.status,
    game.samples,
    game.integrity,
    game.energy,
    game.combat.collectedCoins,
    vibrationEnabled,
    impact,
    notification,
  ]);
}
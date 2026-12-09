import {
  useEffect,
  useRef,
} from "react";

import {
  useAudioPlayer,
  type AudioPlayer,
} from "expo-audio";

import {
  useAppPreferences,
} from "../../ui/AppPreferences";

import type {
  AsteroidRunState,
} from "./simulation";

const sounds = {
  engine: require(
    "../../../assets/audio/odyssey/engine.wav"
  ),

  launch: require(
    "../../../assets/audio/odyssey/launch.wav"
  ),

  collect: require(
    "../../../assets/audio/odyssey/collect.wav"
  ),

  impact: require(
    "../../../assets/audio/odyssey/impact.wav"
  ),

  complete: require(
    "../../../assets/audio/odyssey/complete.wav"
  ),
};

async function replay(
  player: AudioPlayer,
  canPlay: () => boolean,
) {
  try {
    await player.seekTo(0);

    if (canPlay()) {
      player.play();
    }
  } catch {
    // El audio no debe interrumpir el juego.
  }
}

function getSnapshot(
  game: AsteroidRunState,
) {
  return {
    status: game.status,
    samples: game.samples,
    integrity: game.integrity,
    energy: game.energy,

    coins: game.combat.collectedCoins,

    weaponLevel:
      game.combat.weaponLevel,

    shield:
      game.powerups.effects.shield,

    magnet:
      game.powerups.effects.magnet,

    overdrive:
      game.powerups.effects.overdrive,
  };
}

export function useOdysseyAudio(
  game: AsteroidRunState,
  enabled = true,
) {
  const {
    preferences,
    isReady,
  } = useAppPreferences();

  const effectsEnabled =
    enabled &&
    isReady &&
    preferences.sound;

  const ambientEnabled =
    enabled &&
    isReady &&
    preferences.ambient;

  const engine = useAudioPlayer(
    sounds.engine,
  );

  const launch = useAudioPlayer(
    sounds.launch,
  );

  const collect = useAudioPlayer(
    sounds.collect,
  );

  const impact = useAudioPlayer(
    sounds.impact,
  );

  const complete = useAudioPlayer(
    sounds.complete,
  );

  const previous = useRef(
    getSnapshot(game),
  );

  const effectsAllowed = useRef(false);

  useEffect(() => {
    effectsAllowed.current = effectsEnabled;

    return () => {
      effectsAllowed.current = false;
    };
  }, [effectsEnabled]);

  /* Configuración */

  useEffect(() => {
    engine.loop = true;

    engine.volume = 0.38;
    launch.volume = 0.55;
    collect.volume = 0.55;
    impact.volume = 0.7;
    complete.volume = 0.65;
  }, [
    engine,
    launch,
    collect,
    impact,
    complete,
  ]);

  /* Motor ambiental */

  useEffect(() => {
    if (
      ambientEnabled &&
      game.status === "running"
    ) {
      engine.play();
    } else {
      engine.pause();
    }

    return () => {
      engine.pause();
    };
  }, [
    ambientEnabled,
    game.status,
    engine,
  ]);

  /* Eventos de combate */

  useEffect(() => {
    const last = previous.current;
    const next = getSnapshot(game);

    previous.current = next;

    if (!effectsEnabled) {
      return;
    }

    const canPlay = () =>
      effectsAllowed.current;

    if (next.status !== last.status) {
      if (
        next.status === "running" &&
        last.status !== "paused"
      ) {
        void replay(launch, canPlay);
      }

      if (next.status === "won") {
        void replay(complete, canPlay);
      }

      if (next.status === "lost") {
        void replay(impact, canPlay);
      }
    }

    if (next.status !== "running") {
      return;
    }

    const damaged =
      next.integrity < last.integrity ||
      next.energy < last.energy;

    if (damaged) {
      void replay(impact, canPlay);
    }

    const collected =
      next.samples > last.samples ||
      next.coins > last.coins;

    const weaponUpgraded =
      next.weaponLevel > last.weaponLevel;

    const powerupActivated =
      next.shield > last.shield ||
      next.magnet > last.magnet ||
      next.overdrive > last.overdrive;

    if (
      weaponUpgraded ||
      powerupActivated
    ) {
      void replay(complete, canPlay);
    } else if (collected) {
      void replay(collect, canPlay);
    }
  }, [
    effectsEnabled,
    game,
    launch,
    collect,
    impact,
    complete,
  ]);

  /* Desactivar efectos */

  useEffect(() => {
    if (!effectsEnabled) {
      launch.pause();
      collect.pause();
      impact.pause();
      complete.pause();
    }

    return () => {
      launch.pause();
      collect.pause();
      impact.pause();
      complete.pause();
    };
  }, [
    effectsEnabled,
    launch,
    collect,
    impact,
    complete,
  ]);
}
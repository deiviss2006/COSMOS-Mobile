
import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type SetStateAction,
} from 'react';

import {
  useSharedValue,
} from 'react-native-reanimated';

import {
  createRun,
  tickRun,
  type AsteroidRunState,
  type RunInput,
} from './simulation';

const FIXED_STEP = 1 / 60;
const HUD_INTERVAL = 100;
const MAX_FRAME_TIME = 0.25;
const MAX_STEPS = 15;

export function useOdysseyEngine(
  active: boolean,
) {
  const [game, setSnapshot] =
    useState(createRun);

  const stateRef = useRef(game);

  const inputRef = useRef<RunInput>({});

  const scene = useSharedValue(game);

  const setGame = useCallback(
    (
      action: SetStateAction<AsteroidRunState>,
    ) => {
      const next =
        typeof action === 'function'
          ? action(stateRef.current)
          : action;

      stateRef.current = next;

      scene.value = next;

      setSnapshot(next);
    },
    [scene],
  );

  const running =
    game.status === 'running';

  useEffect(() => {
    if (!active || !running) {
      inputRef.current = {};
      return;
    }

    let frame = 0;
    let previous = 0;
    let accumulator = 0;
    let lastHudUpdate = 0;
    let cancelled = false;

    function advance(timestamp: number) {
      if (cancelled) return;

      const delta =
        previous === 0
          ? FIXED_STEP
          : Math.min(
              (timestamp - previous) / 1000,
              MAX_FRAME_TIME,
            );

      previous = timestamp;

      accumulator += Math.max(0, delta);

      let next = stateRef.current;
      let steps = 0;

      while (
        accumulator >= FIXED_STEP &&
        steps < MAX_STEPS &&
        next.status === 'running'
      ) {
        next = tickRun(
          next,
          inputRef.current,
          FIXED_STEP,
        );

        accumulator -= FIXED_STEP;
        steps++;
      }

      stateRef.current = next;

      // Actualización gráfica independiente.
      scene.value = next;

      // React solo actualiza el HUD
      // aproximadamente 10 veces por segundo.
      if (
        timestamp - lastHudUpdate >=
          HUD_INTERVAL ||
        next.status !== 'running'
      ) {
        lastHudUpdate = timestamp;

        setSnapshot(next);
      }

      if (next.status === 'running') {
        frame =
          requestAnimationFrame(advance);
      }
    }

    frame =
      requestAnimationFrame(advance);

    return () => {
      cancelled = true;

      cancelAnimationFrame(frame);
    };
  }, [active, running, scene]);

  return {
    game,
    setGame,
    scene,
    stateRef,
    inputRef,
  };
}

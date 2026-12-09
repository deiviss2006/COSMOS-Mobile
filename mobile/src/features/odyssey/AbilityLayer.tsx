
import { memo } from 'react';

import {
  Circle,
  Group,
  Rect,
  RoundedRect,
} from '@shopify/react-native-skia';

import {
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import {
  QUANTUM_CONFIG,
} from './abilities';

import type {
  AsteroidRunState,
} from './simulation';

type Props = {
  scene: SharedValue<AsteroidRunState>;
  width: number;
  height: number;
  reduceMotion: boolean;
};

export const AbilityLayer = memo(
  function AbilityLayer({
    scene,
    width,
    height,
    reduceMotion,
  }: Props) {
    const progress = useDerivedValue(() => {
      const remaining =
        scene.value.ability.remaining;

      return Math.max(
        0,
        Math.min(
          1,
          1 -
            remaining /
              QUANTUM_CONFIG.duration,
        ),
      );
    });

    const opacity = useDerivedValue(() => {
      const remaining =
        scene.value.ability.remaining;

      if (remaining <= 0) return 0;

      return Math.min(
        1,
        remaining / 0.45,
      );
    });

    const transform = useDerivedValue(() => [
      {
        translateX:
          scene.value.ship.x * width,
      },
      {
        translateY:
          scene.value.ship.y * height,
      },
    ]);

    const outerRadius = useDerivedValue(
      () =>
        20 +
        progress.value *
          Math.hypot(width, height),
    );

    const middleRadius = useDerivedValue(
      () => outerRadius.value * 0.72,
    );

    const innerRadius = useDerivedValue(
      () => outerRadius.value * 0.44,
    );

    const waveOpacity = useDerivedValue(
      () =>
        opacity.value *
        (1 - progress.value),
    );

    const coreRadius = useDerivedValue(
      () =>
        20 +
        Math.sin(
          progress.value * Math.PI,
        ) * 35,
    );

    const beamHeight = useDerivedValue(
      () =>
        scene.value.ship.y * height,
    );

    const beamY = useDerivedValue(
      () => -beamHeight.value,
    );

    const flashOpacity = useDerivedValue(
      () =>
        reduceMotion
          ? 0
          : Math.max(
              0,
              1 - progress.value * 8,
            ) *
            opacity.value *
            0.12,
    );

    return (
      <Group opacity={opacity}>
        {/* Iluminación ambiental */}

        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          color="#537DFF"
          opacity={flashOpacity}
        />

        <Group transform={transform}>
          {/* Haz energético */}

          <RoundedRect
            x={-32}
            y={beamY}
            width={64}
            height={beamHeight}
            r={16}
            color="#537DFF"
            opacity={0.12}
          />

          <RoundedRect
            x={-14}
            y={beamY}
            width={28}
            height={beamHeight}
            r={8}
            color="#81DFFF"
            opacity={0.25}
          />

          <RoundedRect
            x={-4}
            y={beamY}
            width={8}
            height={beamHeight}
            r={3}
            color="#EAFBFF"
            opacity={0.85}
          />

          {/* Ondas expansivas */}

          {!reduceMotion && (
            <Group opacity={waveOpacity}>
              <Circle
                cx={0}
                cy={0}
                r={outerRadius}
                color="#537DFF"
                style="stroke"
                strokeWidth={3}
              />

              <Circle
                cx={0}
                cy={0}
                r={middleRadius}
                color="#81DFFF"
                style="stroke"
                strokeWidth={2}
              />

              <Circle
                cx={0}
                cy={0}
                r={innerRadius}
                color="#EAFBFF"
                style="stroke"
                strokeWidth={1}
              />
            </Group>
          )}

          {/* Núcleo energético */}

          <Circle
            cx={0}
            cy={0}
            r={coreRadius}
            color="#537DFF"
            opacity={0.18}
          />

          <Circle
            cx={0}
            cy={0}
            r={24}
            color="#81DFFF"
            opacity={0.25}
          />

          <Circle
            cx={0}
            cy={0}
            r={12}
            color="#EAFBFF"
            opacity={0.8}
          />
        </Group>
      </Group>
    );
  },
);

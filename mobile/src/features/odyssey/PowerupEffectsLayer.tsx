import { memo } from 'react';

import {
  Circle,
  Group,
} from '@shopify/react-native-skia';

import {
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import type {
  AsteroidRunState,
} from './simulation';

type Props = {
  scene: SharedValue<AsteroidRunState>;
  width: number;
  height: number;
  reduceMotion: boolean;
};

export const PowerupEffectsLayer = memo(
  function PowerupEffectsLayer({
    scene,
    width,
    height,
    reduceMotion,
  }: Props) {
    const transform = useDerivedValue(() => [
      {
        translateX: scene.value.ship.x * width,
      },
      {
        translateY: scene.value.ship.y * height,
      },
    ]);

    /* Escudo energético */

    const shieldOpacity = useDerivedValue(() =>
      scene.value.powerups.effects.shield > 0
        ? 1
        : 0,
    );

    const shieldRadius = useDerivedValue(() =>
      reduceMotion
        ? 46
        : 46 + Math.sin(
            scene.value.elapsed * 4,
          ) * 2,
    );

    /* Campo magnético */

    const magnetOpacity = useDerivedValue(() =>
      scene.value.powerups.effects.magnet > 0
        ? 1
        : 0,
    );

    const magnetRadius = useDerivedValue(() =>
      reduceMotion
        ? 65
        : 58 +
          (scene.value.elapsed % 1.5) * 14,
    );

    /* Sobrecarga */

    const overdriveOpacity = useDerivedValue(() =>
      scene.value.powerups.effects.overdrive > 0
        ? 1
        : 0,
    );

    const overdriveRadius = useDerivedValue(() =>
      reduceMotion
        ? 36
        : 36 +
          Math.sin(
            scene.value.elapsed * 8,
          ) * 3,
    );

    return (
      <Group transform={transform}>
        {/* Energy Shield */}

        <Group opacity={shieldOpacity}>
          <Circle
            cx={0}
            cy={0}
            r={shieldRadius}
            color="#537DFF18"
          />

          <Circle
            cx={0}
            cy={0}
            r={shieldRadius}
            color="#537DFF44"
            style="stroke"
            strokeWidth={6}
          />

          <Circle
            cx={0}
            cy={0}
            r={shieldRadius}
            color="#81DFFF"
            style="stroke"
            strokeWidth={1.5}
          />

          <Circle
            cx={0}
            cy={0}
            r={51}
            color="#537DFF55"
            style="stroke"
            strokeWidth={1}
          />
        </Group>

        {/* Gravity Magnet */}

        <Group opacity={magnetOpacity}>
          <Circle
            cx={0}
            cy={0}
            r={magnetRadius}
            color="#F2C87966"
            style="stroke"
            strokeWidth={1.5}
          />

          <Circle
            cx={0}
            cy={0}
            r={56}
            color="#F2C87933"
            style="stroke"
            strokeWidth={1}
          />

          <Circle
            cx={0}
            cy={0}
            r={78}
            color="#F2C87922"
            style="stroke"
            strokeWidth={1}
          />
        </Group>

        {/* Overdrive */}

        <Group opacity={overdriveOpacity}>
          <Circle
            cx={0}
            cy={0}
            r={overdriveRadius}
            color="#AE85FF22"
          />

          <Circle
            cx={0}
            cy={0}
            r={overdriveRadius}
            color="#AE85FF88"
            style="stroke"
            strokeWidth={2}
          />

          <Circle
            cx={-10}
            cy={24}
            r={12}
            color="#AE85FF44"
          />

          <Circle
            cx={10}
            cy={24}
            r={12}
            color="#AE85FF44"
          />
        </Group>
      </Group>
    );
  },
);
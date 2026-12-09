
import { memo } from 'react';

import {
  Circle,
  Group,
  Path,
} from '@shopify/react-native-skia';

import {
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import {
  MAX_POWERUPS,
} from './powerups';

import type {
  AsteroidRunState,
} from './simulation';

type Props = {
  scene: SharedValue<AsteroidRunState>;
  width: number;
  height: number;
  reduceMotion: boolean;
};

type SpriteProps = Props & {
  index: number;
};

const HEXAGON =
  'M 0 -21 L 18 -10.5 L 18 10.5 ' +
  'L 0 21 L -18 10.5 L -18 -10.5 Z';

const SHIELD =
  'M 0 -12 L 10 -7 L 8 5 ' +
  'L 0 12 L -8 5 L -10 -7 Z';

const REPAIR =
  'M -4 -12 L 4 -12 L 4 -4 ' +
  'L 12 -4 L 12 4 L 4 4 ' +
  'L 4 12 L -4 12 L -4 4 ' +
  'L -12 4 L -12 -4 L -4 -4 Z';

const MAGNET =
  'M -11 -10 L -5 -10 L -5 2 ' +
  'Q 0 12 5 2 L 5 -10 L 11 -10 ' +
  'L 11 2 Q 0 23 -11 2 Z';

const OVERDRIVE =
  'M 3 -14 L -10 2 L -1 2 ' +
  'L -4 14 L 11 -4 L 2 -4 Z';

const QUANTUM =
  'M 0 -14 L 10 0 L 0 14 L -10 0 Z';

const PowerupSprite = memo(
  function PowerupSprite({
    scene,
    width,
    height,
    index,
    reduceMotion,
  }: SpriteProps) {
    const opacity = useDerivedValue(() =>
      scene.value.powerups.items[index]
        ? 1
        : 0,
    );

    const transform = useDerivedValue(() => {
      const item =
        scene.value.powerups.items[index];

      if (!item) {
        return [
          { translateX: -100 },
          { translateY: -100 },
          { scale: 0 },
        ];
      }

      const pulse = reduceMotion
        ? 1
        : 1 +
          Math.sin(
            scene.value.elapsed * 4 +
              item.id,
          ) * 0.08;

      return [
        { translateX: item.x * width },
        { translateY: item.y * height },
        { scale: (width / 390) * pulse },
      ];
    });

    const tone = useDerivedValue(() => {
      const item =
        scene.value.powerups.items[index];

      switch (item?.kind) {
        case 'shield':
          return '#537DFF';

        case 'repair':
          return '#75DFB5';

        case 'magnet':
          return '#F2C879';

        case 'overdrive':
          return '#AE85FF';

        default:
          return '#81DFFF';
      }
    });

    const symbol = useDerivedValue(() => {
      const item =
        scene.value.powerups.items[index];

      switch (item?.kind) {
        case 'shield':
          return SHIELD;

        case 'repair':
          return REPAIR;

        case 'magnet':
          return MAGNET;

        case 'overdrive':
          return OVERDRIVE;

        default:
          return QUANTUM;
      }
    });

    const rotation = useDerivedValue(() => [
      {
        rotate: reduceMotion
          ? 0
          : scene.value.elapsed * 0.8,
      },
    ]);

    return (
      <Group
        opacity={opacity}
        transform={transform}
      >
        {/* Resplandor */}

        <Circle
          cx={0}
          cy={0}
          r={32}
          color={tone}
          opacity={0.06}
        />

        <Circle
          cx={0}
          cy={0}
          r={25}
          color={tone}
          opacity={0.12}
        />

        {/* Cápsula energética */}

        <Path
          path={HEXAGON}
          color="#0A101C"
        />

        <Path
          path={HEXAGON}
          color={tone}
          opacity={0.15}
        />

        <Path
          path={HEXAGON}
          color={tone}
          style="stroke"
          strokeWidth={1.5}
        />

        {/* Anillo orbital */}

        <Group transform={rotation}>
          <Circle
            cx={0}
            cy={0}
            r={26}
            color={tone}
            style="stroke"
            strokeWidth={0.8}
            opacity={0.5}
          />

          <Circle
            cx={26}
            cy={0}
            r={2}
            color={tone}
          />

          <Circle
            cx={-26}
            cy={0}
            r={2}
            color={tone}
          />
        </Group>

        {/* Símbolo */}

        <Path
          path={symbol}
          color={tone}
          opacity={0.9}
        />
      </Group>
    );
  },
);

export const PowerupLayer = memo(
  function PowerupLayer(props: Props) {
    return (
      <Group>
        {Array.from(
          { length: MAX_POWERUPS },
          (_, index) => (
            <PowerupSprite
              key={index}
              index={index}
              {...props}
            />
          ),
        )}
      </Group>
    );
  },
);

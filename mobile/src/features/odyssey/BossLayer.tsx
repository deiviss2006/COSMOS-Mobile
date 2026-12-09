
import { memo } from 'react';

import {
  Circle,
  Group,
  Path,
  Rect,
  RoundedRect,
  LinearGradient,
  RadialGradient,
  vec,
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
};

const SENTINEL =
  'M 0 -42 L 25 -28 L 72 -34 ' +
  'L 88 5 L 62 34 L 30 18 ' +
  'L 0 48 L -30 18 L -62 34 ' +
  'L -88 5 L -72 -34 L -25 -28 Z';

const PHANTOM =
  'M 0 -50 L 20 -30 L 85 -48 ' +
  'L 70 5 L 38 42 L 18 20 ' +
  'L 0 52 L -18 20 L -38 42 ' +
  'L -70 5 L -85 -48 L -20 -30 Z';

const TITAN =
  'M -28 -45 L 28 -45 L 44 -24 ' +
  'L 85 -24 L 90 30 L 48 40 ' +
  'L 25 28 L 0 52 L -25 28 ' +
  'L -48 40 L -90 30 L -85 -24 ' +
  'L -44 -24 Z';

const OBLIVION =
  'M 0 -58 L 28 -32 L 55 -48 ' +
  'L 90 -25 L 78 20 L 95 44 ' +
  'L 44 35 L 24 18 L 0 58 ' +
  'L -24 18 L -44 35 L -95 44 ' +
  'L -78 20 L -90 -25 L -55 -48 ' +
  'L -28 -32 Z';

const CENTRAL_ARMOR =
  'M 0 -38 L 24 -12 L 18 24 ' +
  'L 0 42 L -18 24 L -24 -12 Z';

const SIDE_ARMOR =
  'M 32 -18 L 65 -24 L 72 5 ' +
  'L 53 22 L 30 10 Z ' +
  'M -32 -18 L -65 -24 L -72 5 ' +
  'L -53 22 L -30 10 Z';

const CORE =
  'M 0 -16 L 12 0 L 0 16 L -12 0 Z';

export const BossLayer = memo(
  function BossLayer({
    scene,
    width,
    height,
  }: Props) {
    const transform = useDerivedValue(() => {
      const boss = scene.value.combat.boss;

      if (!boss) {
        return [
          { translateX: -200 },
          { translateY: -200 },
          { scale: 0 },
        ];
      }

      return [
        { translateX: boss.x * width },
        { translateY: boss.y * height },
        { scale: width / 390 },
      ];
    });

    const opacity = useDerivedValue(() =>
      scene.value.combat.boss ? 1 : 0,
    );

    const hull = useDerivedValue(() => {
      const kind =
        scene.value.combat.boss?.kind;

      switch (kind) {
        case 'phantom':
          return PHANTOM;

        case 'titan':
          return TITAN;

        case 'oblivion':
          return OBLIVION;

        default:
          return SENTINEL;
      }
    });

    const tint = useDerivedValue(() => {
      const kind =
        scene.value.combat.boss?.kind;

      switch (kind) {
        case 'phantom':
          return '#AE85FF';

        case 'titan':
          return '#FFB45E';

        case 'oblivion':
          return '#FF4081';

        default:
          return '#FF667A';
      }
    });

    const coreRadius =
      useDerivedValue(() => {
        const boss =
          scene.value.combat.boss;

        if (!boss) return 0;

        return (
          24 +
          Math.sin(
            boss.age * (3 + boss.phase),
          ) * 5
        );
      });

    const phaseOpacity =
      useDerivedValue(() => {
        const phase =
          scene.value.combat.boss?.phase ??
          1;

        return phase === 3
          ? 0.32
          : phase === 2
            ? 0.2
            : 0.1;
      });

    const healthWidth =
      useDerivedValue(() => {
        const boss =
          scene.value.combat.boss;

        if (!boss) return 0;

        return (
          140 *
          Math.max(
            0,
            Math.min(
              1,
              boss.hp / boss.maxHp,
            ),
          )
        );
      });

    return (
      <Group
        transform={transform}
        opacity={opacity}
      >
        {/* Campo energético */}

        <Circle
          cx={0}
          cy={0}
          r={100}
          color={tint}
          opacity={phaseOpacity}
        />

        <Circle
          cx={0}
          cy={0}
          r={97}
          color={tint}
          opacity={0.15}
          style="stroke"
          strokeWidth={1}
        />

        {/* Estructura metálica */}

        <Path path={hull}>
          <LinearGradient
            start={vec(-85, -45)}
            end={vec(70, 50)}
            colors={[
              '#A7B2C4',
              '#3B4559',
              '#151C2A',
              '#667287',
            ]}
          />
        </Path>

        <Path
          path={hull}
          color={tint}
          style="stroke"
          strokeWidth={1.5}
        />

        {/* Blindaje lateral */}

        <Path
          path={SIDE_ARMOR}
          color="#121B2A"
        />

        <Path
          path={SIDE_ARMOR}
          color={tint}
          style="stroke"
          strokeWidth={1}
        />

        {/* Blindaje central */}

        <Path path={CENTRAL_ARMOR}>
          <LinearGradient
            start={vec(-25, -40)}
            end={vec(25, 40)}
            colors={[
              '#59677C',
              '#111827',
              '#303C50',
            ]}
          />
        </Path>

        <Path
          path={CENTRAL_ARMOR}
          color="#8998AE"
          style="stroke"
          strokeWidth={1}
        />

        {/* Cañones laterales */}

        {[-1, 1].map(side => (
          <Group key={side}>
            <RoundedRect
              x={side * 52 - 6}
              y={-16}
              width={12}
              height={44}
              r={3}
              color="#101725"
            />

            <RoundedRect
              x={side * 52 - 6}
              y={-16}
              width={12}
              height={44}
              r={3}
              color="#718198"
              style="stroke"
              strokeWidth={1}
            />

            <RoundedRect
              x={side * 52 - 2}
              y={-8}
              width={4}
              height={30}
              r={2}
              color={tint}
            />

            <Circle
              cx={side * 52}
              cy={30}
              r={7}
              color={tint}
              opacity={0.35}
            />

            <Circle
              cx={side * 52}
              cy={30}
              r={3}
              color="#FFFFFF"
            />

            {/* Circuitos luminosos */}

            {Array.from(
              { length: 4 },
              (_, index) => (
                <Rect
                  key={index}
                  x={
                    side * (32 + index * 8) -
                    2
                  }
                  y={-24 + index * 3}
                  width={4}
                  height={2}
                  color={tint}
                />
              ),
            )}
          </Group>
        ))}

        {/* Núcleo de energía */}

        <Circle
          cx={0}
          cy={0}
          r={coreRadius}
          color={tint}
          opacity={0.28}
        />

        <Circle cx={0} cy={0} r={19}>
          <RadialGradient
            c={vec(0, 0)}
            r={19}
            colors={[
              '#FFFFFF',
              '#A4B6D0',
              '#151B2A',
            ]}
          />
        </Circle>

        <Circle
          cx={0}
          cy={0}
          r={21}
          color={tint}
          style="stroke"
          strokeWidth={2}
        />

        <Path
          path={CORE}
          color={tint}
        />

        <Circle
          cx={0}
          cy={0}
          r={5}
          color="#FFFFFF"
        />

        {/* Indicador de integridad */}

        <RoundedRect
          x={-70}
          y={65}
          width={140}
          height={5}
          r={2}
          color="#293347"
        />

        <Rect
          x={-70}
          y={65}
          width={healthWidth}
          height={5}
          color={tint}
        />
      </Group>
    );
  },
);

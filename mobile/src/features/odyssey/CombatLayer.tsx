
import { memo } from 'react';

import {
  Circle,
  Group,
  Path,
  RoundedRect,
  Rect,
} from '@shopify/react-native-skia';

import {
  useDerivedValue,
  type SharedValue,
} from 'react-native-reanimated';

import {
  MAX_ENEMIES,
  MAX_PROJECTILES,
  MAX_COINS,
  MAX_EXPLOSIONS,
  MAX_UPGRADES,
} from './combat';

import type {
  AsteroidRunState,
} from './simulation';

type Props = {
  scene: SharedValue<AsteroidRunState>;
  width: number;
  height: number;
};

type SpriteProps = Props & {
  index: number;
};

const ENEMY_PATH =
  'M -26 -18 L -10 -9 L 0 -21 ' +
  'L 10 -9 L 26 -18 L 20 9 ' +
  'L 8 19 L 0 10 L -8 19 ' +
  'L -20 9 Z';

const ENEMY_WINGS =
  'M -22 -10 L -10 -3 L -15 11 Z ' +
  'M 22 -10 L 10 -3 L 15 11 Z';

const UPGRADE_PATH =
  'M 0 -13 L 11 0 L 0 13 L -11 0 Z';

const BOLT_PATH =
  'M 2 -9 L -5 1 L 1 1 ' +
  'L -2 9 L 7 -3 L 1 -3 Z';

function EnemySprite({
  scene,
  width,
  height,
  index,
}: SpriteProps) {
  const transform = useDerivedValue(() => {
    const enemy =
      scene.value.combat.enemies[index];

    if (!enemy) {
      return [
        { translateX: -100 },
        { translateY: -100 },
        { scale: 0 },
      ];
    }

    const scale =
      (width / 390) *
      (enemy.kind === 'destroyer'
        ? 1.35
        : enemy.kind === 'interceptor'
          ? 1.05
          : 0.85);

    return [
      { translateX: enemy.x * width },
      { translateY: enemy.y * height },
      { scale },
    ];
  });

  const tint = useDerivedValue(() => {
    const enemy =
      scene.value.combat.enemies[index];

    return enemy?.kind === 'destroyer'
      ? '#FFB45E'
      : enemy?.kind === 'interceptor'
        ? '#AE85FF'
        : '#FF667A';
  });

  const healthWidth =
    useDerivedValue(() => {
      const enemy =
        scene.value.combat.enemies[index];

      if (!enemy) return 0;

      return (
        44 *
        Math.max(0, enemy.hp / enemy.maxHp)
      );
    });

  return (
    <Group transform={transform}>
      <Circle
        cx={0}
        cy={0}
        r={27}
        color={tint}
        opacity={0.08}
      />

      <Path
        path={ENEMY_PATH}
        color="#263043"
      />

      <Path
        path={ENEMY_PATH}
        color={tint}
        style="stroke"
        strokeWidth={1.4}
      />

      <Path
        path={ENEMY_WINGS}
        color={tint}
        opacity={0.65}
      />

      <RoundedRect
        x={-6}
        y={-10}
        width={12}
        height={19}
        r={5}
        color={tint}
      />

      <RoundedRect
        x={-2}
        y={-7}
        width={4}
        height={10}
        r={2}
        color="#FFFFFF"
        opacity={0.8}
      />

      <RoundedRect
        x={-21}
        y={-25}
        width={5}
        height={10}
        r={2}
        color={tint}
      />

      <RoundedRect
        x={16}
        y={-25}
        width={5}
        height={10}
        r={2}
        color={tint}
      />

      <Rect
        x={-22}
        y={28}
        width={44}
        height={3}
        color="#253146"
      />

      <Rect
        x={-22}
        y={28}
        width={healthWidth}
        height={3}
        color={tint}
      />
    </Group>
  );
}

function ProjectileSprite({
  scene,
  width,
  height,
  index,
}: SpriteProps) {
  const transform = useDerivedValue(() => {
    const shot =
      scene.value.combat.projectiles[index];

    if (!shot) {
      return [
        { translateX: -100 },
        { translateY: -100 },
        { scale: 0 },
      ];
    }

    return [
      { translateX: shot.x * width },
      { translateY: shot.y * height },
      {
        rotate: Math.atan2(
          -shot.vx * width,
          shot.vy * height,
        ),
      },
      { scale: width / 390 },
    ];
  });

  const tint = useDerivedValue(() => {
    const shot =
      scene.value.combat.projectiles[index];

    if (shot?.hostile) {
      return '#FF526E';
    }

    const level =
      scene.value.combat.weaponLevel;

    return level >= 5
      ? '#FFDB80'
      : level >= 3
        ? '#B69CFF'
        : '#81DFFF';
  });

  return (
    <Group transform={transform}>
      <RoundedRect
        x={-5}
        y={-16}
        width={10}
        height={32}
        r={5}
        color={tint}
        opacity={0.22}
      />

      <RoundedRect
        x={-2.5}
        y={-14}
        width={5}
        height={28}
        r={2.5}
        color={tint}
      />

      <RoundedRect
        x={-1}
        y={-12}
        width={2}
        height={24}
        r={1}
        color="#FFFFFF"
        opacity={0.9}
      />
    </Group>
  );
}

function CoinSprite({
  scene,
  width,
  height,
  index,
}: SpriteProps) {
  const transform = useDerivedValue(() => {
    const coin =
      scene.value.combat.coins[index];

    if (!coin) {
      return [
        { translateX: -100 },
        { translateY: -100 },
        { scale: 0 },
      ];
    }

    return [
      { translateX: coin.x * width },
      { translateY: coin.y * height },
      { scale: width / 390 },
    ];
  });

  return (
    <Group transform={transform}>
      <Circle
        cx={0}
        cy={0}
        r={15}
        color="#F2C879"
        opacity={0.12}
      />

      <Circle
        cx={0}
        cy={0}
        r={10}
        color="#B98B35"
      />

      <Circle
        cx={0}
        cy={0}
        r={9}
        color="#FFE09A"
        style="stroke"
        strokeWidth={2}
      />

      <Circle
        cx={0}
        cy={0}
        r={5}
        color="#EBC568"
      />

      <Rect
        x={-1}
        y={-4}
        width={2}
        height={8}
        color="#8D6424"
      />
    </Group>
  );
}

function UpgradeSprite({
  scene,
  width,
  height,
  index,
}: SpriteProps) {
  const transform = useDerivedValue(() => {
    const upgrade =
      scene.value.combat.upgrades[index];

    if (!upgrade) {
      return [
        { translateX: -100 },
        { translateY: -100 },
        { scale: 0 },
      ];
    }

    return [
      { translateX: upgrade.x * width },
      { translateY: upgrade.y * height },
      { scale: width / 390 },
    ];
  });

  return (
    <Group transform={transform}>
      <Circle
        cx={0}
        cy={0}
        r={19}
        color="#AE85FF"
        opacity={0.15}
      />

      <Path
        path={UPGRADE_PATH}
        color="#5637A0"
      />

      <Path
        path={UPGRADE_PATH}
        color="#C7A6FF"
        style="stroke"
        strokeWidth={2}
      />

      <Path
        path={BOLT_PATH}
        color="#F1E7FF"
      />
    </Group>
  );
}

function ExplosionSprite({
  scene,
  width,
  height,
  index,
}: SpriteProps) {
  const transform = useDerivedValue(() => {
    const explosion =
      scene.value.combat.explosions[index];

    if (!explosion) {
      return [
        { translateX: -100 },
        { translateY: -100 },
        { scale: 0 },
      ];
    }

    return [
      {
        translateX:
          explosion.x * width,
      },
      {
        translateY:
          explosion.y * height,
      },
      {
        scale:
          (width / 390) *
          (1 + (0.5 - explosion.life) * 3),
      },
    ];
  });

  const opacity = useDerivedValue(() => {
    const explosion =
      scene.value.combat.explosions[index];

    return explosion
      ? explosion.life / 0.5
      : 0;
  });

  return (
    <Group
      transform={transform}
      opacity={opacity}
    >
      <Circle
        cx={0}
        cy={0}
        r={22}
        color="#FFB45E"
        opacity={0.25}
      />

      <Circle
        cx={0}
        cy={0}
        r={15}
        color="#FF8C42"
        style="stroke"
        strokeWidth={3}
      />

      <Circle
        cx={0}
        cy={0}
        r={7}
        color="#FFF2C4"
      />

      {Array.from(
        { length: 8 },
        (_, i) => {
          const angle = i * Math.PI / 4;

          return (
            <Circle
              key={i}
              cx={Math.cos(angle) * 25}
              cy={Math.sin(angle) * 25}
              r={2.5}
              color="#FFD18A"
            />
          );
        },
      )}
    </Group>
  );
}

export const CombatLayer = memo(
  function CombatLayer(props: Props) {
    return (
      <Group>
        {Array.from(
          { length: MAX_ENEMIES },
          (_, index) => (
            <EnemySprite
              key={`enemy-${index}`}
              {...props}
              index={index}
            />
          ),
        )}

        {Array.from(
          { length: MAX_PROJECTILES },
          (_, index) => (
            <ProjectileSprite
              key={`shot-${index}`}
              {...props}
              index={index}
            />
          ),
        )}

        {Array.from(
          { length: MAX_COINS },
          (_, index) => (
            <CoinSprite
              key={`coin-${index}`}
              {...props}
              index={index}
            />
          ),
        )}

        {Array.from(
          { length: MAX_UPGRADES },
          (_, index) => (
            <UpgradeSprite
              key={`upgrade-${index}`}
              {...props}
              index={index}
            />
          ),
        )}

        {Array.from(
          { length: MAX_EXPLOSIONS },
          (_, index) => (
            <ExplosionSprite
              key={`explosion-${index}`}
              {...props}
              index={index}
            />
          ),
        )}
      </Group>
    );
  },
);

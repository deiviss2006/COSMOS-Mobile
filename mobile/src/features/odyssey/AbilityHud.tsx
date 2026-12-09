
import { memo } from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Canvas,
  Circle,
  Path,
} from '@shopify/react-native-skia';

import { font } from '../../design/theme';

import {
  canActivateAbility,
  type AbilityState,
} from './abilities';

type Props = {
  ability: AbilityState;
  onActivate: () => void;
};

const BOLT =
  'M 40 15 L 22 42 L 36 42 ' +
  'L 31 63 L 54 33 L 40 33 Z';

export const AbilityHud = memo(
  function AbilityHud({
    ability,
    onActivate,
  }: Props) {
    const ready =
      canActivateAbility(ability);

    const active =
      ability.remaining > 0;

    const percentage = Math.floor(
      ability.charge,
    );

    const tone =
      ready || active
        ? '#81DFFF'
        : '#647895';

    return (
      <View
        pointerEvents="box-none"
        style={local.container}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            ready
              ? 'Activar Quantum Blast'
              : `Quantum Blast, carga ${percentage} por ciento`
          }
          accessibilityState={{
            disabled: !ready,
          }}
          disabled={!ready}
          onPress={onActivate}
          style={({ pressed }) => [
            local.button,

            ready && local.ready,

            pressed && local.pressed,
          ]}
        >
          <Canvas style={local.canvas}>
            <Circle
              cx={38}
              cy={38}
              r={33}
              color="#101A2C"
            />

            <Circle
              cx={38}
              cy={38}
              r={33}
              color={tone}
              style="stroke"
              strokeWidth={1.5}
            />

            <Circle
              cx={38}
              cy={38}
              r={28}
              color={tone}
              opacity={0.1}
            />

            <Path
              path={BOLT}
              color={tone}
            />
          </Canvas>
        </Pressable>

        <Text
          style={[
            local.status,
            { color: tone },
          ]}
        >
          {active
            ? 'ACTIVO'
            : ready
              ? 'LISTO'
              : `${percentage}%`}
        </Text>

        <View style={local.track}>
          <View
            style={[
              local.fill,
              {
                width: `${percentage}%`,
                backgroundColor: tone,
              },
            ]}
          />
        </View>

        <Text style={local.label}>
          QUANTUM
        </Text>
      </View>
    );
  },
);

const local = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 16,
    bottom: 40,
    alignItems: 'center',
    gap: 5,
    zIndex: 10,
  },

  button: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#050810BB',
    borderWidth: 1,
    borderColor: '#233249',
  },

  ready: {
    borderColor: '#81DFFF',
    backgroundColor: '#537DFF22',
    elevation: 8,
    shadowColor: '#81DFFF',
    shadowOpacity: 0.6,
    shadowRadius: 14,
  },

  pressed: {
    opacity: 0.65,
  },

  canvas: {
    width: 76,
    height: 76,
  },

  status: {
    fontFamily: font.monoMedium,
    fontSize: 10,
  },

  track: {
    width: 58,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#233249',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    borderRadius: 2,
  },

  label: {
    color: '#9BAAC1',
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1,
  },
});

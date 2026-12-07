import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { color, font, layout, space, styles, typeScale } from '../../design/theme';
import { useAnimationActive } from '../../ui/useAnimationActive';
import { useMotionPreference } from '../../ui/MotionPreference';

export type ScanLayer = 'grid' | 'latitude' | 'signal';

type Props = {
  active: boolean;
  layer: ScanLayer;
  onToggle: () => void;
  onLayerChange: (layer: ScanLayer) => void;
};

const layers: { id: ScanLayer; title: string }[] = [
  { id: 'grid', title: 'Retícula 15°' },
  { id: 'latitude', title: 'Paralelos' },
  { id: 'signal', title: 'Contraste ilustrativo' },
];

export function OrbitalScanner({ active, layer, onToggle, onLayerChange }: Props) {
  return (
    <View style={local.wrap}>
      <View style={local.controls}>
        <Text style={styles.code}>ESCÁNER ORBITAL</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={active ? 'Desactivar escáner orbital' : 'Activar escáner orbital'}
          accessibilityState={{ selected: active }}
          onPress={onToggle}
          style={({ pressed }) => [styles.action, local.scanAction, pressed && styles.actionPressed]}
        >
          <Text style={local.actionText}>{active ? 'DESACTIVAR' : 'ACTIVAR'}</Text>
        </Pressable>
      </View>

      {active && (
        <View accessibilityRole="radiogroup" style={local.layerControls}>
          {layers.map(item => (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityLabel={item.title}
              accessibilityState={{ selected: item.id === layer }}
              onPress={() => onLayerChange(item.id)}
              style={[local.layer, item.id === layer && local.layerSelected]}
            >
              <Text style={[local.layerText, item.id === layer && local.layerTextSelected]}>
                {item.title}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {active && (
        <Text style={local.explanation}>
          {layer === 'signal'
            ? 'Contraste tonal ilustrativo del atlas; no representa una medición de intensidad.'
            : layer === 'latitude'
              ? 'Referencias angulares dibujadas cada 15°; no son datos topográficos.'
              : 'Retícula angular ilustrativa superpuesta a la apariencia local.'}
        </Text>
      )}
    </View>
  );
}

export function ScanOverlay({ active, layer }: { active: boolean; layer: ScanLayer }) {
  const isActive = useAnimationActive(active);
  const reduceMotion = useMotionPreference().shouldReduceMotion;
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (!active || !isActive || reduceMotion) {
      cancelAnimation(sweep);
      sweep.value = 0.5;
      return;
    }

    sweep.value = 0;
    sweep.value = withRepeat(
      withTiming(1, {
        duration: 2300,
        easing: Easing.inOut(Easing.sin),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
      undefined,
      ReduceMotion.System,
    );

    return () => cancelAnimation(sweep);
  }, [active, isActive, reduceMotion, sweep]);

  const sweepStyle = useAnimatedStyle(() => ({
    top: `${sweep.value * 100}%`,
  }));

  if (!active) return null;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      {layer === 'signal' && <View style={local.signalWash} />}
      {layer !== 'latitude' && (
        <>
          <View style={local.verticalLine} />
          <View style={local.horizontalLine} />
        </>
      )}
      {layer === 'latitude' && (
        <>
          <View style={[local.horizontalLine, local.latitudeOne]} />
          <View style={[local.horizontalLine, local.latitudeTwo]} />
          <View style={[local.horizontalLine, local.latitudeThree]} />
        </>
      )}
      {reduceMotion ? (
        <View style={[local.sweepLine, { top: '50%' }]} />
      ) : (
        <Animated.View style={[local.sweepLine, sweepStyle]} />
      )}
    </View>
  );
}

const local = StyleSheet.create({
  wrap: {
    gap: space.sm,
    paddingVertical: space.sm,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#080F1A',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  scanAction: {
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderLeftWidth: 1,
  },
  actionText: {
    color: color.ice,
    fontFamily: font.monoMedium,
    fontSize: typeScale.micro,
    letterSpacing: 0.8,
  },
  layerControls: {
    gap: 6,
  },
  layer: {
    minHeight: layout.minimumTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderLeftWidth: 1,
    borderLeftColor: color.line,
  },
  layerSelected: {
    borderLeftWidth: 3,
    borderLeftColor: color.ice,
    backgroundColor: '#63D8FF12',
  },
  layerText: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: typeScale.label,
  },
  layerTextSelected: {
    color: color.ice,
  },
  explanation: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.label,
    lineHeight: 19,
  },
  signalWash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#63D8FF18',
  },
  verticalLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    backgroundColor: '#63D8FF55',
  },
  horizontalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: '#63D8FF55',
  },
  latitudeOne: {
    top: '30%',
  },
  latitudeTwo: {
    top: '70%',
  },
  latitudeThree: {
    top: '85%',
  },
  sweepLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#C8F6FFCC',
  },
});

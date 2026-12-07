import { useEffect, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { color, font } from '../design/theme';
import { useMotionPreference } from './MotionPreference';
import { useAnimationActive } from './useAnimationActive';

type OrbitalSystemProps = {
  children: ReactNode;
  active?: boolean;
};

export function OrbitalSystem({
  children,
  active = true,
}: OrbitalSystemProps) {
  const isActive = useAnimationActive(active);
  const reduceMotion = useMotionPreference().shouldReduceMotion;
  const rotation = useSharedValue(0);
  const reverseRotation = useSharedValue(0);

  useEffect(() => {
    if (!isActive || reduceMotion) {
      cancelAnimation(rotation);
      cancelAnimation(reverseRotation);
      return;
    }

    rotation.value = withRepeat(
      withTiming(360, {
        duration: 32000,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      false,
      undefined,
      ReduceMotion.System,
    );

    reverseRotation.value = withRepeat(
      withTiming(-360, {
        duration: 48000,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      false,
      undefined,
      ReduceMotion.System,
    );

    return () => {
      cancelAnimation(rotation);
      cancelAnimation(reverseRotation);
    };
  }, [isActive, reduceMotion, rotation, reverseRotation]);

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value - 22}deg` }],
  }));

  const reverseStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${reverseRotation.value + 18}deg` },
    ],
  }));

  return (
    <View style={styles.container}>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.decorations}
      >
        <View style={styles.outerRing} />
        <View style={styles.innerRing} />
        <View style={styles.equatorialRing} />
        <View style={styles.horizontalLine} />
        <View style={styles.verticalLine} />
        <View style={styles.sweepLine} />

        <Animated.View
          style={[styles.orbit, orbitStyle]}
        >
          <View style={styles.marker} />
        </Animated.View>

        <Animated.View
          style={[styles.reverseOrbit, reverseStyle]}
        >
          <View style={styles.secondaryMarker} />
        </Animated.View>

        <View style={styles.crosshairTop} />
        <View style={styles.crosshairBottom} />
      </View>

      <View style={styles.planet}>
        {children}
      </View>

      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.overlay}
      >
        <View style={styles.topLeft}>
          <Text style={styles.label}>SOL III</Text>
          <Text style={styles.detail}>TIERRA</Text>
        </View>

        <View style={styles.bottomRight}>
          <Text style={styles.label}>ORBITAL</Text>
          <Text style={styles.detail}>VIEW / 01</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 0.96,
    maxWidth: 470,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  decorations: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },

  outerRing: {
    position: 'absolute',
    width: '98%',
    aspectRatio: 0.82,
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: '#344259AA',
    transform: [{ rotate: '-22deg' }],
  },

  innerRing: {
    position: 'absolute',
    width: '80%',
    aspectRatio: 0.94,
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: color.orbitLine,
    transform: [{ rotate: '18deg' }],
  },

  equatorialRing: {
    position: 'absolute',
    width: '88%',
    aspectRatio: 1,
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: '#63D8FF1F',
    transform: [{ rotate: '-42deg' }, { scaleY: 0.27 }],
  },

  horizontalLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#34425944',
  },

  verticalLine: {
    position: 'absolute',
    height: '82%',
    width: 1,
    backgroundColor: '#34425933',
  },

  sweepLine: {
    position: 'absolute',
    width: '83%',
    height: 1,
    top: '33%',
    backgroundColor: '#63D8FF22',
    transform: [{ rotate: '-14deg' }],
  },

  orbit: {
    position: 'absolute',
    width: '98%',
    aspectRatio: 0.82,
    borderRadius: 1000,
    transform: [{ rotate: '-22deg' }],
  },

  reverseOrbit: {
    position: 'absolute',
    width: '80%',
    aspectRatio: 0.94,
    borderRadius: 1000,
    transform: [{ rotate: '18deg' }],
  },

  marker: {
    position: 'absolute',
    top: -3,
    left: '50%',
    marginLeft: -3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.ice,
  },

  secondaryMarker: {
    position: 'absolute',
    bottom: -2,
    left: '50%',
    marginLeft: -2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: color.orbit,
  },

  planet: {
    width: '76%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 1000,
    overflow: 'visible',
    shadowColor: color.orbit,
    shadowOpacity: 0.32,
    shadowRadius: 28,
    elevation: 10,
  },

  overlay: {
    ...StyleSheet.absoluteFill,
  },

  topLeft: {
    position: 'absolute',
    top: 12,
    left: 0,
    gap: 4,
  },

  bottomRight: {
    position: 'absolute',
    bottom: 12,
    right: 0,
    alignItems: 'flex-end',
    gap: 4,
  },
  crosshairTop: {
    position: 'absolute',
    top: '4%',
    width: 18,
    height: 18,
    borderTopWidth: 1,
    borderColor: color.ice,
    opacity: 0.55,
  },
  crosshairBottom: {
    position: 'absolute',
    bottom: '4%',
    width: 18,
    height: 18,
    borderBottomWidth: 1,
    borderColor: color.ice,
    opacity: 0.55,
  },

  label: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1.5,
  },

  detail: {
    color: color.muted,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1,
  },
});

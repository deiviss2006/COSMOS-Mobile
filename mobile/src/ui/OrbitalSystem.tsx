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

type OrbitalSystemProps = {
  children: ReactNode;
};

export function OrbitalSystem({
  children,
}: OrbitalSystemProps) {
  const rotation = useSharedValue(0);
  const reverseRotation = useSharedValue(0);

  useEffect(() => {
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
  }, [rotation, reverseRotation]);

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const reverseStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${reverseRotation.value}deg` },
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
        <View style={styles.horizontalLine} />
        <View style={styles.verticalLine} />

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
    aspectRatio: 1,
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
    width: '94%',
    aspectRatio: 1,
    borderRadius: 1000,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#344259',
  },

  innerRing: {
    position: 'absolute',
    width: '81%',
    aspectRatio: 1,
    borderRadius: 1000,
    borderWidth: 1,
    borderColor: '#4777FF55',
  },

  horizontalLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#34425944',
  },

  verticalLine: {
    position: 'absolute',
    height: '100%',
    width: 1,
    backgroundColor: '#34425944',
  },

  orbit: {
    position: 'absolute',
    width: '94%',
    aspectRatio: 1,
    borderRadius: 1000,
  },

  reverseOrbit: {
    position: 'absolute',
    width: '81%',
    aspectRatio: 1,
    borderRadius: 1000,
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
    width: '78%',
    alignItems: 'center',
    justifyContent: 'center',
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

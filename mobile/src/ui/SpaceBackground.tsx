import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { color } from '../design/theme';
import { useMotionPreference } from './MotionPreference';
import { useAnimationActive } from './useAnimationActive';

const stars = Array.from({ length: 64 }, (_, index) => ({
  id: index,
  x: (index * 137.508 + 13) % 100,
  y: (index * 73.719 + 7) % 100,
  size: index % 13 === 0 ? 2.5 : index % 4 === 0 ? 1.5 : 1,
  opacity: 0.2 + ((index * 17) % 65) / 100,
  depth: index % 3,
}));

type Props = {
  active?: boolean;
};

export function SpaceBackground({ active = true }: Props) {
  const isActive = useAnimationActive(active);
  const reduceMotion = useMotionPreference().shouldReduceMotion;
  const drift = useSharedValue(0);
  const shimmer = useSharedValue(0.35);

  useEffect(() => {
    if (!isActive || reduceMotion) {
      cancelAnimation(drift);
      cancelAnimation(shimmer);
      return;
    }

    drift.value = withRepeat(
      withTiming(-10, {
        duration: 18000,
        easing: Easing.inOut(Easing.sin),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
      undefined,
      ReduceMotion.System,
    );
    shimmer.value = withRepeat(
      withTiming(0.9, {
        duration: 5200,
        easing: Easing.inOut(Easing.sin),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
      undefined,
      ReduceMotion.System,
    );

    return () => {
      cancelAnimation(drift);
      cancelAnimation(shimmer);
    };
  }, [drift, isActive, reduceMotion, shimmer]);

  const driftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: drift.value }],
  }));
  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmer.value,
  }));

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={background.container}
    >
      <View style={background.nebulaNorth} />
      <View style={background.nebulaSouth} />
      <View style={background.nebulaRim} />

      <Animated.View style={[StyleSheet.absoluteFill, driftStyle]}>
        {stars.map((star) => (
          <View
            key={star.id}
            style={[
              background.star,
              star.depth === 0 && background.nearStar,
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: star.size,
                height: star.size,
                borderRadius: star.size,
                opacity: star.opacity,
              },
            ]}
          />
        ))}
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, shimmerStyle]}>
        {stars
          .filter((star) => star.id % 8 === 0)
          .map((star) => (
            <View
              key={star.id}
              style={[
                background.brightStar,
                {
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                },
              ]}
            />
          ))}
      </Animated.View>
    </View>
  );
}

const background = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: color.void,
  },
  star: {
    position: 'absolute',
    backgroundColor: color.star,
  },
  nearStar: {
    shadowColor: color.ice,
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  brightStar: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: color.ice,
  },
  nebulaNorth: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    top: 50,
    right: -260,
    backgroundColor: '#14264B',
    opacity: 0.18,
  },
  nebulaSouth: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    bottom: 20,
    left: -230,
    backgroundColor: '#24214D',
    opacity: 0.12,
  },
  nebulaRim: {
    position: 'absolute',
    width: 420,
    height: 120,
    borderRadius: 210,
    top: '39%',
    left: '12%',
    borderWidth: 1,
    borderColor: '#4777FF17',
    transform: [{ rotate: '-28deg' }],
  },
});

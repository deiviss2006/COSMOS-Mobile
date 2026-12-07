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

const stars = Array.from({ length: 90 }, (_, index) => ({
  id: index,
  x: (index * 137.508 + 13) % 100,
  y: (index * 73.719 + 7) % 100,
  size: index % 9 === 0 ? 2.5 : index % 3 === 0 ? 1.5 : 1,
  opacity: 0.2 + ((index * 17) % 65) / 100,
}));

export function SpaceBackground() {
  const glow = useSharedValue(0.4);

  useEffect(() => {
    glow.value = withRepeat(
      withTiming(0.85, {
        duration: 5000,
        easing: Easing.inOut(Easing.sin),
        reduceMotion: ReduceMotion.System,
      }),
      -1,
      true,
      undefined,
      ReduceMotion.System,
    );

    return () => cancelAnimation(glow);
  }, [glow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.container}
    >
      <View style={styles.nebula} />
      <View style={styles.secondaryNebula} />

      {stars.map((star) => (
        <View
          key={star.id}
          style={[
            styles.star,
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

      <Animated.View
        style={[StyleSheet.absoluteFill, glowStyle]}
      >
        {stars
          .filter((star) => star.id % 9 === 0)
          .map((star) => (
            <View
              key={star.id}
              style={[
                styles.brightStar,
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

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: color.void,
  },

  star: {
    position: 'absolute',
    backgroundColor: '#E8EDF5',
  },

  brightStar: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: color.ice,
  },

  nebula: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    top: 100,
    right: -220,
    backgroundColor: '#14264B',
    opacity: 0.12,
  },

  secondaryNebula: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    bottom: 80,
    left: -200,
    backgroundColor: '#24214D',
    opacity: 0.1,
  },
});

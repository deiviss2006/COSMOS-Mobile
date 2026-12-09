import {
  memo,
  useEffect,
  useMemo,
} from "react";

import {
  StyleSheet,
  View,
} from "react-native";

import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { color } from "../design/theme";

import {
  getGraphicsProfile,
} from "../design/graphicsProfiles";

import {
  useAppPreferences,
} from "./AppPreferences";

import {
  useMotionPreference,
} from "./MotionPreference";

import {
  useAnimationActive,
} from "./useAnimationActive";

const stars = Array.from(
  { length: 110 },
  (_, index) => ({
    id: index,
    x: (index * 137.508 + 13) % 100,
    y: (index * 73.719 + 7) % 100,

    size:
      index % 19 === 0
        ? 2.5
        : index % 7 === 0
          ? 1.5
          : 0.8,

    opacity:
      0.12 + ((index * 17) % 60) / 100,

    depth: index % 3,

    tint:
      index % 9 === 0
        ? "#81DFFF"
        : "#EDF3FC",
  }),
);

type Star = (typeof stars)[number];

type Props = {
  active?: boolean;
};

const StarPoint = memo(function StarPoint({
  star,
  distant = false,
}: {
  star: Star;
  distant?: boolean;
}) {
  return (
    <View
      style={[
        local.star,
        {
          left: `${star.x}%`,
          top: `${star.y}%`,

          width: star.size,
          height: star.size,

          opacity:
            star.opacity *
            (distant ? 0.55 : 1),

          backgroundColor: star.tint,
        },
      ]}
    />
  );
});

export const SpaceBackground = memo(
  function SpaceBackground({
    active = true,
  }: Props) {
    const isActive =
      useAnimationActive(active);

    const reduceMotion =
      useMotionPreference()
        .shouldReduceMotion;

    const { preferences } =
      useAppPreferences();

    const profile = getGraphicsProfile(
      preferences.graphics,
    );

    const animate =
      isActive &&
      !reduceMotion &&
      preferences.particles &&
      profile.backgroundAnimation;

    const showFlares =
      preferences.particles &&
      profile.backgroundFlares &&
      !reduceMotion;

    const starCount =
      preferences.particles
        ? profile.backgroundStars
        : Math.min(
            20,
            profile.backgroundStars,
          );

    const visibleStars = useMemo(
      () => stars.slice(0, starCount),
      [starCount],
    );

    const distantStars = useMemo(
      () =>
        visibleStars.filter(
          star => star.depth === 0,
        ),
      [visibleStars],
    );

    const nearStars = useMemo(
      () =>
        visibleStars.filter(
          star => star.depth !== 0,
        ),
      [visibleStars],
    );

    const flareStars = useMemo(
      () =>
        visibleStars.filter(
          star => star.id % 19 === 0,
        ),
      [visibleStars],
    );

    const drift = useSharedValue(0);

    const shimmer = useSharedValue(0.45);

    useEffect(() => {
      if (!animate) {
        cancelAnimation(drift);
        cancelAnimation(shimmer);

        drift.value = 0;
        shimmer.value = 0.45;

        return;
      }

      drift.value = withRepeat(
        withTiming(-12, {
          duration: 22000,

          easing:
            Easing.inOut(Easing.sin),

          reduceMotion:
            ReduceMotion.System,
        }),
        -1,
        true,
        undefined,
        ReduceMotion.System,
      );

      if (showFlares) {
        shimmer.value = withRepeat(
          withTiming(0.95, {
            duration: 6000,

            easing:
              Easing.inOut(Easing.sin),

            reduceMotion:
              ReduceMotion.System,
          }),
          -1,
          true,
          undefined,
          ReduceMotion.System,
        );
      }

      return () => {
        cancelAnimation(drift);
        cancelAnimation(shimmer);
      };
    }, [
      animate,
      showFlares,
      drift,
      shimmer,
    ]);

    const driftStyle =
      useAnimatedStyle(() => ({
        transform: [
          { translateY: drift.value },
        ],
      }));

    const shimmerStyle =
      useAnimatedStyle(() => ({
        opacity: shimmer.value,
      }));

    return (
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={local.container}
      >
        <View
          style={local.upperAtmosphere}
        />

        <View
          style={local.lowerAtmosphere}
        />

        {/* Estrellas lejanas */}

        <View
          style={StyleSheet.absoluteFill}
        >
          {distantStars.map(star => (
            <StarPoint
              key={star.id}
              star={star}
              distant
            />
          ))}
        </View>

        {/* Estrellas cercanas */}

        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            driftStyle,
          ]}
        >
          {nearStars.map(star => (
            <StarPoint
              key={star.id}
              star={star}
            />
          ))}
        </Animated.View>

        {/* Destellos opcionales */}

        {showFlares && (
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              shimmerStyle,
            ]}
          >
            {flareStars.map(star => (
              <View
                key={star.id}
                style={[
                  local.flare,
                  {
                    left: `${star.x}%`,
                    top: `${star.y}%`,
                  },
                ]}
              >
                <View
                  style={
                    local.flareHorizontal
                  }
                />

                <View
                  style={
                    local.flareVertical
                  }
                />

                <View
                  style={local.flareCore}
                />
              </View>
            ))}
          </Animated.View>
        )}
      </View>
    );
  },
);

const local = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    backgroundColor: color.void,
  },

  upperAtmosphere: {
    position: "absolute",
    top: -120,
    right: -180,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "#0C1424",
    opacity: 0.16,
  },

  lowerAtmosphere: {
    position: "absolute",
    bottom: -200,
    left: -180,
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: "#14152B",
    opacity: 0.12,
  },

  star: {
    position: "absolute",
    borderRadius: 10,
  },

  flare: {
    position: "absolute",
    width: 8,
    height: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  flareHorizontal: {
    position: "absolute",
    width: 8,
    height: 1,
    backgroundColor: "#81DFFF35",
  },

  flareVertical: {
    position: "absolute",
    width: 1,
    height: 8,
    backgroundColor: "#81DFFF35",
  },

  flareCore: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: "#EDF3FC",
  },
});
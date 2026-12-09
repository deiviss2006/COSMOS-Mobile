import type {
  GraphicsQuality,
} from "../ui/AppPreferences";

type GraphicsProfile = {
  backgroundStars: number;
  backgroundFlares: boolean;
  backgroundAnimation: boolean;

  battleStars: number;
  movingStars: number;
  engineParticles: number;
  spaceDust: number;
  nebulae: boolean;

  sphereWidthSegments: number;
  sphereHeightSegments: number;
  ringSegments: number;

  targetFps: number;
};

export const GRAPHICS_PROFILES: Record<
  GraphicsQuality,
  GraphicsProfile
> = {
  low: {
    backgroundStars: 30,
    backgroundFlares: false,
    backgroundAnimation: false,

    battleStars: 30,
    movingStars: 0,
    engineParticles: 4,
    spaceDust: 0,
    nebulae: false,

    sphereWidthSegments: 32,
    sphereHeightSegments: 24,
    ringSegments: 48,

    targetFps: 30,
  },

  medium: {
    backgroundStars: 60,
    backgroundFlares: false,
    backgroundAnimation: true,

    battleStars: 60,
    movingStars: 12,
    engineParticles: 8,
    spaceDust: 4,
    nebulae: true,

    sphereWidthSegments: 48,
    sphereHeightSegments: 32,
    ringSegments: 64,

    targetFps: 60,
  },

  high: {
    backgroundStars: 110,
    backgroundFlares: true,
    backgroundAnimation: true,

    battleStars: 100,
    movingStars: 24,
    engineParticles: 48,
    spaceDust: 12,
    nebulae: true,

    sphereWidthSegments: 64,
    sphereHeightSegments: 48,
    ringSegments: 96,

    targetFps: 60,
  },
};

export function getGraphicsProfile(
  quality: GraphicsQuality,
): GraphicsProfile {
  return GRAPHICS_PROFILES[quality];
}
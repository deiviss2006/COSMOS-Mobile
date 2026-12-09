import type { ImageSourcePropType } from 'react-native';

export const planetPortraits: Record<
  string,
  ImageSourcePropType
> = {
  sol: require('../../assets/portraits/sol.webp'),

  mercurio: require('../../assets/portraits/mercurio.webp'),

  venus: require('../../assets/portraits/venus.webp'),

  tierra: require('../../assets/portraits/tierra.webp'),

  luna: require('../../assets/portraits/luna.webp'),

  marte: require('../../assets/portraits/marte.webp'),

  jupiter: require('../../assets/portraits/jupiter.webp'),

  saturno: require('../../assets/portraits/saturno.webp'),

  urano: require('../../assets/portraits/urano.webp'),

  neptuno: require('../../assets/portraits/neptuno.webp'),

  ceres: require('../../assets/portraits/ceres.webp'),

  pluton: require('../../assets/portraits/pluton.webp'),
};

export function getPlanetPortrait(
  bodyId: string,
): ImageSourcePropType | undefined {
  return planetPortraits[bodyId];
}
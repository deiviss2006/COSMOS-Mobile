import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { color, font } from '../../design/theme';
import type { CatalogEntry } from '../../domain/science';
import { textureByBodyId } from '../../assets/catalog';
import { reportResourceFailure } from '../../assets/diagnostics';

const colors: Record<string, string> = {
  sol: '#F5B952',
  mercurio: '#8E8278',
  venus: '#D6A46C',
  tierra: '#2A82AD',
  luna: '#ACB2BB',
  marte: '#B95745',
  jupiter: '#C99265',
  saturno: '#D5B77E',
  urano: '#73B7C5',
  neptuno: '#466CC2',
  ceres: '#887A70',
  pluton: '#8D7467',
};

const mineralParticles = [
  { left: '16%', top: '34%', size: 10 },
  { left: '35%', top: '67%', size: 7 },
  { left: '59%', top: '27%', size: 8 },
  { left: '75%', top: '59%', size: 12 },
  { left: '81%', top: '39%', size: 6 },
  { left: '44%', top: '44%', size: 5 },
  { left: '24%', top: '71%', size: 5 },
];

export function PlanetVisual({ entry }: { entry: CatalogEntry }) {
  const bodyId = entry.type === 'body' ? entry.id : entry.representative;
  const resource = textureByBodyId(bodyId);
  const [failedResourceId, setFailedResourceId] = useState<string>();
  const failed = resource?.id === failedResourceId;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={local.stage}
    >
      <View style={local.halo} />
      {entry.type === 'region' ? (
        <View style={local.belt}>
          {mineralParticles.map((particle, index) => (
            <View
              key={index}
              style={[
                local.rock,
                {
                  left: particle.left,
                  top: particle.top,
                  width: particle.size,
                  height: particle.size,
                },
              ]}
            />
          ))}
          <View style={local.beltOrbit} />
        </View>
      ) : (
        <>
          {bodyId === 'saturno' && <View style={local.saturnRings} />}
          <View
            style={[
              local.world,
              { backgroundColor: colors[bodyId] ?? color.orbit },
              bodyId === 'sol' && local.sun,
            ]}
          >
            {resource && !failed ? (
              <Image
                testID={`planet-texture-${bodyId}`}
                source={resource.source}
                accessibilityIgnoresInvertColors
                resizeMode="cover"
                style={local.texture}
                onError={() => {
                  reportResourceFailure(resource.id, 'decode');
                  setFailedResourceId(resource.id);
                }}
              />
            ) : (
              <View style={[local.surfaceFallback, { backgroundColor: colors[bodyId] ?? color.orbit }]} />
            )}
            <View style={local.shade} />
            {bodyId === 'tierra' && <View style={local.atmosphere} />}
          </View>
        </>
      )}
      <View style={local.calibration}>
        <Text style={local.calibrationText}>VISTA / {entry.id.toUpperCase()}</Text>
        <View style={local.calibrationRule} />
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  stage: {
    minHeight: 250,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: color.line,
    backgroundColor: '#07101D',
  },
  halo: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#315EA526',
  },
  world: {
    width: 172,
    height: 172,
    borderRadius: 86,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8EDF577',
    shadowColor: color.ice,
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 12,
  },
  sun: {
    shadowColor: '#FFC86B',
    shadowOpacity: 0.8,
    shadowRadius: 34,
  },
  texture: {
    ...StyleSheet.absoluteFill,
    width: undefined,
    height: undefined,
  },
  surfaceFallback: {
    ...StyleSheet.absoluteFill,
  },
  shade: {
    ...StyleSheet.absoluteFill,
    borderRadius: 100,
    borderRightWidth: 25,
    borderColor: '#05070D70',
    backgroundColor: '#05070D1C',
  },
  atmosphere: {
    ...StyleSheet.absoluteFill,
    borderRadius: 86,
    borderWidth: 3,
    borderColor: '#63D8FF88',
  },
  saturnRings: {
    position: 'absolute',
    width: 240,
    height: 64,
    borderRadius: 120,
    borderWidth: 7,
    borderColor: '#D5B77EAA',
    transform: [{ rotate: '-18deg' }],
  },
  belt: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: color.orbitLine,
    transform: [{ scaleX: 1.35 }],
  },
  beltOrbit: {
    position: 'absolute',
    top: '25%',
    left: '25%',
    width: '50%',
    height: '50%',
    borderWidth: 1,
    borderRadius: 80,
    borderColor: '#63D8FF44',
  },
  rock: {
    position: 'absolute',
    borderRadius: 20,
    backgroundColor: '#B7A58F',
    borderWidth: 1,
    borderColor: '#F0D8B477',
  },
  calibration: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  calibrationText: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1,
  },
  calibrationRule: {
    height: 1,
    flex: 1,
    backgroundColor: color.orbitLine,
  },
});

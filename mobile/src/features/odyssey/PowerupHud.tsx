import { memo } from 'react';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  color,
  font,
} from '../../design/theme';

import type {
  AsteroidRunState,
} from './simulation';

type Props = {
  game: AsteroidRunState;
};

export const PowerupHud = memo(
  function PowerupHud({ game }: Props) {
    const effects = game.powerups.effects;

    const activeEffects = [
      {
        id: 'shield',
        name: 'SHIELD',
        symbol: '⬡',
        tone: '#81DFFF',
        remaining: effects.shield,
      },
      {
        id: 'magnet',
        name: 'MAGNET',
        symbol: '◎',
        tone: '#F2C879',
        remaining: effects.magnet,
      },
      {
        id: 'overdrive',
        name: 'OVERDRIVE',
        symbol: 'ϟ',
        tone: '#AE85FF',
        remaining: effects.overdrive,
      },
    ].filter(
      effect => effect.remaining > 0,
    );

    if (activeEffects.length === 0) {
      return null;
    }

    return (
      <View
        pointerEvents="none"
        style={styles.container}
      >
        {activeEffects.map(effect => (
          <View
            key={effect.id}
            accessible
            accessibilityLabel={
              `${effect.name}, ` +
              `${Math.ceil(effect.remaining)} ` +
              'segundos restantes'
            }
            style={[
              styles.effect,
              {
                borderColor:
                  `${effect.tone}44`,
              },
            ]}
          >
            <Text
              style={[
                styles.symbol,
                {
                  color: effect.tone,
                },
              ]}
            >
              {effect.symbol}
            </Text>

            <View style={styles.content}>
              <Text
                numberOfLines={1}
                style={[
                  styles.name,
                  {
                    color: effect.tone,
                  },
                ]}
              >
                {effect.name}
              </Text>

              <Text style={styles.time}>
                {Math.ceil(effect.remaining)}s
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },

  effect: {
    flex: 1,
    maxWidth: 130,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#101A2CEB',
  },

  symbol: {
    fontSize: 20,
    fontFamily: font.medium,
  },

  content: {
    flex: 1,
    gap: 2,
  },

  name: {
    fontFamily: font.monoMedium,
    fontSize: 9,
    letterSpacing: 0.2,
  },

  time: {
    fontFamily: font.monoMedium,
    fontSize: 12,
    color: color.text,
  },
});

import { memo } from 'react';

import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { font } from '../../design/theme';

import {
  getBossDefinition,
} from './bosses';

import type {
  CombatState,
} from './combat';

type Props = {
  combat: CombatState;
};

export const BossHud = memo(
  function BossHud({ combat }: Props) {
    const { boss, bossWarning } = combat;

    if (bossWarning > 0) {
      return (
        <View
          pointerEvents="none"
          style={local.warningContainer}
        >
          <View style={local.warningCard}>
            <Text style={local.warningCode}>
              ALERTA / PRIORIDAD MÁXIMA
            </Text>

            <Text style={local.warningSymbol}>
              !
            </Text>

            <Text style={local.warningTitle}>
              AMENAZA DETECTADA
            </Text>

            <Text style={local.warningDescription}>
              Una nave hostil de gran tamaño
              se aproxima.
            </Text>

            <Text style={local.countdown}>
              {Math.ceil(bossWarning)}
            </Text>

            <Text style={local.warningCode}>
              PREPÁRATE PARA EL COMBATE
            </Text>
          </View>
        </View>
      );
    }

    if (!boss) return null;

    const definition = getBossDefinition(
      boss.kind,
    );

    const tone = definition.tone;

    const percentage = Math.max(
      0,
      Math.min(
        100,
        (boss.hp / boss.maxHp) * 100,
      ),
    );

    return (
      <View
        pointerEvents="none"
        style={local.container}
      >
        <View style={local.header}>
          <Text
            style={[
              local.code,
              { color: tone },
            ]}
          >
            AMENAZA CRÍTICA
          </Text>

          <Text style={local.code}>
            FASE 0{boss.phase}/03
          </Text>
        </View>

        <Text
          style={[
            local.name,
            { color: tone },
          ]}
        >
          {boss.name.toUpperCase()}
        </Text>

        <View
          style={[
            local.track,
            { borderColor: `${tone}55` },
          ]}
        >
          <View
            style={[
              local.fill,
              {
                width: `${percentage}%`,
                backgroundColor: tone,
              },
            ]}
          />
        </View>

        <View style={local.header}>
          <Text style={local.code}>
            INTEGRIDAD HOSTIL
          </Text>

          <Text
            style={[
              local.health,
              { color: tone },
            ]}
          >
            {Math.ceil(boss.hp)} / {boss.maxHp}
          </Text>
        </View>

        <View style={local.phases}>
          {[1, 2, 3].map(phase => (
            <View
              key={phase}
              style={[
                local.phase,
                {
                  backgroundColor:
                    phase === boss.phase
                      ? tone
                      : '#233249',
                },
              ]}
            />
          ))}
        </View>
      </View>
    );
  },
);

const local = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 34,
    left: 20,
    right: 20,
    padding: 12,
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFFFFF15',
    backgroundColor: '#050810D9',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  code: {
    color: '#9BAAC1',
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 1,
  },

  name: {
    fontFamily: font.bold,
    fontSize: 19,
    letterSpacing: 2,
    textAlign: 'center',
  },

  track: {
    height: 9,
    borderRadius: 3,
    borderWidth: 1,
    backgroundColor: '#FFFFFF0D',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    borderRadius: 2,
  },

  health: {
    fontFamily: font.monoMedium,
    fontSize: 10,
  },

  phases: {
    flexDirection: 'row',
    gap: 4,
  },

  phase: {
    flex: 1,
    height: 2,
    borderRadius: 1,
  },

  warningContainer: {
    position: 'absolute',
    top: '28%',
    left: 24,
    right: 24,
    alignItems: 'center',
  },

  warningCard: {
    width: '100%',
    maxWidth: 340,
    padding: 24,
    gap: 12,
    alignItems: 'center',
    backgroundColor: '#180B16EB',
    borderWidth: 1,
    borderColor: '#FF667A88',
    borderRadius: 16,
  },

  warningCode: {
    color: '#FF667A',
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    textAlign: 'center',
  },

  warningSymbol: {
    color: '#FF667A',
    fontFamily: font.bold,
    fontSize: 48,
  },

  warningTitle: {
    color: '#FFE5EA',
    fontFamily: font.bold,
    fontSize: 21,
    textAlign: 'center',
  },

  warningDescription: {
    color: '#C5A7B2',
    fontFamily: font.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },

  countdown: {
    color: '#FF667A',
    fontFamily: font.monoMedium,
    fontSize: 48,
  },
});

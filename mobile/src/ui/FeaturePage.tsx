import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { color, font, layout, space, styles, typeScale } from '../design/theme';
import { SpaceBackground } from './SpaceBackground';
import { TickRule } from './TickRule';

type FeaturePageProps = {
  code: string;
  title: string;
  intro: string;
  children: ReactNode;
};

export function FeaturePage({ code, title, intro, children }: FeaturePageProps) {
  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <SpaceBackground active={false} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={local.content}
      >
        <View style={local.masthead}>
          <Text style={local.brand}>COSMOS / MÓVIL</Text>
          <Text style={styles.codeMuted}>SISTEMA LOCAL</Text>
        </View>
        <TickRule />
        <Text style={styles.code}>{code}</Text>
        <Text accessibilityRole="header" style={local.title}>{title}</Text>
        <Text style={styles.body}>{intro}</Text>
        {children}
        <View style={local.footer}>
          <Text style={styles.codeMuted}>COSMOS · EXPEDICIÓN LOCAL</Text>
          <Text style={styles.codeMuted}>SIN CONEXIÓN</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.pageGutter,
    paddingTop: space.md,
    paddingBottom: space.lg,
    gap: space.md,
  },
  masthead: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  brand: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: typeScale.label,
    letterSpacing: 2,
  },
  title: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.6,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: color.line,
    marginTop: space.md,
    paddingTop: space.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: space.sm,
  },
});

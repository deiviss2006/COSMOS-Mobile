import type { ReactNode } from 'react';

import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  color,
  font,
  layout,
  space,
  styles,
} from '../design/theme';

import { SpaceBackground } from './SpaceBackground';

type FeaturePageProps = {
  code: string;
  title: string;
  intro: string;
  children: ReactNode;
  scrollEnabled?: boolean;
};

export function FeaturePage({
  code,
  title,
  intro,
  children,
  scrollEnabled = true,
}: FeaturePageProps) {
  return (
    <SafeAreaView edges={['top']} style={styles.page}>
      <SpaceBackground active={false} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        scrollEnabled={scrollEnabled}
        contentContainerStyle={local.content}
      >
        <View style={local.masthead}>
          <View style={local.brandGroup}>
            <View style={local.brandSymbol}>
              <View style={local.brandCore} />
            </View>

            <Text style={local.brand}>COSMOS</Text>
          </View>

          <View style={local.status}>
            <View style={local.statusDot} />
            <Text style={local.statusText}>LOCAL</Text>
          </View>
        </View>

        <View style={local.header}>
          <View style={local.codeRow}>
            <View style={local.accent} />
            <Text style={local.code}>{code}</Text>
          </View>

          <Text
            accessibilityRole="header"
            style={local.title}
          >
            {title}
          </Text>

          <Text style={local.intro}>
            {intro}
          </Text>
        </View>

        {children}

        <View style={local.footer}>
          <Text style={local.footerText}>
            COSMOS / MOBILE
          </Text>

          <Text style={local.footerText}>
            EXPEDICIÓN LOCAL
          </Text>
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
    paddingTop: 10,
    paddingBottom: space.lg,
    gap: 20,
  },

  masthead: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  brandSymbol: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: color.orbitLine,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandCore: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: color.ice,
  },

  brand: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 17,
    letterSpacing: 4,
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.success,
  },

  statusText: {
    color: color.success,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1,
  },

  header: {
    gap: 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },

  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  accent: {
    width: 14,
    height: 2,
    backgroundColor: color.ice,
  },

  code: {
    color: color.ice,
    fontFamily: font.mono,
    fontSize: 10,
    letterSpacing: 1,
    flexShrink: 1,
  },

  title: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -1.4,
  },

  intro: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: 14,
    lineHeight: 21,
  },

  footer: {
    borderTopWidth: 1,
    borderTopColor: color.line,
    marginTop: space.md,
    paddingTop: space.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  footerText: {
    color: color.subtle,
    fontFamily: font.mono,
    fontSize: 9,
    letterSpacing: 0.7,
  },
});
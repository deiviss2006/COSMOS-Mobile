
import { StyleSheet } from 'react-native';

export const color = {
  void: '#050810',
  deep: '#0A101C',
  panel: '#101A2C',
  panelPressed: '#192943',
  orbit: '#537DFF',
  orbitLine: '#537DFF45',
  ice: '#81DFFF',
  star: '#EDF3FC',
  text: '#EDF3FC',
  muted: '#9BAAC1',
  line: '#233249',

  success: '#75DFB5',
  warning: '#F2C879',
  danger: '#FF667A',

  violet: '#8C7CFF',
  solar: '#FFB45E',
  glass: '#101A2CBF',
  glow: '#537DFF18',
  subtle: '#647895',
  transparent: 'transparent',
};

export const font = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
  mono: 'IBMPlexMono_400Regular',
  monoMedium: 'IBMPlexMono_500Medium',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 40,
  xxl: 56,
  hero: 72,
} as const;

export const typeScale = {
  micro: 10,
  label: 11,
  body: 15,
  subtitle: 24,
  title: 38,
  display: 48,
} as const;

export const layout = {
  maxContentWidth: 640,
  pageGutter: 20,
  minimumTouchTarget: 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: color.void,
  },

  content: {
    paddingHorizontal: layout.pageGutter,
    paddingTop: space.md,
    paddingBottom: space.xl,
    gap: space.lg,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },

  topbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    columnGap: space.md,
    rowGap: space.xs,
  },

  code: {
    color: color.ice,
    fontFamily: font.mono,
    letterSpacing: 1.4,
    fontSize: typeScale.label,
  },

  codeMuted: {
    color: color.muted,
    fontFamily: font.mono,
    letterSpacing: 0.8,
    fontSize: typeScale.label,
  },

  label: {
    color: color.muted,
    fontFamily: font.monoMedium,
    letterSpacing: 1.2,
    fontSize: typeScale.label,
  },

  title: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: typeScale.title,
    lineHeight: 43,
    letterSpacing: -1.8,
  },

  display: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: typeScale.display,
    lineHeight: 52,
    letterSpacing: -2.5,
  },

  subtitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: typeScale.subtitle,
    lineHeight: 29,
    letterSpacing: -0.6,
  },

  body: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.body,
    lineHeight: 23,
  },

  section: {
    borderTopColor: color.line,
    borderTopWidth: 1,
    paddingTop: space.md,
    gap: space.sm,
  },

  fallback: {
    padding: space.md,
  },

  card: {
    backgroundColor: color.glass,
    borderColor: color.line,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.md,
  },

  cardTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.4,
  },

  field: {
    gap: space.xs,
  },

  action: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: space.sm,
    backgroundColor: color.panel,
    borderColor: color.orbitLine,
    borderWidth: 1,
    borderRadius: radius.md,
  },

  actionPressed: {
    backgroundColor: color.panelPressed,
    borderColor: color.ice,
  },

  actionText: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 17,
  },

  chevron: {
    color: color.ice,
    fontSize: 26,
    lineHeight: 28,
  },
});

import { StyleSheet } from 'react-native';

export const color = {
  void: '#05070D',
  deep: '#090E19',
  panel: '#101827',
  panelPressed: '#18253D',
  orbit: '#4777FF',
  orbitLine: '#4777FF66',
  ice: '#63D8FF',
  star: '#E8EDF5',
  text: '#E8EDF5',
  muted: '#B3C3D6',
  line: '#344259',
  success: '#58D6A9',
  warning: '#F2C879',
  danger: '#FF667A',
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
  label: 12,
  body: 16,
  subtitle: 24,
  title: 38,
  display: 48,
} as const;

export const layout = {
  maxContentWidth: 640,
  pageGutter: space.lg,
  minimumTouchTarget: 48,
} as const;

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: color.void,
  },

  content: {
    paddingHorizontal: space.lg,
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
    letterSpacing: 1.6,
    fontSize: typeScale.label,
  },

  codeMuted: {
    color: color.muted,
    fontFamily: font.mono,
    letterSpacing: 1.4,
    fontSize: typeScale.label,
  },

  label: {
    color: color.muted,
    fontFamily: font.monoMedium,
    letterSpacing: 1.8,
    fontSize: typeScale.label,
  },

  title: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: typeScale.title,
    lineHeight: 44,
    letterSpacing: -1.8,
  },

  display: {
    color: color.text,
    fontFamily: font.bold,
    fontSize: typeScale.display,
    lineHeight: 54,
    letterSpacing: -2.5,
  },

  subtitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: typeScale.subtitle,
    lineHeight: 30,
  },

  body: {
    color: color.muted,
    fontFamily: font.regular,
    fontSize: typeScale.body,
    lineHeight: 25,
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
    backgroundColor: color.panel,
    borderColor: color.line,
    borderWidth: 1,
    borderLeftWidth: 3,
    borderLeftColor: color.orbit,
    padding: space.md,
    gap: space.md,
  },

  cardTitle: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 21,
    lineHeight: 28,
  },

  field: {
    gap: space.xs,
  },

  action: {
    minHeight: layout.minimumTouchTarget + space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: space.sm,
    backgroundColor: color.panel,
    borderColor: color.line,
    borderWidth: 1,
    borderLeftWidth: 3,
    borderLeftColor: color.ice,
  },

  actionPressed: {
    backgroundColor: color.panelPressed,
  },

  actionText: {
    color: color.text,
    fontFamily: font.semibold,
    fontSize: 18,
  },

  chevron: {
    color: color.ice,
    fontSize: 26,
    lineHeight: 28,
  },
});
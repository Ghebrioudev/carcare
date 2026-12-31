import type { TextStyle, ViewStyle } from 'react-native';

/** Shared color and typography tokens for the CarCare interface. */
export const AppTheme = {
  canvas: '#050505',
  shell: '#080808',
  surface0: '#0D0D0D',
  surface1: '#111111',
  surface2: '#151515',
  surface3: '#1A1A1A',
  surface4: '#222226',

  surface: '#050505',
  card: '#111111',

  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',

  primary: '#16A249',
  primaryLight: '#22C55E',
  primaryDark: '#15803D',
  primaryGlow: '#16A2492E',
  primaryContainer: '#14532D',

  secondary: '#38BDF8',

  danger: '#EF4444',
  dangerGlow: '#EF444426',
  warning: '#F59E0B',
  warningGlow: '#F59E0B26',
  success: '#16A249',
  successGlow: '#16A24926',
  info: '#3B82F6',
  infoGlow: '#3B82F626',

  border: '#FFFFFF1A',
  borderSubtle: '#FFFFFF0F',
  borderHighlighted: '#FFFFFF33',
  borderActive: '#16A24966',
} as const;

export const Gradients = {
  glass: {
    colors: ['#FFFFFF18', '#FFFFFF07'] as const,
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  glassElevated: {
    colors: ['#FFFFFF22', '#FFFFFF0A'] as const,
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  primary: {
    colors: ['#16A249', '#15803D'] as const,
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  darkCard: {
    colors: ['#141416', '#0F0F10'] as const,
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
  },
} as const;

export const Shadows = {
  subtle: {
    shadowColor: '#000000',
    shadowOpacity: 0.54,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  } satisfies ViewStyle,
  glass: {
    shadowColor: '#000000',
    shadowOpacity: 0.87,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  } satisfies ViewStyle,
  primaryGlow: {
    shadowColor: '#16A249',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  } satisfies ViewStyle,
};

export type FontWeightName =
  | '300'
  | '400'
  | '500'
  | '600'
  | '700'
  | '800'
  | '900';

const FONT_FAMILY_BY_WEIGHT: Record<FontWeightName, string> = {
  '300': 'Inter-Light',
  '400': 'Inter-Regular',
  '500': 'Inter-Medium',
  '600': 'Inter-SemiBold',
  '700': 'Inter-Bold',
  '800': 'Inter-ExtraBold',
  '900': 'Inter-Black',
};

export const INTER_FONTS = {
  'Inter-Light': require('../../../assets/fonts/Inter_300Light.ttf'),
  'Inter-Regular': require('../../../assets/fonts/Inter_400Regular.ttf'),
  'Inter-Medium': require('../../../assets/fonts/Inter_500Medium.ttf'),
  'Inter-SemiBold': require('../../../assets/fonts/Inter_600SemiBold.ttf'),
  'Inter-Bold': require('../../../assets/fonts/Inter_700Bold.ttf'),
  'Inter-ExtraBold': require('../../../assets/fonts/Inter_800ExtraBold.ttf'),
  'Inter-Black': require('../../../assets/fonts/Inter_900Black.ttf'),
};

export function normalizeWeight(w: TextStyle['fontWeight']): FontWeightName {
  if (w === 'bold') return '700';
  if (w === 'normal' || w == null) return '400';
  const n = Number(w);
  if (n <= 350) return '300';
  if (n <= 450) return '400';
  if (n <= 550) return '500';
  if (n <= 650) return '600';
  if (n <= 750) return '700';
  if (n <= 850) return '800';
  return '900';
}

export function interFontFamily(w: TextStyle['fontWeight']): string {
  return FONT_FAMILY_BY_WEIGHT[normalizeWeight(w)];
}

/**
 * Text-style helper: explicit height is a multiple of font size.
 * -> absolute lineHeight in RN (text-and-fonts.md, Android layout notes rule 3).
 */
export function ts(
  fontSize: number,
  opts?: {
    weight?: FontWeightName | TextStyle['fontWeight'];
    color?: string;
    height?: number;
    letterSpacing?: number;
    fontStyle?: TextStyle['fontStyle'];
    textDecorationLine?: TextStyle['textDecorationLine'];
    textAlign?: TextStyle['textAlign'];
    textTransform?: TextStyle['textTransform'];
  },
): TextStyle {
  const style: TextStyle = {
    fontSize,
    fontWeight: (opts?.weight ?? '400') as TextStyle['fontWeight'],
    color: opts?.color ?? AppTheme.textPrimary,
    includeFontPadding: false,
    lineHeight: opts?.height != null ? opts.height * fontSize : undefined,
    letterSpacing: opts?.letterSpacing,
    fontStyle: opts?.fontStyle,
    textDecorationLine: opts?.textDecorationLine,
    textAlign: opts?.textAlign,
    textTransform: opts?.textTransform,
  };
  return style;
}

/** Shared Material 3 chrome tokens from AppTheme.dark(). */
export const ThemeStyles = {
  appBarTitle: ts(19, { weight: '700', letterSpacing: -0.3 }),
  inputFill: AppTheme.surface1,
  inputRadius: 16,
  inputPaddingH: 18,
  inputPaddingV: 16,
  dialogTitle: ts(18, { weight: '700', letterSpacing: -0.3 }),
  snackContent: ts(14, { color: AppTheme.textPrimary }),
  chipLabel: ts(13),
} as const;

import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, TextStyle } from 'react-native';
import { Easing, useReducedMotion } from 'react-native-reanimated';

export type ColorPalette = Record<keyof typeof lightPalette, string>;

export const lightPalette = Object.freeze({
  primary: '#081F4D',
  primaryMedium: '#0B57A4',
  accent: '#009FE3',
  highlight: '#FDB913',
  background: '#F4F7FA',
  surface: '#FFFFFF',
  text: '#081F4D',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#16803C',
  successLight: '#E8F5EE',
  warning: '#A15C00',
  warningLight: '#FEF6E7',
  danger: '#B42318',
  dangerLight: '#FDECEB',
  headerBg: '#081F4D',
  headerAccent: '#009FE3',
  brandTurquoise: '#009FE3',
  brandTurquoiseLight: '#E0F4FC',
  brandTurquoiseSoft: '#EBF7FD',
  backgroundAlt: '#EBF0F5',
  surfaceSubtle: '#F8FAFC',
  borderLight: '#EDF2F7',
  divider: '#E2E8F0',
  textPrimary: '#081F4D',
  textSecondary: '#64748B',
  textPlaceholder: '#64748B',
  textInverse: '#FFFFFF',
  income: '#16803C',
  incomeBg: '#E8F5EE',
  expense: '#B42318',
  expenseDark: '#912018',
  expenseText: '#B42318',
  expenseBg: '#FDECEB',
  warningDark: '#7E4800',
  warningBg: '#FEF6E7',
  primaryBlue: '#009FE3',
  primaryBlueDark: '#081F4D',
  primaryBlueBg: '#E0F4FC',
  pinkHighlight: '#009FE3',
  pinkHighlightBg: '#E0F4FC',
  primaryDark: '#04102A',
  primaryLight: '#E0F4FC',
  accentLight: '#E0F4FC',
  secondary: '#0B57A4',
  secondaryLight: '#E6EFF7',
  highlightLight: '#FEF8E7',
  overlay: 'rgba(8, 31, 77, 0.55)',
});

export const darkPalette: ColorPalette = Object.freeze({
  primary: '#38BDF8',
  primaryMedium: '#0B57A4',
  accent: '#009FE3',
  highlight: '#FDB913',
  background: '#0F172A',
  surface: '#1E293B',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#334155',
  success: '#22C55E',
  successLight: 'rgba(34, 197, 94, 0.18)',
  warning: '#F59E0B',
  warningLight: 'rgba(245, 158, 11, 0.18)',
  danger: '#EF4444',
  dangerLight: 'rgba(239, 68, 68, 0.18)',
  headerBg: '#0B132B',
  headerAccent: '#009FE3',
  brandTurquoise: '#009FE3',
  brandTurquoiseLight: '#1E3A5F',
  brandTurquoiseSoft: '#132238',
  backgroundAlt: '#162238',
  surfaceSubtle: '#1E293B',
  borderLight: '#334155',
  divider: '#334155',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textPlaceholder: '#94A3B8',
  textInverse: '#081F4D',
  income: '#22C55E',
  incomeBg: 'rgba(34, 197, 94, 0.18)',
  expense: '#EF4444',
  expenseDark: '#DC2626',
  expenseText: '#EF4444',
  expenseBg: 'rgba(239, 68, 68, 0.18)',
  warningDark: '#D97706',
  warningBg: 'rgba(245, 158, 11, 0.18)',
  primaryBlue: '#38BDF8',
  primaryBlueDark: '#0B132B',
  primaryBlueBg: '#1E3A5F',
  pinkHighlight: '#009FE3',
  pinkHighlightBg: '#1E3A5F',
  primaryDark: '#0B132B',
  primaryLight: 'rgba(56, 189, 248, 0.18)',
  accentLight: 'rgba(0, 159, 227, 0.25)',
  secondary: '#38BDF8',
  secondaryLight: '#162238',
  highlightLight: 'rgba(253, 185, 19, 0.18)',
  overlay: 'rgba(0, 0, 0, 0.75)',
});

export const colors: ColorPalette = { ...lightPalette };
export type ThemeColors = ColorPalette;

export const headerTitleShadow: TextStyle = {
  textShadowColor: 'rgba(0, 0, 0, 0.28)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 2,
};

export const cardShadow = Platform.select({
  ios: { shadowColor: '#081F4D', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  android: { elevation: 2 },
  default: {},
});

export const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

export const typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
    mono: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  fontSize: { xs: 12, sm: 14, md: 16, lg: 18, xl: 20, xxl: 24, amountLg: 28, display: 32 },
  scale: {
    pageTitle: { fontSize: 30, fontWeight: '700' as TextStyle['fontWeight'] },
    sectionTitle: { fontSize: 22, fontWeight: '600' as TextStyle['fontWeight'] },
    cardTitle: { fontSize: 15, fontWeight: '600' as TextStyle['fontWeight'] },
    body: { fontSize: 16, fontWeight: '400' as TextStyle['fontWeight'] },
    caption: { fontSize: 13, fontWeight: '400' as TextStyle['fontWeight'] },
    button: { fontSize: 15, fontWeight: '600' as TextStyle['fontWeight'] },
    display: { fontSize: 32, fontWeight: '700' as TextStyle['fontWeight'] },
    heading1: { fontSize: 28, fontWeight: '700' as TextStyle['fontWeight'] },
    heading2: { fontSize: 22, fontWeight: '600' as TextStyle['fontWeight'] },
    heading3: { fontSize: 18, fontWeight: '600' as TextStyle['fontWeight'] },
    bodySmall: { fontSize: 14, fontWeight: '400' as TextStyle['fontWeight'] },
  },
  fontWeight: {
    regular: '400' as TextStyle['fontWeight'],
    medium: '500' as TextStyle['fontWeight'],
    semibold: '600' as TextStyle['fontWeight'],
    bold: '700' as TextStyle['fontWeight'],
    extrabold: '800' as TextStyle['fontWeight'],
  },
  lineHeight: { tight: 18, sm: 20, normal: 22, md: 24, relaxed: 26, title: 30, display: 38 },
  headerTitleShadow,
  tabularNums,
} as const;

export const spacing = {
  xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48,
  space1: 4, space2: 8, space3: 12, space4: 16, space6: 24, space8: 32, space12: 48,
} as const;

export const borderRadius = {
  sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, full: 999,
  radiusSmall: 6, radiusMedium: 10, radiusLarge: 14, radiusXLarge: 20, radiusFull: 999,
} as const;

export const radius = borderRadius;
export const MIN_TOUCH_TARGET = 44;
export const RECOMMENDED_TOUCH_TARGET = 48;

export const motion = {
  duration: { fast: 150, normal: 240, emphasis: 400, entrance: 300, stagger: 60 },
  easing: {
    standard: Easing.bezier(0.25, 0.1, 0.25, 1),
    decelerate: Easing.out(Easing.cubic),
    accelerate: Easing.in(Easing.cubic),
    emphasized: Easing.bezier(0.2, 0.0, 0, 1.0),
  },
  distance: { subtle: 6, entrance: 10, modal: 16 },
  scale: { pressedButton: 0.97, pressedCard: 0.985, normal: 1 },
} as const;

export function useReducedMotionPreference(): boolean {
  const reanimatedReducedMotion = useReducedMotion();
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((en) => { if (mounted) setSystemReducedMotion(en); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (en) => { if (mounted) setSystemReducedMotion(en); });
    return () => { mounted = false; sub?.remove(); };
  }, []);

  return Boolean(reanimatedReducedMotion || systemReducedMotion);
}

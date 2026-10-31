import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, TextStyle } from 'react-native';
import { Easing, useReducedMotion } from 'react-native-reanimated';

/* ══════════════════════════════════════════════════════════════════════════════
   1. CORES & PALETAS (DESIGN.md)
   ══════════════════════════════════════════════════════════════════════════════ */
export const lightPalette = {
  // Paleta Oficial nexo — Modo Claro
  primary: '#081F4D', // Azul-marinho profundo oficial — Navegação, cabeçalhos, títulos principais
  primaryMedium: '#0B57A4', // Azul médio vibrante
  accent: '#009FE3', // Azul-ciano vibrante oficial — Ações primárias, links, abas ativas, FAB (+)
  highlight: '#FDB913', // color-highlight — Destaques pontuais, metas, selos
  background: '#F4F7FA', // color-background — Fundo geral de todas as telas
  surface: '#FFFFFF', // color-surface — Cartões, formulários, modais e áreas de conteúdo
  text: '#081F4D', // color-text — Texto principal e valores neutros
  textMuted: '#64748B', // color-text-muted — Texto secundário e metadados
  border: '#E2E8F0', // color-border — Bordas, divisores e contornos
  success: '#16803C', // color-success — Receitas, confirmações e estados positivos
  successLight: '#E8F5EE', // Superfície suave positiva
  warning: '#A15C00', // color-warning — Alertas e atenção necessária (>= 80% do orçamento)
  warningLight: '#FEF6E7', // Superfície suave de aviso
  danger: '#B42318', // color-danger — Despesas, erros e estouro (> 100% do orçamento)
  dangerLight: '#FDECEB', // Superfície suave de perigo/despesa

  // Cabeçalho Global e Identidade Visual Nexo
  headerBg: '#081F4D',
  headerAccent: '#009FE3',
  brandTurquoise: '#009FE3',
  brandTurquoiseLight: '#E0F4FC',
  brandTurquoiseSoft: '#EBF7FD',

  // Superfícies e Fundos Auxiliares
  backgroundAlt: '#EBF0F5',
  surfaceSubtle: '#F8FAFC',
  borderLight: '#EDF2F7',
  divider: '#E2E8F0',

  // Tipografia (Alto Contraste WCAG 2.2 AA)
  textPrimary: '#081F4D',
  textSecondary: '#64748B',
  textPlaceholder: '#64748B',
  textInverse: '#FFFFFF',

  // Semânticas Financeiras e Feedback
  income: '#16803C',
  incomeBg: '#E8F5EE',
  expense: '#B42318',
  expenseDark: '#912018',
  expenseText: '#B42318',
  expenseBg: '#FDECEB',
  warningDark: '#7E4800',
  warningBg: '#FEF6E7',

  // Ações Primárias e Destaques
  primaryBlue: '#009FE3',
  primaryBlueDark: '#081F4D',
  primaryBlueBg: '#E0F4FC',
  pinkHighlight: '#009FE3',
  pinkHighlightBg: '#E0F4FC',

  // Aliases semânticos
  primaryDark: '#04102A',
  primaryLight: '#E0F4FC',
  accentLight: '#E0F4FC',
  secondary: '#0B57A4',
  secondaryLight: '#E6EFF7',
  highlightLight: '#FEF8E7',

  // Backdrop translúcido de modais
  overlay: 'rgba(8, 31, 77, 0.55)',
};

export const darkPalette: typeof lightPalette = {
  // Paleta Oficial nexo — Modo Escuro (Noturno)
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

  // Cabeçalho Global e Identidade Visual Nexo
  headerBg: '#0B132B',
  headerAccent: '#009FE3',
  brandTurquoise: '#009FE3',
  brandTurquoiseLight: '#1E3A5F',
  brandTurquoiseSoft: '#132238',

  // Superfícies e Fundos Auxiliares
  backgroundAlt: '#162238',
  surfaceSubtle: '#243248',
  borderLight: '#334155',
  divider: '#334155',

  // Tipografia (Alto Contraste WCAG 2.2 AA)
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textPlaceholder: '#94A3B8',
  textInverse: '#FFFFFF',

  // Semânticas Financeiras e Feedback
  income: '#22C55E',
  incomeBg: 'rgba(34, 197, 94, 0.18)',
  expense: '#EF4444',
  expenseDark: '#F87171',
  expenseText: '#EF4444',
  expenseBg: 'rgba(239, 68, 68, 0.18)',
  warningDark: '#FBBF24',
  warningBg: 'rgba(245, 158, 11, 0.18)',

  // Ações Primárias e Destaques
  primaryBlue: '#009FE3',
  primaryBlueDark: '#38BDF8',
  primaryBlueBg: 'rgba(0, 159, 227, 0.18)',
  pinkHighlight: '#009FE3',
  pinkHighlightBg: 'rgba(0, 159, 227, 0.18)',

  // Aliases semânticos
  primaryDark: '#04102A',
  primaryLight: 'rgba(0, 159, 227, 0.22)',
  accentLight: 'rgba(0, 159, 227, 0.22)',
  secondary: '#38BDF8',
  secondaryLight: '#1E3A5F',
  highlightLight: '#3D3110',

  // Backdrop translúcido de modais
  overlay: 'rgba(0, 0, 0, 0.75)',
};

export type ColorPalette = typeof lightPalette;
export type ThemeColors = ColorPalette;
export type ColorToken = keyof ColorPalette;

export const colors: ColorPalette = { ...lightPalette };

/* ══════════════════════════════════════════════════════════════════════════════
   2. TIPOGRAFIA (DESIGN.md)
   ══════════════════════════════════════════════════════════════════════════════ */
export const fontFamilies = {
  titleSemiBold: Platform.select({
    ios: 'Montserrat-SemiBold',
    android: 'Montserrat_600SemiBold',
    default: 'System',
  }),
  titleBold: Platform.select({
    ios: 'Montserrat-Bold',
    android: 'Montserrat_700Bold',
    default: 'System',
  }),
  bodyRegular: Platform.select({
    ios: 'Roboto-Regular',
    android: 'Roboto_400Regular',
    default: 'System',
  }),
  bodyMedium: Platform.select({
    ios: 'Roboto-Medium',
    android: 'Roboto_500Medium',
    default: 'System',
  }),
};

export const tabularNums: Pick<TextStyle, 'fontVariant'> = {
  fontVariant: ['tabular-nums'],
};

export const headerTitleShadow: Pick<
  TextStyle,
  'textShadowColor' | 'textShadowOffset' | 'textShadowRadius'
> = {
  textShadowColor: 'rgba(0, 0, 0, 0.35)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 3,
};

export const typography = {
  fontFamily: {
    regular: fontFamilies.bodyRegular,
    medium: fontFamilies.bodyMedium,
    semibold: fontFamilies.titleSemiBold,
    bold: fontFamilies.titleBold,
    titleSemiBold: fontFamilies.titleSemiBold,
    titleBold: fontFamilies.titleBold,
    bodyRegular: fontFamilies.bodyRegular,
    bodyMedium: fontFamilies.bodyMedium,
  },
  fontSize: {
    xxs: 10,
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    amountLg: 28,
    display: 32,
  },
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
  lineHeight: {
    tight: 18,
    sm: 20,
    normal: 22,
    md: 24,
    relaxed: 26,
    title: 30,
    display: 38,
  },
  headerTitleShadow,
  tabularNums,
} as const;

/* ══════════════════════════════════════════════════════════════════════════════
   3. ESPAÇAMENTO & BORDAS (DESIGN.md)
   ══════════════════════════════════════════════════════════════════════════════ */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  space1: 4,
  space2: 8,
  space3: 12,
  space4: 16,
  space6: 24,
  space8: 32,
  space12: 48,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 999,
  radiusSmall: 6,
  radiusMedium: 10,
  radiusLarge: 14,
  radiusXLarge: 20,
  radiusFull: 999,
} as const;

export const radius = borderRadius;

export const MIN_TOUCH_TARGET = 44;
export const RECOMMENDED_TOUCH_TARGET = 48;

/* ══════════════════════════════════════════════════════════════════════════════
   4. ANIMAÇÕES & MOVIMENTO (DESIGN.md & Reanimated)
   ══════════════════════════════════════════════════════════════════════════════ */
export const motion = {
  duration: {
    fast: 150,
    normal: 240,
    emphasis: 400,
    entrance: 300,
    stagger: 60,
  },
  easing: {
    standard: Easing.bezier(0.25, 0.1, 0.25, 1),
    decelerate: Easing.out(Easing.cubic),
    accelerate: Easing.in(Easing.cubic),
    emphasized: Easing.bezier(0.2, 0.0, 0, 1.0),
  },
  distance: {
    subtle: 6,
    entrance: 10,
    modal: 16,
  },
  scale: {
    pressedButton: 0.97,
    pressedCard: 0.985,
    normal: 1,
  },
} as const;

export type MotionTokens = typeof motion;

export function useReducedMotionPreference(): boolean {
  const reanimatedReducedMotion = useReducedMotion();
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) {
          setSystemReducedMotion(enabled);
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        if (mounted) {
          setSystemReducedMotion(enabled);
        }
      },
    );

    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  return Boolean(reanimatedReducedMotion || systemReducedMotion);
}

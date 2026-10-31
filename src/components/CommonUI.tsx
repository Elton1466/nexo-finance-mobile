import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  Image,
  ImageStyle,
  InputAccessoryView,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import {
  borderRadius,
  colors as defaultColors,
  MIN_TOUCH_TARGET,
  motion,
  radius,
  spacing,
  typography,
  useReducedMotionPreference,
} from '../theme';
import { FeatherIconName, getCategoryById } from '../constants';
import ThemeContext, { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils/currency';
import { AppButton, KEYBOARD_DISMISS_ACCESSORY_ID } from './FormControls';

export { KEYBOARD_DISMISS_ACCESSORY_ID };

/* ══════════════════════════════════════════════════════════════════════════════
   1. APP CARD
   ══════════════════════════════════════════════════════════════════════════════ */

export interface AppCardProps extends ViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: keyof typeof spacing | number;
  elevated?: boolean;
}

export function AppCard({
  children,
  style,
  padding = 'lg',
  elevated = true,
  ...rest
}: AppCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const resolvedPadding = typeof padding === 'number' ? padding : spacing[padding];

  return (
    <View
      style={[
        cardStyles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.divider,
          padding: resolvedPadding,
        },
        elevated && cardStyles.elevated,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    width: 'auto',
    alignSelf: 'stretch',
  },
  elevated: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   2. CATEGORY BADGE
   ══════════════════════════════════════════════════════════════════════════════ */

export interface CategoryBadgeProps {
  categoryId: string;
  variant?: 'pill' | 'icon' | 'both';
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

export function CategoryBadge({
  categoryId,
  variant = 'pill',
  size = 'md',
  style,
}: CategoryBadgeProps): React.JSX.Element {
  const meta = getCategoryById(categoryId);
  const iconBoxSize = size === 'sm' ? 34 : 40;
  const iconSize = size === 'sm' ? 15 : 18;

  if (variant === 'icon') {
    return (
      <View
        style={[
          badgeStyles.iconSquare,
          {
            width: iconBoxSize,
            height: iconBoxSize,
            backgroundColor: meta.bgColor,
          },
          style,
        ]}
      >
        <Feather name={meta.iconName} size={iconSize} color={meta.color} />
      </View>
    );
  }

  if (variant === 'both') {
    return (
      <View style={[badgeStyles.bothRow, style]}>
        <View
          style={[
            badgeStyles.iconSquare,
            {
              width: iconBoxSize,
              height: iconBoxSize,
              backgroundColor: meta.bgColor,
            },
          ]}
        >
          <Feather name={meta.iconName} size={iconSize} color={meta.color} />
        </View>
        <View style={[badgeStyles.pill, { backgroundColor: meta.bgColor }]}>
          <Text style={[badgeStyles.pillText, { color: meta.color }]}>
            {meta.label}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[badgeStyles.pill, { backgroundColor: meta.bgColor }, style]}>
      <Feather
        name={meta.iconName}
        size={11}
        color={meta.color}
        style={badgeStyles.pillInlineIcon}
      />
      <Text style={[badgeStyles.pillText, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  bothRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconSquare: {
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  pillInlineIcon: {
    marginRight: 4,
  },
  pillText: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.xxs,
    fontWeight: typography.fontWeight.semibold,
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   3. SECTION HEADER
   ══════════════════════════════════════════════════════════════════════════════ */

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: FeatherIconName;
  iconColor?: string;
  iconBgColor?: string;
  rightAction?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  icon,
  iconColor,
  iconBgColor,
  rightAction,
  style,
}) => {
  const { colors, isDark } = useTheme();

  const defaultIconBg = isDark
    ? 'rgba(0, 159, 227, 0.2)'
    : colors.brandTurquoiseLight;
  const defaultIconColor = isDark ? colors.accent : colors.headerBg;

  return (
    <View style={[headerStyles.sectionHeaderRow, style]}>
      <View style={headerStyles.sectionTitleGroup}>
        {icon ? (
          <View
            style={[
              headerStyles.sectionIconCircle,
              { backgroundColor: iconBgColor || defaultIconBg },
            ]}
          >
            <Feather
              name={icon}
              size={16}
              color={iconColor || defaultIconColor}
            />
          </View>
        ) : null}
        <View style={headerStyles.textContainer}>
          <Text
            style={[headerStyles.sectionTitle, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[headerStyles.sectionSubtitle, { color: colors.textSecondary }]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction}
    </View>
  );
};

const headerStyles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    marginRight: spacing.sm,
  },
  sectionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flexShrink: 1,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  sectionSubtitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    marginTop: 2,
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   4. PROGRESS BAR
   ══════════════════════════════════════════════════════════════════════════════ */

export interface ProgressBarProps {
  current: number;
  target: number;
  barColor?: string;
  trackColor?: string;
  height?: number;
  showPercentageLabel?: boolean;
  mode?: 'budget' | 'goal';
  style?: StyleProp<ViewStyle>;
  duration?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  current,
  target,
  barColor,
  trackColor,
  height = 8,
  showPercentageLabel = true,
  mode = 'budget',
  style,
  duration = 450,
}) => {
  const { colors } = useTheme();
  const isReducedMotion = useReducedMotionPreference();
  const safeTarget = target > 0 ? target : 1;
  const safeCurrent = Math.max(0, current);

  const realPercentage = (safeCurrent / safeTarget) * 100;
  const roundedRealPercentage = Math.round(realPercentage);
  const visualTargetPercent = Math.min(Math.max(realPercentage, 0), 100);

  const progressShared = useSharedValue(isReducedMotion ? visualTargetPercent : 0);

  useEffect(() => {
    if (isReducedMotion) {
      progressShared.value = visualTargetPercent;
    } else {
      progressShared.value = withTiming(visualTargetPercent, {
        duration,
        easing: motion.easing.emphasized,
      });
    }
  }, [visualTargetPercent, isReducedMotion, duration, progressShared]);

  const animatedFillStyle = useAnimatedStyle(() => {
    return {
      width: `${progressShared.value}%`,
    };
  });

  const isOverBudget = mode === 'budget' && safeCurrent > safeTarget;
  const isWarningBudget =
    mode === 'budget' && !isOverBudget && realPercentage >= 80;
  const isGoalCompleted = mode === 'goal' && realPercentage >= 100;

  const resolvedBarColor = (() => {
    if (mode === 'goal') {
      return isGoalCompleted ? colors.income : (barColor || colors.highlight);
    }
    if (isOverBudget) {
      return colors.expense;
    }
    if (isWarningBudget) {
      return colors.warning;
    }
    return barColor || colors.accent;
  })();

  const getPercentageLabelText = (): string => {
    if (mode === 'goal') {
      return isGoalCompleted
        ? `${roundedRealPercentage}% concluída`
        : `${roundedRealPercentage}%`;
    }
    if (isOverBudget) {
      return `${roundedRealPercentage}% utilizado — Limite ultrapassado`;
    }
    if (isWarningBudget) {
      return `${roundedRealPercentage}% utilizado — Próximo ao limite`;
    }
    return `${roundedRealPercentage}% utilizado`;
  };

  return (
    <View style={[progressStyles.container, style]}>
      <View
        style={[
          progressStyles.track,
          {
            height,
            backgroundColor: trackColor || colors.divider,
          },
        ]}
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: roundedRealPercentage,
          text: getPercentageLabelText(),
        }}
      >
        <Animated.View
          style={[
            progressStyles.fill,
            {
              height,
              backgroundColor: resolvedBarColor,
            },
            animatedFillStyle,
          ]}
        />
      </View>

      {showPercentageLabel ? (
        <View style={progressStyles.statusRow}>
          {(isOverBudget || isWarningBudget) && (
            <Feather
              name="alert-triangle"
              size={12}
              color={resolvedBarColor}
              style={progressStyles.alertIcon}
            />
          )}
          <Text
            style={[
              progressStyles.statusText,
              {
                color:
                  isOverBudget || isWarningBudget || isGoalCompleted
                    ? resolvedBarColor
                    : colors.textSecondary,
                fontWeight: isOverBudget
                  ? typography.fontWeight.bold
                  : typography.fontWeight.semibold,
              },
            ]}
          >
            {getPercentageLabelText()}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export const AnimatedProgressBar = ProgressBar;

const progressStyles = StyleSheet.create({
  container: {
    width: '100%',
  },
  track: {
    width: '100%',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: borderRadius.full,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  alertIcon: {
    marginRight: 4,
  },
  statusText: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.xs,
    fontVariant: ['tabular-nums'],
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   5. EMPTY STATE
   ══════════════════════════════════════════════════════════════════════════════ */

export interface EmptyStateProps {
  iconName?: FeatherIconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  iconName = 'inbox',
  title,
  description,
  actionLabel,
  onActionPress,
  style,
}: EmptyStateProps): React.JSX.Element {
  const { colors, isDark } = useTheme();
  const isReducedMotion = useReducedMotionPreference();
  const hasAnimatedRef = useRef<boolean>(false);

  const opacity = useSharedValue(isReducedMotion ? 1 : 0);
  const translateY = useSharedValue(isReducedMotion ? 0 : motion.distance.subtle);

  useEffect(() => {
    if (isReducedMotion) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }

    if (!hasAnimatedRef.current) {
      hasAnimatedRef.current = true;
      opacity.value = withTiming(1, {
        duration: motion.duration.normal,
        easing: motion.easing.decelerate,
      });
      translateY.value = withTiming(0, {
        duration: motion.duration.normal,
        easing: motion.easing.decelerate,
      });
    }
  }, [isReducedMotion, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }],
    };
  });

  return (
    <Animated.View style={[emptyStyles.container, animatedStyle, style]}>
      <View
        style={[
          emptyStyles.iconWrapper,
          {
            backgroundColor: isDark
              ? 'rgba(0, 159, 227, 0.2)'
              : colors.brandTurquoiseLight,
          },
        ]}
      >
        <Feather
          name={iconName}
          size={24}
          color={isDark ? colors.accent : colors.headerBg}
        />
      </View>

      <Text style={[emptyStyles.title, { color: colors.textPrimary }]}>{title}</Text>

      {description ? (
        <Text style={[emptyStyles.description, { color: colors.textSecondary }]}>
          {description}
        </Text>
      ) : null}

      {actionLabel && onActionPress ? (
        <View style={emptyStyles.actionWrapper}>
          <AppButton
            title={actionLabel}
            onPress={onActionPress}
            fullWidth={false}
          />
        </View>
      ) : null}
    </Animated.View>
  );
}

const emptyStyles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    textAlign: 'center',
  },
  description: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    color: defaultColors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: typography.lineHeight.tight,
  },
  actionWrapper: {
    marginTop: spacing.md,
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   6. ANIMATED VALUE
   ══════════════════════════════════════════════════════════════════════════════ */

export interface AnimatedValueProps {
  value: number;
  hidden?: boolean;
  hideValues?: boolean;
  hiddenPlaceholder?: string;
  formatter?: (val: number) => string;
  duration?: number;
  prefix?: string;
  suffix?: string;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const AnimatedValue: React.FC<AnimatedValueProps> = ({
  value,
  hidden = false,
  hideValues = false,
  hiddenPlaceholder = 'R$ ••••',
  formatter = formatCurrency,
  duration = motion.duration.emphasis,
  prefix = '',
  suffix = '',
  style,
  accessibilityLabel,
}) => {
  const isReducedMotion = useReducedMotionPreference();
  const effectiveHidden = hidden || hideValues;
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(value);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = prevValueRef.current;
    const endVal = value;
    prevValueRef.current = value;

    if (startVal === endVal || isReducedMotion || effectiveHidden) {
      setDisplayValue(endVal);
      return;
    }

    const startTime = Date.now();
    const diff = endVal - startVal;

    const tick = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);

      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startVal + diff * easeProgress;

      setDisplayValue(current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayValue(endVal);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [value, duration, isReducedMotion, effectiveHidden]);

  if (effectiveHidden) {
    return (
      <Text
        style={style}
        accessibilityLabel={accessibilityLabel ?? 'Valor oculto'}
        accessibilityRole="text"
      >
        {hiddenPlaceholder}
      </Text>
    );
  }

  const formattedText = `${prefix}${formatter(displayValue)}${suffix}`;
  const finalAccessibleText = `${prefix}${formatter(value)}${suffix}`;

  return (
    <Text
      style={style}
      accessibilityLabel={accessibilityLabel ?? finalAccessibleText}
      accessibilityRole="text"
    >
      {formattedText}
    </Text>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   7. KEYBOARD DONE ACCESSORY
   ══════════════════════════════════════════════════════════════════════════════ */

export interface KeyboardDoneAccessoryProps {
  nativeID?: string;
  label?: string;
  onPress?: () => void;
}

export const KeyboardDoneAccessory: React.FC<KeyboardDoneAccessoryProps> = ({
  nativeID = KEYBOARD_DISMISS_ACCESSORY_ID,
  label = 'Concluído',
  onPress,
}) => {
  const { isDark } = useTheme();

  if (Platform.OS !== 'ios') {
    return null;
  }

  const handleDismiss = () => {
    if (onPress) {
      onPress();
    } else {
      Keyboard.dismiss();
    }
  };

  return (
    <InputAccessoryView nativeID={nativeID}>
      <View
        style={[
          accessoryStyles.accessoryBar,
          {
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            borderTopColor: isDark ? '#334155' : '#E2E8F0',
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleDismiss}
          style={accessoryStyles.doneButton}
          accessibilityRole="button"
          accessibilityLabel="Concluir e fechar teclado"
          hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}
        >
          <Text style={accessoryStyles.doneButtonText}>{label}</Text>
        </TouchableOpacity>
      </View>
    </InputAccessoryView>
  );
};

const accessoryStyles = StyleSheet.create({
  accessoryBar: {
    height: 44,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  doneButton: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    fontSize: 16,
    color: '#18A4E0',
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   8. NEXO LOGO
   ══════════════════════════════════════════════════════════════════════════════ */

export type NexoLogoVariant = 'icon' | 'full';

export interface NexoLogoProps {
  variant?: NexoLogoVariant;
  size?: number;
  width?: number;
  height?: number;
  style?: StyleProp<ViewStyle | ImageStyle>;
  accessibilityLabel?: string;
  forceTheme?: 'light' | 'dark';
}

const NEXO_ICON_LIGHT_PNG = require('../../assets/images/nexo-icon-transparent-light.png');
const NEXO_ICON_DARK_PNG = require('../../assets/images/nexo-icon-transparent-dark.png');
const NEXO_LOGO_LIGHT_PNG = require('../../assets/images/nexo-logo-transparent-light.png');
const NEXO_LOGO_DARK_PNG = require('../../assets/images/nexo-logo-transparent-dark.png');

export const NexoLogo: React.FC<NexoLogoProps> = ({
  variant = 'full',
  size,
  width,
  height,
  style,
  accessibilityLabel,
  forceTheme,
}) => {
  const themeContext = useContext(ThemeContext);
  const isDark = forceTheme
    ? forceTheme === 'dark'
    : (themeContext?.isDark ?? false);

  const isIcon = variant === 'icon';

  const defaultSize = isIcon ? (size ?? 28) : (size ?? 180);
  const targetWidth = width ?? defaultSize;
  const targetHeight =
    height ?? (isIcon ? (size ?? 28) : Math.round(targetWidth * 0.8));

  const imageSource = isIcon
    ? isDark
      ? NEXO_ICON_DARK_PNG
      : NEXO_ICON_LIGHT_PNG
    : isDark
      ? NEXO_LOGO_DARK_PNG
      : NEXO_LOGO_LIGHT_PNG;

  const defaultLabel = isIcon
    ? 'Símbolo nexo'
    : 'Logo nexo — Controle Financeiro Pessoal';

  return (
    <View
      accessible={true}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel || defaultLabel}
      style={[
        logoStyles.container,
        { width: targetWidth, height: targetHeight, backgroundColor: 'transparent' },
        style as StyleProp<ViewStyle>,
      ]}
    >
      <Image
        source={imageSource}
        style={{
          width: targetWidth,
          height: targetHeight,
        }}
        resizeMode="contain"
      />
    </View>
  );
};

const logoStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   9. USER INITIALS AVATAR
   ══════════════════════════════════════════════════════════════════════════════ */

export function getUserInitials(name?: string | null): string {
  if (!name || typeof name !== 'string') {
    return 'US';
  }

  const cleanName = name.trim().replace(/\s+/g, ' ');
  if (!cleanName) {
    return 'US';
  }

  const parts = cleanName.split(' ');
  if (parts.length >= 2) {
    const firstInitial = parts[0].charAt(0).toUpperCase();
    const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
    return `${firstInitial}${lastInitial}`;
  }

  if (parts[0].length >= 2) {
    return parts[0].substring(0, 2).toUpperCase();
  }

  return parts[0].charAt(0).toUpperCase();
}

export type UserInitialsAvatarTone = 'header' | 'light' | 'brand';

export interface UserInitialsAvatarProps {
  name?: string | null;
  size?: number;
  tone?: UserInitialsAvatarTone;
  backgroundColor?: string;
  textColor?: string;
  borderWidth?: number;
  borderColor?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const UserInitialsAvatar: React.FC<UserInitialsAvatarProps> = ({
  name,
  size = 44,
  tone = 'header',
  backgroundColor,
  textColor,
  borderWidth,
  borderColor,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const initials = getUserInitials(name);
  const fontSize = Math.max(12, Math.round(size * 0.4));

  const resolvedBgColor = (() => {
    if (backgroundColor) return backgroundColor;
    if (tone === 'header') return colors.accent;
    if (tone === 'brand') return colors.primary;
    return colors.primaryLight;
  })();

  const resolvedBorderColor = (() => {
    if (borderColor) return borderColor;
    if (tone === 'header') return '#FFFFFF';
    if (tone === 'brand') return colors.accent;
    return colors.border;
  })();

  const resolvedTextColor = (() => {
    if (textColor) return textColor;
    if (tone === 'header' || tone === 'brand') return '#FFFFFF';
    return colors.primary;
  })();

  const resolvedBorderWidth = borderWidth ?? 1.5;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={
        accessibilityLabel ?? `Avatar com as iniciais ${initials} de ${name || 'usuário'}`
      }
      style={[
        avatarStyles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: resolvedBgColor,
          borderColor: resolvedBorderColor,
          borderWidth: resolvedBorderWidth,
        },
        style,
      ]}
    >
      <Text
        style={[
          avatarStyles.text,
          {
            fontSize,
            lineHeight: Math.round(fontSize * 1.2),
            color: resolvedTextColor,
          },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {initials}
      </Text>
    </View>
  );
};

const avatarStyles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   10. CONFIRM DIALOG
   ══════════════════════════════════════════════════════════════════════════════ */

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  iconName?: FeatherIconName;
  variant?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  description,
  confirmLabel = 'Sim, Excluir',
  cancelLabel = 'Cancelar',
  iconName = 'trash-2',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): React.JSX.Element {
  const { colors, isDark } = useTheme();

  const isDanger = variant === 'danger';
  const iconColor = isDanger ? colors.expense : (isDark ? colors.accent : colors.headerBg);
  const iconBg = isDanger
    ? (isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg)
    : (isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={dialogStyles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View
          style={[
            dialogStyles.dialogCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderLight,
              borderWidth: 1,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar janela de confirmação"
            onPress={onCancel}
            disabled={loading}
            style={[dialogStyles.closeIconButton, { backgroundColor: colors.surfaceSubtle }]}
          >
            <Feather name="x" size={18} color={colors.textSecondary} />
          </Pressable>

          <View style={[dialogStyles.iconCircle, { backgroundColor: iconBg }]}>
            <Feather name={iconName} size={24} color={iconColor} />
          </View>

          <Text style={[dialogStyles.title, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={[dialogStyles.description, { color: colors.textSecondary }]}>{description}</Text>

          <View style={dialogStyles.actionsRow}>
            <View style={dialogStyles.buttonCell}>
              <AppButton
                title={cancelLabel}
                variant="outline"
                onPress={onCancel}
                disabled={loading}
              />
            </View>
            <View style={dialogStyles.buttonCell}>
              <AppButton
                title={confirmLabel}
                variant={isDanger ? 'danger' : 'primary'}
                onPress={onConfirm}
                loading={loading}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const dialogStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: defaultColors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  closeIconButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
    lineHeight: typography.lineHeight.normal,
    marginBottom: spacing.xl,
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: spacing.md,
  },
  buttonCell: {
    flex: 1,
  },
});

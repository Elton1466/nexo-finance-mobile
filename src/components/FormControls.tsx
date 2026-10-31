import React, { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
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
  spacing,
  typography,
  useReducedMotionPreference,
} from '../theme';
import { FeatherIconName } from '../constants';
import ThemeContext from '../contexts/ThemeContext';

export const KEYBOARD_DISMISS_ACCESSORY_ID = 'dismissKeyboard';

/* ══════════════════════════════════════════════════════════════════════════════
   1. APP BUTTON
   ══════════════════════════════════════════════════════════════════════════════ */

export type AppButtonVariant = 'primary' | 'danger' | 'outline' | 'ghost';
export type AppButtonTone = 'accent' | 'primary' | 'navy' | 'teal' | 'blue' | 'green';

export interface AppButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: AppButtonVariant;
  tone?: AppButtonTone;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: FeatherIconName;
  rightIcon?: FeatherIconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AppButton({
  title,
  variant = 'primary',
  tone = 'accent',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = true,
  style,
  textStyle,
  accessibilityLabel,
  onPressIn,
  onPressOut,
  ...rest
}: AppButtonProps): React.JSX.Element {
  const themeContext = useContext(ThemeContext);
  const colors = themeContext?.colors ?? defaultColors;
  const isDark = themeContext?.isDark ?? false;

  const isReducedMotion = useReducedMotionPreference();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const isDisabled = disabled || loading;

  const handlePressIn: PressableProps['onPressIn'] = (e) => {
    if (!isDisabled) {
      if (!isReducedMotion) {
        scale.value = withTiming(motion.scale.pressedButton, {
          duration: motion.duration.fast,
          easing: motion.easing.standard,
        });
      }
      opacity.value = withTiming(0.9, {
        duration: motion.duration.fast,
        easing: motion.easing.standard,
      });
    }
    onPressIn?.(e);
  };

  const handlePressOut: PressableProps['onPressOut'] = (e) => {
    if (!isDisabled) {
      if (!isReducedMotion) {
        scale.value = withTiming(1, {
          duration: motion.duration.fast,
          easing: motion.easing.standard,
        });
      }
      opacity.value = withTiming(1, {
        duration: motion.duration.fast,
        easing: motion.easing.standard,
      });
    }
    onPressOut?.(e);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: isDisabled ? 0.5 : opacity.value,
    };
  });

  const getPrimaryBgColor = (): string => {
    if (tone === 'navy' || tone === 'primary') return colors.primary;
    if (tone === 'green') return colors.income;
    return colors.accent;
  };

  const getContainerVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'danger':
        return {
          backgroundColor: colors.expense,
          borderColor: colors.expense,
          borderWidth: 1,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderColor:
            tone === 'navy' || tone === 'primary'
              ? isDark
                ? colors.accent
                : colors.primary
              : colors.borderLight,
          borderWidth: 1.5,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
        };
      case 'primary':
      default:
        return {
          backgroundColor: getPrimaryBgColor(),
          borderColor: getPrimaryBgColor(),
          borderWidth: 1,
        };
    }
  };

  const getTextColor = (): string => {
    if (variant === 'danger') {
      return '#FFFFFF';
    }
    if (variant === 'primary') {
      if (isDark) {
        if (tone === 'green') return '#FFFFFF';
        return '#081F4D';
      }
      return colors.textInverse;
    }
    if (variant === 'outline') {
      if (tone === 'navy' || tone === 'primary') return isDark ? colors.accent : colors.primary;
      if (tone === 'accent' || tone === 'teal' || tone === 'blue') return colors.accent;
      return colors.textPrimary;
    }
    return colors.textSecondary;
  };

  const textColor = getTextColor();

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        buttonStyles.base,
        fullWidth && buttonStyles.fullWidth,
        getContainerVariantStyle(),
        animatedStyle,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={buttonStyles.contentRow}>
          {leftIcon ? (
            <Feather
              name={leftIcon}
              size={18}
              color={textColor}
              style={buttonStyles.leftIcon}
            />
          ) : null}
          <Text style={[buttonStyles.text, { color: textColor }, textStyle]}>
            {title}
          </Text>
          {rightIcon ? (
            <Feather
              name={rightIcon}
              size={18}
              color={textColor}
              style={buttonStyles.rightIcon}
            />
          ) : null}
        </View>
      )}
    </AnimatedPressable>
  );
}

const buttonStyles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  rightIcon: {
    marginLeft: spacing.sm,
  },
  text: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   2. APP INPUT
   ══════════════════════════════════════════════════════════════════════════════ */

export interface AppInputProps extends TextInputProps {
  label?: string;
  errorMessage?: string;
  leftIcon?: FeatherIconName;
  rightIcon?: FeatherIconName;
  onRightIconPress?: () => void;
  rightIconAccessibilityLabel?: string;
  isPassword?: boolean;
  prefixText?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppInput({
  label,
  errorMessage,
  leftIcon,
  rightIcon,
  onRightIconPress,
  rightIconAccessibilityLabel,
  isPassword = false,
  prefixText,
  containerStyle,
  style,
  onFocus,
  onBlur,
  secureTextEntry,
  ...rest
}: AppInputProps): React.JSX.Element {
  const themeContext = useContext(ThemeContext);
  const colors = themeContext?.colors ?? defaultColors;

  const [isFocused, setIsFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const hasError = Boolean(errorMessage);

  const effectiveRightIcon: FeatherIconName | undefined = isPassword
    ? passwordVisible
      ? 'eye-off'
      : 'eye'
    : rightIcon;

  const effectiveOnRightIconPress = isPassword
    ? () => setPasswordVisible((prev) => !prev)
    : onRightIconPress;

  const effectiveRightIconLabel = isPassword
    ? passwordVisible
      ? 'Ocultar senha'
      : 'Mostrar senha'
    : rightIconAccessibilityLabel;

  const effectiveSecureTextEntry = isPassword
    ? !passwordVisible
      : secureTextEntry;

  const isNumericOrDateKeyboard =
    rest.keyboardType === 'numeric' ||
    rest.keyboardType === 'decimal-pad' ||
    rest.keyboardType === 'number-pad' ||
    rest.keyboardType === 'phone-pad';

  const effectiveInputAccessoryViewID =
    rest.inputAccessoryViewID ??
    (isNumericOrDateKeyboard ? KEYBOARD_DISMISS_ACCESSORY_ID : undefined);

  return (
    <View style={[inputStyles.container, containerStyle]}>
      {label ? <Text style={[inputStyles.label, { color: colors.textPrimary }]}>{label}</Text> : null}

      <View
        style={[
          inputStyles.inputWrapper,
          {
            backgroundColor: colors.surfaceSubtle,
            borderColor: hasError
              ? colors.expense
              : isFocused
              ? colors.accent
              : colors.borderLight,
          },
          isFocused && {
            borderWidth: 2,
            backgroundColor: colors.surface,
          },
          hasError && inputStyles.inputWrapperError,
        ]}
      >
        {leftIcon ? (
          <Feather
            name={leftIcon}
            size={18}
            color={isFocused ? colors.accent : colors.textSecondary}
            style={inputStyles.leftIcon}
          />
        ) : null}

        {prefixText ? (
          <Text style={[inputStyles.prefixText, { color: colors.textSecondary }]}>{prefixText}</Text>
        ) : null}

        <TextInput
          placeholderTextColor={rest.placeholderTextColor ?? colors.textPlaceholder}
          style={[inputStyles.input, { color: colors.textPrimary }, style]}
          secureTextEntry={effectiveSecureTextEntry}
          inputAccessoryViewID={effectiveInputAccessoryViewID}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />

        {effectiveRightIcon ? (
          <Pressable
            onPress={effectiveOnRightIconPress}
            disabled={!effectiveOnRightIconPress}
            accessibilityRole={effectiveOnRightIconPress ? 'button' : 'image'}
            accessibilityLabel={effectiveRightIconLabel}
            hitSlop={8}
            style={inputStyles.rightIconButton}
          >
            <Feather
              name={effectiveRightIcon}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {hasError ? (
        <View style={inputStyles.errorRow}>
          <Feather
            name="alert-circle"
            size={14}
            color={colors.expense}
            style={inputStyles.errorIcon}
          />
          <Text style={[inputStyles.errorText, { color: colors.expense }]}>{errorMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}

const inputStyles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.xs + 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET + 4,
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
  },
  inputWrapperFocused: {
    borderWidth: 2,
  },
  inputWrapperError: {
    borderWidth: 1.5,
  },
  leftIcon: {
    marginRight: spacing.sm,
  },
  prefixText: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    marginRight: spacing.xs,
  },
  input: {
    flex: 1,
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.md,
    paddingVertical: spacing.sm + 2,
  },
  rightIconButton: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  errorIcon: {
    marginRight: spacing.xs,
  },
  errorText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
});

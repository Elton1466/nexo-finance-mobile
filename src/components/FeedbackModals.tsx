import React, { useEffect } from 'react';
import {
  DimensionValue,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, motion, radius, spacing, typography, useReducedMotionPreference } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import { FeatherIconName } from '../constants';

/* ══════════════════════════════════════════════════════════════════════════════
   1. MODAL BOTTOM SHEET
   ══════════════════════════════════════════════════════════════════════════════ */

export interface ModalBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: FeatherIconName;
  iconColor?: string;
  iconBgColor?: string;
  maxHeight?: DimensionValue;
  children: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  sheetStyle?: StyleProp<ViewStyle>;
}

export const ModalBottomSheet: React.FC<ModalBottomSheetProps> = ({
  visible,
  onClose,
  title,
  subtitle,
  icon,
  iconColor,
  iconBgColor,
  maxHeight = '92%',
  children,
  sheetStyle,
}) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={sheetStyles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={sheetStyles.backdrop}>
          <Pressable
            style={sheetStyles.backdropTouchable}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar modal ao tocar fora"
          />

          <View
            style={[
              sheetStyles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderLight,
                maxHeight: maxHeight,
                paddingBottom: Math.max(insets.bottom, 16) + spacing.md,
              },
              sheetStyle,
            ]}
          >
            <View style={sheetStyles.headerRow}>
              <View style={sheetStyles.titleGroup}>
                {icon ? (
                  <View
                    style={[
                      sheetStyles.iconBadge,
                      {
                        backgroundColor:
                          iconBgColor ||
                          (isDark
                            ? 'rgba(0, 159, 227, 0.2)'
                            : colors.brandTurquoiseLight),
                      },
                    ]}
                  >
                    <Feather
                      name={icon}
                      size={18}
                      color={
                        iconColor || (isDark ? colors.accent : colors.headerBg)
                      }
                    />
                  </View>
                ) : null}
                <View style={sheetStyles.titleTextWrapper}>
                  <Text
                    style={[sheetStyles.headerTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {title}
                  </Text>
                  {subtitle ? (
                    <Text
                      style={[
                        sheetStyles.headerSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {subtitle}
                    </Text>
                  ) : null}
                </View>
              </View>

              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Fechar modal"
                hitSlop={8}
                style={({ pressed }) => [
                  sheetStyles.closeIconButton,
                  { backgroundColor: colors.surfaceSubtle },
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Feather name="x" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            {children}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const sheetStyles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  backdropTouchable: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    borderTopWidth: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    marginRight: spacing.sm,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleTextWrapper: {
    flexShrink: 1,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  headerSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    marginTop: 2,
  },
  closeIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/* ══════════════════════════════════════════════════════════════════════════════
   2. SUCCESS FEEDBACK
   ══════════════════════════════════════════════════════════════════════════════ */

export interface SuccessFeedbackProps {
  visible: boolean;
  message?: string;
  onDismiss?: () => void;
}

export const SuccessFeedback: React.FC<SuccessFeedbackProps> = ({
  visible,
  message = 'Despesa registrada com sucesso!',
  onDismiss,
}) => {
  const { colors, isDark } = useTheme();
  const isReducedMotion = useReducedMotionPreference();
  const scale = useSharedValue(isReducedMotion ? 1 : 0.88);
  const opacity = useSharedValue(isReducedMotion ? 1 : 0);

  useEffect(() => {
    if (visible) {
      if (isReducedMotion) {
        scale.value = 1;
        opacity.value = 1;
      } else {
        scale.value = 0.88;
        opacity.value = 0;
        scale.value = withTiming(1, {
          duration: motion.duration.normal,
          easing: motion.easing.decelerate,
        });
        opacity.value = withTiming(1, {
          duration: motion.duration.fast,
          easing: motion.easing.decelerate,
        });
      }
    }
  }, [visible, isReducedMotion, scale, opacity]);

  const animatedCardStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ scale: scale.value }],
    };
  });

  if (!visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
    >
      <Pressable
        style={feedbackStyles.overlay}
        onPress={onDismiss}
        accessibilityRole="alert"
        accessibilityLiveRegion="assertive"
        accessibilityLabel={message}
      >
        <Animated.View
          style={[
            feedbackStyles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderLight,
            },
            animatedCardStyle,
          ]}
        >
          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Fechar aviso de sucesso"
            style={[feedbackStyles.closeIconButton, { backgroundColor: colors.surfaceSubtle }]}
          >
            <Feather name="x" size={18} color={colors.textSecondary} />
          </Pressable>

          <View style={[feedbackStyles.checkCircle, { backgroundColor: colors.income }]}>
            <Feather name="check" size={44} color={isDark ? '#081F4D' : colors.textInverse} />
          </View>
          <Text style={[feedbackStyles.title, { color: colors.textPrimary }]}>{message}</Text>
          <Text style={[feedbackStyles.subtitle, { color: colors.textSecondary }]}>Toque para fechar</Text>

          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            style={[feedbackStyles.dismissButton, { backgroundColor: colors.surfaceSubtle }]}
          >
            <Text style={[feedbackStyles.dismissButtonText, { color: colors.textSecondary }]}>Fechar</Text>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const feedbackStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    borderRadius: radius.xl,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    maxWidth: 320,
    width: '100%',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.14,
        shadowRadius: 24,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  closeIconButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 14,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  dismissButton: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  dismissButtonText: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
});

import React from 'react';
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
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, spacing, typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import { FeatherIconName } from '../constants';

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

/**
 * Contêiner Modal Bottom Sheet padronizado para o aplicativo Nexo.
 * Encapsula o backdrop escuro com toque externo para fechar, KeyboardAvoidingView,
 * cabeçalho acessível com título, ícone e botão "X", respeitando as insets seguras.
 */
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
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={styles.backdropTouchable}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar modal ao tocar fora"
          />

          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderLight,
                maxHeight: maxHeight,
                paddingBottom: Math.max(insets.bottom, 16) + spacing.md,
              },
              sheetStyle,
            ]}
          >
            {/* Cabeçalho Padronizado */}
            <View style={styles.headerRow}>
              <View style={styles.titleGroup}>
                {icon ? (
                  <View
                    style={[
                      styles.iconBadge,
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
                <View style={styles.titleTextWrapper}>
                  <Text
                    style={[styles.headerTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {title}
                  </Text>
                  {subtitle ? (
                    <Text
                      style={[
                        styles.headerSubtitle,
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
                  styles.closeIconButton,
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

const styles = StyleSheet.create({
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

export default ModalBottomSheet;

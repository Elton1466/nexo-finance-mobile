import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { spacing, typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import { FeatherIconName } from '../constants';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: FeatherIconName;
  iconColor?: string;
  iconBgColor?: string;
  rightAction?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Componente puro de Cabeçalho de Seção (usado dentro de AppCards e blocos da tela).
 * Padroniza o ícone circular, tipografia, espaçamento e suporte a tema claro/escuro.
 */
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
    <View style={[styles.sectionHeaderRow, style]}>
      <View style={styles.sectionTitleGroup}>
        {icon ? (
          <View
            style={[
              styles.sectionIconCircle,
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
        <View style={styles.textContainer}>
          <Text
            style={[styles.sectionTitle, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[styles.sectionSubtitle, { color: colors.textSecondary }]}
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

const styles = StyleSheet.create({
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

export default SectionHeader;

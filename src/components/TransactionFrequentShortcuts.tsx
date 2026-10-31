import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../theme';
import { borderRadius, colors as defaultColors, spacing, typography } from '../theme';
import { formatCurrency } from '../utils/currency';
import type { CategoryId, TransactionType } from '../models';

export interface QuickFrequentPreset {
  id: string;
  title: string;
  amount: number;
  categoryId: CategoryId;
  type: TransactionType;
}

export interface TransactionFrequentShortcutsProps {
  shortcuts: readonly QuickFrequentPreset[];
  onApplyShortcut: (shortcut: QuickFrequentPreset) => void;
  colors: ThemeColors;
  isDark: boolean;
}

export const TransactionFrequentShortcuts: React.FC<TransactionFrequentShortcutsProps> = ({
  shortcuts,
  onApplyShortcut,
  colors,
  isDark,
}) => {
  return (
    <View style={styles.sectionBlock}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
        Preenchimento Rápido (Frequentes)
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.frequentRow}
      >
        {shortcuts.map((shortcut) => (
          <Pressable
            key={shortcut.id}
            onPress={() => onApplyShortcut(shortcut)}
            accessibilityRole="button"
            accessibilityLabel={`Preencher ${shortcut.title} ${formatCurrency(
              shortcut.amount,
            )}`}
            style={({ pressed }) => [
              styles.frequentChip,
              {
                backgroundColor: isDark
                  ? 'rgba(0, 159, 227, 0.2)'
                  : colors.accentLight,
                borderColor: isDark ? colors.accent : colors.accent,
              },
              pressed && { opacity: 0.75 },
            ]}
          >
            <Feather
              name="zap"
              size={12}
              color={isDark ? colors.accent : colors.primary}
            />
            <Text
              style={[
                styles.frequentChipText,
                { color: isDark ? colors.accent : colors.primary },
              ]}
            >
              {shortcut.title} • {formatCurrency(shortcut.amount)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionBlock: {
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: defaultColors.textSecondary,
    marginBottom: spacing.sm,
  },
  frequentRow: {
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  frequentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: defaultColors.accentLight,
    borderWidth: 1,
    borderColor: defaultColors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: borderRadius.full,
  },
  frequentChipText: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: defaultColors.primary,
    fontVariant: ['tabular-nums'],
  },
});


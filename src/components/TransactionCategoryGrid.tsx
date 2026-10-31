import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../theme';
import { borderRadius, colors as defaultColors, spacing, typography } from '../theme';
import { CATEGORIES } from '../constants';
import type { CategoryId } from '../models';

export interface TransactionCategoryGridProps {
  selectedCategory: CategoryId | null;
  onSelectCategory: (catId: CategoryId) => void;
  cardWidth: number;
  colors: ThemeColors;
  isDark: boolean;
}

export const TransactionCategoryGrid: React.FC<TransactionCategoryGridProps> = ({
  selectedCategory,
  onSelectCategory,
  cardWidth,
  colors,
  isDark,
}) => {
  return (
    <View style={styles.sectionBlock}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
        Categoria
      </Text>
      <View style={styles.categoryGrid}>
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const activeBgColor =
            cat.id === 'receita' ? colors.income : colors.accent;

          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelectCategory(cat.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Categoria ${cat.label}`}
              style={[
                styles.categoryCard,
                {
                  width: cardWidth,
                  backgroundColor: colors.surfaceSubtle,
                  borderColor: colors.borderLight,
                },
                isSelected && {
                  backgroundColor: activeBgColor,
                  borderColor: activeBgColor,
                },
              ]}
            >
              <Feather
                name={cat.iconName}
                size={22}
                color={
                  isSelected
                    ? cat.id === 'receita' && isDark
                      ? '#081F4D'
                      : colors.textInverse
                    : colors.textPrimary
                }
              />
              <Text
                style={[
                  styles.categoryCardLabel,
                  { color: colors.textSecondary },
                  isSelected && [
                    styles.categoryCardLabelSelected,
                    cat.id === 'receita' &&
                      isDark && { color: '#081F4D' },
                  ],
                ]}
                numberOfLines={1}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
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
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  categoryCard: {
    width: '31.5%',
    minHeight: 78,
    backgroundColor: defaultColors.surfaceSubtle,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: defaultColors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    gap: spacing.xs + 2,
  },
  categoryCardLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: defaultColors.textSecondary,
    textAlign: 'center',
  },
  categoryCardLabelSelected: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    color: defaultColors.textInverse,
  },
});


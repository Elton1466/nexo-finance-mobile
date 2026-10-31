import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../theme';
import { CATEGORIES } from '../constants';
import type { CategoryId } from '../models';
import { styles } from './TransactionModal.styles';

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

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { borderRadius, spacing, typography } from '../../theme';
import { ProgressBar } from '../../components/ProgressBar';
import { getCategoryById } from '../../constants';
import { formatCurrency } from '../../utils/currency';
import type { CategoryExpenseSummary } from '../../models';

export interface BudgetCategoryCardProps {
  item: CategoryExpenseSummary;
  isLast?: boolean;
  onPress: () => void;
  onAlertPress: () => void;
  colors: ThemeColors;
}

export const BudgetCategoryCard: React.FC<BudgetCategoryCardProps> = ({
  item,
  isLast = false,
  onPress,
  onAlertPress,
  colors,
}) => {
  const catMeta = getCategoryById(item.categoryId);
  const realPct = item.percentageOfLimit;
  const isOver = item.spent > item.limit && item.limit > 0;
  const isWarning = realPct >= 80 && !isOver;
  const showAlertIcon = isOver || isWarning;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Orçamento de ${catMeta.label}: gasto ${formatCurrency(
        item.spent,
      )} de ${formatCurrency(item.limit)}, ${Math.round(
        realPct,
      )}% utilizado. Toque para editar limite.`}
      style={({ pressed }) => [
        styles.budgetCategoryRow,
        !isLast && [
          styles.budgetCategoryBorder,
          { borderBottomColor: colors.borderLight },
        ],
        pressed && styles.budgetCategoryPressed,
      ]}
    >
      <View style={styles.budgetCategoryTop}>
        <View style={styles.budgetCategoryLeft}>
          <View
            style={[
              styles.catSmallIconCircle,
              { backgroundColor: catMeta.bgColor },
            ]}
          >
            <Feather
              name={catMeta.iconName}
              size={15}
              color={catMeta.color}
            />
          </View>
          <Text
            style={[
              styles.budgetCategoryLabel,
              { color: colors.textPrimary },
            ]}
          >
            {catMeta.label}
          </Text>
        </View>

        <View style={styles.budgetCategoryRight}>
          {showAlertIcon ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onAlertPress();
              }}
              accessibilityRole="button"
              accessibilityLabel={`Alerta de orçamento em ${catMeta.label}: ${Math.round(
                realPct,
              )}% atingido. Toque para ver orientação.`}
              hitSlop={10}
              style={[
                styles.warningInteractiveBadge,
                {
                  backgroundColor: isOver ? colors.expenseBg : colors.warningBg,
                },
              ]}
            >
              <Feather
                name="alert-circle"
                size={15}
                color={isOver ? colors.expense : colors.warningDark}
              />
            </Pressable>
          ) : null}

          <Text
            style={[
              styles.budgetCategorySpentText,
              { color: colors.textPrimary },
              isOver && { color: colors.expense },
              isWarning && { color: colors.warningDark },
            ]}
          >
            {formatCurrency(item.spent)}{' '}
            <Text
              style={[
                styles.budgetCategoryLimitText,
                { color: colors.textSecondary },
              ]}
            >
              / {formatCurrency(item.limit)}
            </Text>
          </Text>
        </View>
      </View>

      <ProgressBar
        current={item.spent}
        target={item.limit}
        mode="budget"
        barColor={catMeta.color}
        height={8}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  budgetCategoryRow: {
    paddingVertical: spacing.md,
  },
  budgetCategoryBorder: {
    borderBottomWidth: 1,
  },
  budgetCategoryPressed: {
    opacity: 0.8,
  },
  budgetCategoryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  budgetCategoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  catSmallIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetCategoryLabel: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  budgetCategoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  warningInteractiveBadge: {
    padding: 3,
    borderRadius: borderRadius.full,
  },
  budgetCategorySpentText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  budgetCategoryLimitText: {
    fontFamily: typography.fontFamily.regular,
  },
});


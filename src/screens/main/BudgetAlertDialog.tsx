import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { borderRadius, spacing, typography } from '../../theme';
import { AppButton } from '../../components/AppButton';
import { formatCurrency } from '../../utils/currency';
import type { CategoryExpenseSummary, CategoryId } from '../../models';

export interface BudgetAlertDialogProps {
  summary: CategoryExpenseSummary | null;
  onClose: () => void;
  onAdjustLimit: (categoryId: CategoryId) => void;
  colors: ThemeColors;
}

export const BudgetAlertDialog: React.FC<BudgetAlertDialogProps> = ({
  summary,
  onClose,
  onAdjustLimit,
  colors,
}) => {
  if (!summary) return null;

  return (
    <Modal
      visible={Boolean(summary)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.alertBackdrop}>
        <View style={[styles.alertDialog, { backgroundColor: colors.surface }]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar diagnóstico de orçamento"
            style={[
              styles.alertCloseBtn,
              { backgroundColor: colors.surfaceSubtle },
            ]}
          >
            <Feather name="x" size={18} color={colors.textSecondary} />
          </Pressable>

          <View
            style={[
              styles.alertIconCircle,
              {
                backgroundColor: summary.isOverLimit
                  ? colors.expenseBg
                  : colors.warningBg,
              },
            ]}
          >
            <Feather
              name="alert-triangle"
              size={28}
              color={summary.isOverLimit ? colors.expense : colors.warningDark}
            />
          </View>

          <Text style={[styles.alertTitle, { color: colors.textPrimary }]}>
            {summary.isOverLimit
              ? `Limite de ${summary.label} ultrapassado`
              : `Acompanhamento de ${summary.label}`}
          </Text>

          <Text style={[styles.alertMessage, { color: colors.textSecondary }]}>
            Você utilizou{' '}
            <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
              {Math.round(summary.percentageOfLimit ?? 0)}%
            </Text>{' '}
            do orçamento definido para a categoria{' '}
            <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
              {summary.label}
            </Text>{' '}
            neste mês.
          </Text>

          <View
            style={[
              styles.alertSummaryBox,
              { backgroundColor: colors.surfaceSubtle },
            ]}
          >
            <Text
              style={[
                styles.alertSummaryLine,
                { color: colors.textSecondary },
              ]}
            >
              Gasto acumulado:{' '}
              <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
                {formatCurrency(summary.spent)}
              </Text>
            </Text>
            <Text
              style={[
                styles.alertSummaryLine,
                { color: colors.textSecondary },
              ]}
            >
              Limite mensal:{' '}
              <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
                {formatCurrency(summary.limit)}
              </Text>
            </Text>
            <Text
              style={[
                styles.alertSummaryLine,
                { color: colors.textSecondary },
              ]}
            >
              {summary.isOverLimit ? 'Excedente:' : 'Restante disponível:'}{' '}
              <Text
                style={[
                  styles.alertBold,
                  {
                    color: summary.isOverLimit
                      ? colors.expense
                      : colors.income,
                  },
                ]}
              >
                {formatCurrency(
                  Math.abs(summary.limit - summary.spent),
                )}
              </Text>
            </Text>
          </View>

          <View style={styles.alertButtonsRow}>
            <View style={styles.alertBtnCol}>
              <AppButton
                title="Fechar"
                variant="outline"
                onPress={onClose}
              />
            </View>
            <View style={styles.alertBtnCol}>
              <AppButton
                title="Ajustar limite"
                tone="accent"
                onPress={() => onAdjustLimit(summary.categoryId)}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  alertBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  alertDialog: {
    width: '100%',
    maxWidth: 440,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  alertCloseBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  alertTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  alertMessage: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  alertSummaryBox: {
    width: '100%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: 6,
    marginBottom: spacing.lg,
  },
  alertSummaryLine: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  alertBold: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  alertButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
  },
  alertBtnCol: {
    flex: 1,
  },
});


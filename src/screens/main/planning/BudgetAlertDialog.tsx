import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  borderRadius,
  colors as defaultColors,
  spacing,
  typography,
} from '../../../theme';
import { AppButton } from '../../../components';
import { formatCurrency } from '../../../utils';
import type { CategoryExpenseSummary, CategoryId } from '../../../models';
import type { ThemeColors } from '../../../theme';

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
    <Modal visible={Boolean(summary)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.alertBackdrop}>
        <View style={[styles.alertDialog, { backgroundColor: colors.surface }]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar diagnóstico de orçamento"
            style={[styles.alertCloseBtn, { backgroundColor: colors.surfaceSubtle }]}
          >
            <Feather name="x" size={18} color={colors.textSecondary} />
          </Pressable>

          <View
            style={[
              styles.alertIconCircle,
              { backgroundColor: summary.isOverLimit ? colors.expenseBg : colors.warningBg },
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

          <View style={[styles.alertSummaryBox, { backgroundColor: colors.surfaceSubtle }]}>
            <Text style={[styles.alertSummaryLine, { color: colors.textSecondary }]}>
              Gasto acumulado:{' '}
              <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
                {formatCurrency(summary.spent)}
              </Text>
            </Text>
            <Text style={[styles.alertSummaryLine, { color: colors.textSecondary }]}>
              Limite mensal:{' '}
              <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
                {formatCurrency(summary.limit)}
              </Text>
            </Text>
            <Text style={[styles.alertSummaryLine, { color: colors.textSecondary }]}>
              {summary.isOverLimit ? 'Excedente:' : 'Restante disponível:'}{' '}
              <Text
                style={[
                  styles.alertBold,
                  { color: summary.isOverLimit ? colors.expense : colors.income },
                ]}
              >
                {formatCurrency(Math.abs(summary.limit - summary.spent))}
              </Text>
            </Text>
          </View>

          <View style={styles.alertButtonsRow}>
            <View style={styles.alertBtnCol}>
              <AppButton title="Fechar" variant="outline" onPress={onClose} />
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
    backgroundColor: defaultColors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  alertDialog: {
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
  alertCloseBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  alertTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  alertMessage: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  alertBold: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  alertSummaryBox: {
    width: '100%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: 4,
    marginBottom: spacing.lg,
  },
  alertSummaryLine: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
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

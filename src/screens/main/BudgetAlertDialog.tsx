import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { AppButton } from '../../components/AppButton';
import { formatCurrency } from '../../utils/currency';
import type { CategoryExpenseSummary, CategoryId } from '../../models';
import { styles } from './PlanningScreen.styles';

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

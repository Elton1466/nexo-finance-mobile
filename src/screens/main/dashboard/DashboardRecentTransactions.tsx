import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  motion,
  spacing,
  typography,
} from '../../../theme';
import {
  AppCard,
  CategoryBadge,
  EmptyState,
} from '../../../components';
import { formatCurrency, formatDateShort } from '../../../utils';
import { getCategoryById } from '../../../constants';
import type { Transaction } from '../../../models';
import type { ThemeColors } from '../../../theme';

export interface DashboardRecentTransactionsProps {
  transactions: Transaction[];
  recentTransactions: Transaction[];
  isHidden: boolean;
  onOpenTransactionModal: (tx: Transaction) => void;
  colors: ThemeColors;
}

export const DashboardRecentTransactions: React.FC<DashboardRecentTransactionsProps> = ({
  transactions,
  recentTransactions,
  isHidden,
  onOpenTransactionModal,
  colors,
}) => {
  return (
    <Animated.View entering={FadeInDown.duration(300).delay(motion.duration.stagger * 2)}>
      <AppCard>
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Últimas transações</Text>
          <Text style={[styles.totalCounterText, { color: colors.textSecondary }]}>
            {transactions.length} total
          </Text>
        </View>

        {recentTransactions.length > 0 ? (
          <View style={styles.transactionList}>
            {recentTransactions.map((tx, idx) => {
              const meta = getCategoryById(tx.categoryId);
              return (
                <Pressable
                  key={tx.id}
                  onPress={() => onOpenTransactionModal(tx)}
                  accessibilityRole="button"
                  accessibilityLabel={`Transação ${tx.title || meta.label}, data ${formatDateShort(tx.date)}, categoria ${meta.label}, valor ${formatCurrency(tx.amount, true, tx.type)}. Toque para editar.`}
                  style={({ pressed }) => [
                    styles.transactionRow,
                    idx < recentTransactions.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.borderLight,
                    },
                    pressed && { backgroundColor: colors.surfaceSubtle },
                  ]}
                >
                  <CategoryBadge
                    categoryId={tx.categoryId}
                    variant="icon"
                    size="md"
                  />

                  <View style={styles.transactionInfo}>
                    <Text style={[styles.transactionTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                      {tx.title || meta.label}
                    </Text>
                    <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                      {formatDateShort(tx.date)}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.transactionAmount,
                      {
                        color:
                          tx.type === 'income'
                            ? colors.income
                            : colors.expense,
                      },
                    ]}
                  >
                    {isHidden
                      ? 'R$ ••••'
                      : formatCurrency(tx.amount, true, tx.type)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <EmptyState
            iconName="inbox"
            title="Nenhuma transação ainda"
            description="Toque no botão + na barra de navegação inferior para registrar seu primeiro lançamento."
          />
        )}
      </AppCard>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
  },
  totalCounterText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
  },
  transactionList: {
    gap: 0,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: 2,
  },
  transactionDate: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
  },
  transactionAmount: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
});

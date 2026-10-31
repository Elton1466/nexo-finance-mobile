import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { CategoryBadge } from '../../components/CategoryBadge';
import { getCategoryById } from '../../constants';
import { formatCurrency } from '../../utils/currency';
import { formatDateFull } from '../../utils/date';
import type { Transaction } from '../../models';
import { styles } from './TransactionsScreen.styles';

export interface TransactionListItemProps {
  tx: Transaction;
  isLast?: boolean;
  onEdit: () => void;
  onRepeat: () => void;
  onDelete: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

export const TransactionListItem: React.FC<TransactionListItemProps> = ({
  tx,
  isLast = false,
  onEdit,
  onRepeat,
  onDelete,
  colors,
  isDark,
}) => {
  const meta = getCategoryById(tx.categoryId);

  return (
    <View
      style={[
        styles.txItemContainer,
        !isLast && [
          styles.txItemBorder,
          { borderBottomColor: colors.borderLight },
        ],
      ]}
    >
      <View style={styles.txMainRow}>
        <CategoryBadge categoryId={tx.categoryId} variant="icon" size="md" />

        <View style={styles.txInfoCol}>
          <Text
            style={[styles.txTitleText, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {tx.title || meta.label}
          </Text>
          <View style={styles.txMetaRow}>
            <Text
              style={[styles.txDateText, { color: colors.textSecondary }]}
            >
              {formatDateFull(tx.date)}
            </Text>
            {tx.isRecurring ? (
              <View
                style={[
                  styles.recurringBadge,
                  {
                    backgroundColor: isDark
                      ? 'rgba(245, 158, 11, 0.15)'
                      : colors.warningBg,
                  },
                ]}
              >
                <Feather
                  name="repeat"
                  size={10}
                  color={isDark ? colors.warning : colors.warningDark}
                />
                <Text
                  style={[
                    styles.recurringBadgeText,
                    {
                      color: isDark ? colors.warning : colors.warningDark,
                    },
                  ]}
                >
                  Fixo
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <CategoryBadge categoryId={tx.categoryId} variant="pill" size="sm" />

        <Text
          style={[
            styles.txAmountText,
            {
              color: tx.type === 'income' ? colors.income : colors.expense,
            },
          ]}
        >
          {formatCurrency(tx.amount, true, tx.type)}
        </Text>
      </View>

      <View style={styles.txActionsRow}>
        <Pressable
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Editar lançamento ${tx.title}`}
          style={({ pressed }) => [
            styles.actionBtnNeutral,
            {
              backgroundColor: colors.surfaceSubtle,
              borderColor: colors.borderLight,
            },
            pressed && styles.actionBtnNeutralPressed,
          ]}
        >
          <Feather name="edit-2" size={14} color={colors.textSecondary} />
          <Text
            style={[
              styles.actionBtnNeutralText,
              { color: colors.textSecondary },
            ]}
          >
            Editar
          </Text>
        </Pressable>

        <Pressable
          onPress={onRepeat}
          accessibilityRole="button"
          accessibilityLabel={`Repetir lançamento ${tx.title}`}
          style={({ pressed }) => [
            styles.actionBtnNeutral,
            {
              backgroundColor: colors.surfaceSubtle,
              borderColor: colors.borderLight,
            },
            pressed && styles.actionBtnNeutralPressed,
          ]}
        >
          <Feather name="refresh-cw" size={14} color={colors.textSecondary} />
          <Text
            style={[
              styles.actionBtnNeutralText,
              { color: colors.textSecondary },
            ]}
          >
            Repetir
          </Text>
        </Pressable>

        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Excluir lançamento ${tx.title}`}
          style={({ pressed }) => [
            styles.actionBtnDanger,
            {
              backgroundColor: isDark
                ? 'rgba(239, 68, 68, 0.15)'
                : colors.expenseBg,
            },
            pressed && styles.actionBtnDangerPressed,
          ]}
        >
          <Feather name="trash-2" size={14} color={colors.expense} />
          <Text
            style={[styles.actionBtnDangerText, { color: colors.expense }]}
          >
            Excluir
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

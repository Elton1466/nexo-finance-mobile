import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  borderRadius,
  spacing,
  typography,
} from '../../../theme';
import {
  AppCard,
  CategoryBadge,
  SectionHeader,
} from '../../../components';
import { formatCurrency } from '../../../utils';
import { getCategoryById } from '../../../constants';
import type { FrequentTransactionsProps } from './transactions.types';

export const FrequentTransactionsSection: React.FC<FrequentTransactionsProps> = ({
  frequentTransactions,
  onQuickRepeat,
  colors,
  isDark,
}) => {
  if (!frequentTransactions.length) return null;

  return (
    <AppCard>
      <SectionHeader
        title="Transações Frequentes • Repetir Rápido"
        subtitle="Toque em 1 clique para registrar novamente hoje"
        icon="zap"
        iconBgColor={isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight}
        iconColor={isDark ? colors.accent : colors.headerBg}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.frequentCardsRow}
      >
        {frequentTransactions.map((freqTx) => {
          const meta = getCategoryById(freqTx.categoryId);
          return (
            <Pressable
              key={`freq-card-${freqTx.id}`}
              onPress={() => onQuickRepeat(freqTx)}
              accessibilityRole="button"
              accessibilityLabel={`Repetir lançamento ${freqTx.title}, valor ${formatCurrency(freqTx.amount)}`}
              style={({ pressed }) => [
                styles.frequentQuickCard,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                pressed && { opacity: 0.78 },
              ]}
            >
              <View style={styles.frequentQuickCardTop}>
                <CategoryBadge categoryId={freqTx.categoryId} variant="icon" size="sm" />
                <View
                  style={[
                    styles.repeatTag,
                    { backgroundColor: isDark ? 'rgba(0, 159, 227, 0.2)' : colors.primaryLight },
                  ]}
                >
                  <Feather name="refresh-cw" size={11} color={isDark ? colors.accent : colors.primary} />
                  <Text style={[styles.repeatTagText, { color: isDark ? colors.accent : colors.primary }]}>
                    1 clique
                  </Text>
                </View>
              </View>
              <Text style={[styles.frequentQuickTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {freqTx.title || meta.label}
              </Text>
              <Text
                style={[
                  styles.frequentQuickAmount,
                  { color: freqTx.type === 'income' ? colors.income : colors.expense },
                ]}
              >
                {formatCurrency(freqTx.amount, true, freqTx.type)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  frequentCardsRow: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  frequentQuickCard: {
    width: 140,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
  },
  frequentQuickCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  repeatTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  repeatTagText: {
    fontSize: 9,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  frequentQuickTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
    marginBottom: 2,
  },
  frequentQuickAmount: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
});

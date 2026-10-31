import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { AppCard } from '../../components/AppCard';
import { SectionHeader } from '../../components/SectionHeader';
import { CategoryBadge } from '../../components/CategoryBadge';
import { getCategoryById } from '../../constants';
import { formatCurrency } from '../../utils/currency';
import type { Transaction } from '../../models';
import { styles } from './TransactionsScreen.styles';

export interface FrequentTransactionsSectionProps {
  frequentTransactions: Transaction[];
  onQuickRepeat: (tx: Transaction) => void;
  colors: ThemeColors;
  isDark: boolean;
}

export const FrequentTransactionsSection: React.FC<FrequentTransactionsSectionProps> = ({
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
        iconBgColor={
          isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight
        }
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
              accessibilityLabel={`Repetir lançamento ${freqTx.title}, valor ${formatCurrency(
                freqTx.amount,
              )}`}
              style={({ pressed }) => [
                styles.frequentQuickCard,
                {
                  backgroundColor: colors.surfaceSubtle,
                  borderColor: colors.borderLight,
                },
                pressed && { opacity: 0.78 },
              ]}
            >
              <View style={styles.frequentQuickCardTop}>
                <CategoryBadge
                  categoryId={freqTx.categoryId}
                  variant="icon"
                  size="sm"
                />
                <View
                  style={[
                    styles.repeatTag,
                    {
                      backgroundColor: isDark
                        ? 'rgba(0, 159, 227, 0.2)'
                        : colors.primaryLight,
                    },
                  ]}
                >
                  <Feather
                    name="refresh-cw"
                    size={11}
                    color={isDark ? colors.accent : colors.primary}
                  />
                  <Text
                    style={[
                      styles.repeatTagText,
                      { color: isDark ? colors.accent : colors.primary },
                    ]}
                  >
                    1 clique
                  </Text>
                </View>
              </View>
              <Text
                style={[
                  styles.frequentQuickTitle,
                  { color: colors.textPrimary },
                ]}
                numberOfLines={1}
              >
                {freqTx.title || meta.label}
              </Text>
              <Text
                style={[
                  styles.frequentQuickAmount,
                  {
                    color:
                      freqTx.type === 'income'
                        ? colors.income
                        : colors.expense,
                  },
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

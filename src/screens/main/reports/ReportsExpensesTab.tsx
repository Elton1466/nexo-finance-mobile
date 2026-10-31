import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard } from '../../../components/AppCard';
import { CategoryBadge } from '../../../components/CategoryBadge';
import { EmptyState } from '../../../components/EmptyState';
import { TopExpensesPie } from '../../../components/TopExpensesPie';
import { WeeklyComparisonCard } from '../../../components/WeeklyComparisonCard';
import { AnimatedValue } from '../../../components';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { formatCurrency } from '../../../utils/currency';
import { borderRadius, spacing, typography } from '../../../theme';
import { useTheme } from '../../../contexts/ThemeContext';
import type { CategoryId, Transaction } from '../../../models';
import type {
  PeriodAnalyticsResult,
  PeriodBreakdownItem,
  PeriodFilter,
} from '../ReportsScreen';

export interface ReportsExpensesTabProps {
  periodFilter: PeriodFilter;
  setPeriodFilter: (filter: PeriodFilter) => void;
  activePeriodLabel: string;
  periodAnalytics: PeriodAnalyticsResult;
  hideValues: boolean;
  transactions: Transaction[];
  onSelectCategory: (categoryId: CategoryId) => void;
  onNavigateAllTransactions: () => void;
}

export const ReportsExpensesTab: React.FC<ReportsExpensesTabProps> = ({
  periodFilter,
  setPeriodFilter,
  activePeriodLabel,
  periodAnalytics,
  hideValues,
  transactions,
  onSelectCategory,
  onNavigateAllTransactions,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <>
      {/* Card 1: Maiores Gastos do Período */}
      <Animated.View entering={FadeInDown.duration(300)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View
                style={[
                  styles.sectionIconCircle,
                  {
                    backgroundColor: isDark
                      ? 'rgba(147, 51, 234, 0.2)'
                      : '#F3E8FF',
                  },
                ]}
              >
                <Feather
                  name="pie-chart"
                  size={16}
                  color={isDark ? '#C084FC' : '#9333EA'}
                />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.topGastosTitleRow}>
                  <Text
                    style={[styles.sectionTitle, { color: colors.textPrimary }]}
                  >
                    Maiores Gastos
                  </Text>
                  <View
                    style={[
                      styles.activePeriodBadge,
                      {
                        backgroundColor: colors.surfaceSubtle,
                        borderColor: colors.borderLight,
                      },
                    ]}
                  >
                    <Feather name="calendar" size={11} color={colors.accent} />
                    <Text
                      style={[
                        styles.activePeriodBadgeText,
                        { color: isDark ? '#E2E8F0' : colors.textSecondary },
                      ]}
                    >
                      {activePeriodLabel}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    styles.sectionSubtitle,
                    { color: colors.textSecondary },
                  ]}
                >
                  Distribuição de despesas por categoria
                </Text>
              </View>
            </View>
          </View>

          {/* Seletor Segmentado de 4 opções */}
          <View
            style={[
              styles.periodSelectorRow,
              { backgroundColor: colors.surfaceSubtle },
            ]}
          >
            {(
              [
                { id: 'month', label: 'Mês' },
                { id: 'semester', label: 'Semestre' },
                { id: 'year', label: 'Ano' },
                { id: 'all', label: 'Geral' },
              ] as const
            ).map((item) => {
              const active = periodFilter === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setPeriodFilter(item.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Filtrar por ${item.label}`}
                  style={[
                    styles.periodBtn,
                    active && [
                      styles.periodBtnActive,
                      { backgroundColor: colors.accent },
                    ],
                  ]}
                >
                  <Text
                    style={[
                      styles.periodBtnText,
                      { color: active ? '#081F4D' : colors.textSecondary },
                      active && styles.periodBtnTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TopExpensesPie
            top3Expenses={periodAnalytics.top3Expenses}
            totalMonthlyExpenses={periodAnalytics.totalExpense}
            hideValues={hideValues}
            onSelectCategory={onSelectCategory}
          />
        </AppCard>
      </Animated.View>

      {/* Card 2: Detalhamento Completo por Categoria */}
      <Animated.View entering={FadeInDown.duration(300).delay(60)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View
                style={[
                  styles.sectionIconCircle,
                  { backgroundColor: colors.brandTurquoiseLight },
                ]}
              >
                <Feather
                  name="list"
                  size={16}
                  color={isDark ? colors.accent : colors.primaryBlue}
                />
              </View>
              <View>
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Detalhamento por Categoria
                </Text>
                <Text
                  style={[
                    styles.sectionSubtitle,
                    { color: colors.textSecondary },
                  ]}
                >
                  Composição proporcional no período selecionado
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.periodSummaryBanner,
              { backgroundColor: colors.surfaceSubtle },
            ]}
          >
            <View>
              <Text
                style={[
                  styles.periodSummaryLabel,
                  { color: colors.textSecondary },
                ]}
              >
                Total gasto no período ({periodAnalytics.transactionsCount}{' '}
                {periodAnalytics.transactionsCount === 1
                  ? 'lançamento'
                  : 'lançamentos'}
                )
              </Text>
              <AnimatedValue
                value={periodAnalytics.totalExpense}
                style={[styles.periodSummaryValue, { color: colors.expense }]}
                hideValues={hideValues}
              />
            </View>
            <Pressable
              onPress={onNavigateAllTransactions}
              accessibilityRole="button"
              accessibilityLabel="Ver lançamentos completos"
              style={styles.periodLinkBtn}
            >
              <Text
                style={[styles.periodLinkBtnText, { color: colors.accent }]}
              >
                Ver todos
              </Text>
              <Feather name="chevron-right" size={14} color={colors.accent} />
            </Pressable>
          </View>

          {periodAnalytics.breakdown.length > 0 ? (
            <View style={styles.periodBreakdownList}>
              {periodAnalytics.breakdown.map((item: PeriodBreakdownItem) => (
                <View
                  key={item.categoryId}
                  style={[
                    styles.periodBreakdownItem,
                    { borderBottomColor: colors.borderLight },
                  ]}
                >
                  <View style={styles.periodBreakdownLeft}>
                    <CategoryBadge
                      categoryId={item.categoryId}
                      variant="icon"
                      size="sm"
                    />
                    <View>
                      <Text
                        style={[
                          styles.periodBreakdownName,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {item.label}
                      </Text>
                      <Text
                        style={[
                          styles.periodBreakdownPct,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {item.percentage.toFixed(1).replace('.', ',')}% das
                        despesas no período
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.periodBreakdownAmount,
                      { color: colors.expense },
                    ]}
                  >
                    {hideValues ? 'R$ •••••' : formatCurrency(item.amount)}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <EmptyState
              iconName="calendar"
              title="Sem despesas neste período"
              description="Não há gastos registrados no recorte selecionado."
            />
          )}
        </AppCard>
      </Animated.View>

      {/* Card Comparativo Semanal (4 Semanas Navegáveis) */}
      <Animated.View entering={FadeInDown.duration(300).delay(120)}>
        <WeeklyComparisonCard
          transactions={transactions}
          hideValues={hideValues}
        />
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  sectionSubtitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    marginTop: 2,
  },
  topGastosTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  activePeriodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  activePeriodBadgeText: {
    fontSize: 10,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  periodSelectorRow: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.sm,
  },
  periodBtnActive: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  periodBtnText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  periodBtnTextActive: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  periodSummaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  periodSummaryLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    marginBottom: 2,
  },
  periodSummaryValue: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  periodLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  periodLinkBtnText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  periodBreakdownList: {
    gap: spacing.xs,
  },
  periodBreakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  periodBreakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  periodBreakdownName: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  periodBreakdownPct: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
    marginTop: 2,
  },
  periodBreakdownAmount: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
});

export default ReportsExpensesTab;

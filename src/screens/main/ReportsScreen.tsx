import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, MIN_TOUCH_TARGET, spacing, typography } from '../../theme';
import { GlobalHeader } from '../../components/GlobalHeader';
import { AppCard } from '../../components/AppCard';
import { SectionHeader } from '../../components/SectionHeader';
import { PatrimonyChart } from '../../components/PatrimonyChart';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { MainTabScreenProps } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import { calculateHealthScore } from '../../utils/healthScore';
import { calculateCurrentPatrimonyVariation } from '../../utils/patrimony';
import { DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import {
  extractYearMonth,
  matchesPeriodFilter,
  MONTH_NAMES_PT_BR,
  type PeriodFilterType,
} from '../../utils/date';
import type { CategoryId, TopExpenseItem, Transaction } from '../../models';
import { ReportsOverviewTab } from './reports/ReportsOverviewTab';
import { ReportsHealthTab } from './reports/ReportsHealthTab';
import { ReportsExpensesTab } from './reports/ReportsExpensesTab';

export type ReportTab = 'all' | 'health' | 'expenses' | 'evolution';
export type PeriodFilter = PeriodFilterType;

export interface PeriodBreakdownItem {
  categoryId: CategoryId;
  label: string;
  color: string;
  bgColor: string;
  iconName: string;
  amount: number;
  percentage: number;
}

export interface PeriodAnalyticsResult {
  transactionsCount: number;
  totalExpense: number;
  breakdown: PeriodBreakdownItem[];
  top3Expenses: TopExpenseItem[];
  recentItems: Transaction[];
}

const PERIOD_LABEL_FORMATTERS: Record<
  PeriodFilter,
  (params: { month: number; year: number; monthName: string }) => string
> = {
  month: ({ monthName, year }) => `${monthName} de ${year}`,
  semester: ({ month, year }) => `${month <= 6 ? 1 : 2}º Semestre de ${year}`,
  year: ({ year }) => `Ano de ${year}`,
  all: () => 'Histórico Geral',
};

type Props = MainTabScreenProps<'Reports'>;

export const ReportsScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const {
    transactions,
    goals,
    budgets,
    currentBalance,
    monthlyIncome,
    monthlyExpenses,
    expensesByCategory,
    top3Expenses,
    effectiveRefDate,
  } = useFinance();

  const [activeTab, setActiveTab] = useState<ReportTab>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('month');

  const hideValues = user?.hideBalance ?? false;
  const globalLimit = user?.monthlyGlobalLimit ?? DEFAULT_MONTHLY_GLOBAL_LIMIT;

  // 1. Score de Saúde Financeira
  const healthData = useMemo(
    () =>
      calculateHealthScore({
        monthlyIncome,
        monthlyExpenses,
        monthlyGlobalLimit: globalLimit,
        budgets,
        expensesByCategory,
        goals,
      }),
    [
      monthlyIncome,
      monthlyExpenses,
      globalLimit,
      budgets,
      expensesByCategory,
      goals,
    ],
  );

  // 2. Análise por Período
  const periodAnalytics = useMemo(() => {
    const filteredExpenses = transactions.filter(
      (tx) =>
        tx.type === 'expense' &&
        matchesPeriodFilter(tx.date, periodFilter, effectiveRefDate),
    );

    const totalExpenseInPeriod = filteredExpenses.reduce(
      (sum, t) => sum + t.amount,
      0,
    );

    const byCatMap = new Map<CategoryId, number>();
    for (const tx of filteredExpenses) {
      byCatMap.set(
        tx.categoryId,
        (byCatMap.get(tx.categoryId) ?? 0) + tx.amount,
      );
    }

    const breakdown = Array.from(byCatMap.entries())
      .map(([catId, amount]) => {
        const meta = getCategoryById(catId);
        const pct =
          totalExpenseInPeriod > 0
            ? (amount / totalExpenseInPeriod) * 100
            : 0;
        return {
          categoryId: catId,
          label: meta.label,
          color: meta.color,
          bgColor: meta.bgColor,
          iconName: meta.iconName,
          amount,
          percentage: pct,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    const top3InPeriod: TopExpenseItem[] = breakdown
      .slice(0, 3)
      .map((item, index) => ({
        rank: index + 1,
        categoryId: item.categoryId,
        label: item.label,
        color: item.color,
        bgColor: item.bgColor,
        iconName: item.iconName,
        amount: item.amount,
        percentage: item.percentage,
      }));

    return {
      transactionsCount: filteredExpenses.length,
      totalExpense: totalExpenseInPeriod,
      breakdown,
      top3Expenses: top3InPeriod,
      recentItems: filteredExpenses.slice(0, 5),
    };
  }, [transactions, periodFilter, effectiveRefDate]);

  const activePeriodLabel = useMemo(() => {
    const ym = extractYearMonth(effectiveRefDate.toISOString());
    const year = ym?.year ?? effectiveRefDate.getFullYear();
    const month = ym?.month ?? effectiveRefDate.getMonth() + 1;
    const monthName = MONTH_NAMES_PT_BR[month - 1] ?? 'Mês atual';

    const formatter = PERIOD_LABEL_FORMATTERS[periodFilter];
    return formatter ? formatter({ month, year, monthName }) : `${monthName} de ${year}`;
  }, [periodFilter, effectiveRefDate]);

  const patrimonyVariation = useMemo(
    () => calculateCurrentPatrimonyVariation(transactions, currentBalance),
    [transactions, currentBalance],
  );

  const scoreAngleDash = useMemo(() => {
    const circumference = 220;
    const filled = (healthData.score / 100) * circumference;
    return `${filled.toFixed(1)} ${circumference}`;
  }, [healthData.score]);

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Cabeçalho Global ── */}
        <GlobalHeader
          variant="internal"
          title="Análise e Relatórios"
          avatarUri={user?.avatarUri}
          onPressSettings={() => navigation.navigate('Settings')}
          onPressProfile={() => navigation.navigate('ProfileEdit')}
        >
          {/* Seletor de Abas de Relatório */}
          <View style={styles.tabsBar}>
            {(
              [
                { id: 'all', label: 'Visão Geral' },
                { id: 'health', label: 'Saúde' },
                { id: 'expenses', label: 'Top Gastos' },
                { id: 'evolution', label: 'Evolução' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveTab(tab.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.tabPill,
                    active && { backgroundColor: colors.surface },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabPillText,
                      active && {
                        color: isDark ? colors.accent : colors.primary,
                        fontFamily: typography.fontFamily.bold,
                        fontWeight: typography.fontWeight.bold,
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlobalHeader>

        <View style={styles.body}>
          {/* SUB-ABA 1: VISÃO GERAL */}
          {activeTab === 'all' && (
            <ReportsOverviewTab
              healthData={healthData}
              top3Expenses={top3Expenses}
              currentBalance={currentBalance}
              patrimonyVariation={patrimonyVariation}
              goals={goals}
              hideValues={hideValues}
              setActiveTab={setActiveTab}
              onNavigatePlanning={() => navigation.navigate('Planning')}
            />
          )}

          {/* SUB-ABA 2: SAÚDE FINANCEIRA */}
          {activeTab === 'health' && (
            <ReportsHealthTab
              healthData={healthData}
              scoreAngleDash={scoreAngleDash}
              goals={goals}
              hideValues={hideValues}
              onNavigatePlanning={() => navigation.navigate('Planning')}
            />
          )}

          {/* SUB-ABA 3: TOP GASTOS */}
          {activeTab === 'expenses' && (
            <ReportsExpensesTab
              periodFilter={periodFilter}
              setPeriodFilter={setPeriodFilter}
              activePeriodLabel={activePeriodLabel}
              periodAnalytics={periodAnalytics}
              hideValues={hideValues}
              transactions={transactions}
              onSelectCategory={(categoryId) =>
                navigation.navigate('Transactions', {
                  filterCategoryId: categoryId,
                })
              }
              onNavigateAllTransactions={() =>
                navigation.navigate('Transactions')
              }
            />
          )}

          {/* SUB-ABA 4: EVOLUÇÃO PATRIMONIAL */}
          {activeTab === 'evolution' && (
            <Animated.View entering={FadeInDown.duration(300)}>
              <AppCard>
                <SectionHeader
                  title="Evolução Patrimonial"
                  subtitle="Acompanhamento do seu saldo ao longo dos meses"
                  icon="trending-up"
                  iconBgColor={colors.brandTurquoiseLight}
                  iconColor={isDark ? colors.accent : colors.headerBg}
                />
                <PatrimonyChart
                  transactions={transactions}
                  hideValues={hideValues}
                />
              </AppCard>
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default ReportsScreen;

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  tabsBar: {
    flexDirection: 'row',
    marginTop: spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: borderRadius.md,
    padding: 3,
    gap: 2,
  },
  tabPill: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.sm,
    minHeight: MIN_TOUCH_TARGET - 10,
  },
  tabPillText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
});

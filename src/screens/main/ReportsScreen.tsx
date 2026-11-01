import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  borderRadius,
  colors,
  MIN_TOUCH_TARGET,
  spacing,
  typography,
} from '../../theme';
import {
  GlobalHeader,
  PatrimonyChart,
} from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  calculateCurrentPatrimonyVariation,
  calculateHealthScore,
  extractYearMonth,
  MONTH_NAMES_PT_BR,
} from '../../utils';
import { CATEGORIES, DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, TopExpenseItem, Transaction } from '../../models';
import {
  PeriodBreakdownItem,
  PeriodFilter,
  ReportTab,
  ReportsExpensesTab,
  ReportsHealthTab,
  ReportsOverviewTab,
} from './reports';

const PERIOD_LABEL_FORMATTERS: Record<
  PeriodFilter,
  (params: { month: number; year: number; monthName: string }) => string
> = {
  month: ({ monthName, year }) => `${monthName} de ${year}`,
  quarter: ({ month, year }) => `${Math.floor((month - 1) / 3) + 1}º Trimestre de ${year}`,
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

  const patrimonyVariation = useMemo(
    () => calculateCurrentPatrimonyVariation(transactions, currentBalance),
    [transactions, currentBalance],
  );

  const activePeriodLabel = useMemo(() => {
    const month = effectiveRefDate.getMonth() + 1;
    const year = effectiveRefDate.getFullYear();
    const monthName = MONTH_NAMES_PT_BR[month - 1] ?? '';
    const formatter = PERIOD_LABEL_FORMATTERS[periodFilter];
    return formatter ? formatter({ month, year, monthName }) : '';
  }, [effectiveRefDate, periodFilter]);

  const periodAnalytics = useMemo(() => {
    const refYear = effectiveRefDate.getFullYear();
    const refMonth = effectiveRefDate.getMonth() + 1;

    const filtered = transactions.filter((t) => {
      if (t.type !== 'expense') return false;
      if (periodFilter === 'all') return true;

      const ym = extractYearMonth(t.date);
      if (!ym) return false;

      if (periodFilter === 'month') {
        return ym.year === refYear && ym.month === refMonth;
      }
      if (periodFilter === 'quarter') {
        const refQuarter = Math.floor((refMonth - 1) / 3);
        const itemQuarter = Math.floor((ym.month - 1) / 3);
        return ym.year === refYear && itemQuarter === refQuarter;
      }
      if (periodFilter === 'semester') {
        const refSemester = refMonth <= 6 ? 1 : 2;
        const itemSemester = ym.month <= 6 ? 1 : 2;
        return ym.year === refYear && itemSemester === refSemester;
      }
      if (periodFilter === 'year') {
        return ym.year === refYear;
      }
      return true;
    });

    const totalExpense = filtered.reduce((acc, curr) => acc + curr.amount, 0);

    const map = new Map<CategoryId, number>();
    for (const tx of filtered) {
      map.set(tx.categoryId, (map.get(tx.categoryId) ?? 0) + tx.amount);
    }

    const breakdown: PeriodBreakdownItem[] = [];
    map.forEach((amount, categoryId) => {
      const meta = getCategoryById(categoryId);
      const percentage = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
      breakdown.push({
        categoryId,
        label: meta.label,
        color: meta.color,
        bgColor: meta.bgColor,
        iconName: meta.iconName,
        amount,
        percentage,
      });
    });

    breakdown.sort((a, b) => b.amount - a.amount);

    const top3ExpensesList: TopExpenseItem[] = breakdown.slice(0, 3).map((item, index) => ({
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
      transactionsCount: filtered.length,
      totalExpense,
      breakdown,
      top3Expenses: top3ExpensesList,
      recentItems: filtered.slice(0, 5),
    };
  }, [transactions, periodFilter, effectiveRefDate]);

  const scoreAngleDash = useMemo(() => {
    const totalArc = 220;
    const progress = (healthData.score / 100) * totalArc;
    return `${progress} ${totalArc}`;
  }, [healthData.score]);

  const handleSelectCategory = (categoryId: CategoryId) => {
    navigation.navigate('Transactions', { filterCategoryId: categoryId });
  };

  const handleNavigateAllTransactions = () => {
    navigation.navigate('Transactions');
  };

  const handleNavigatePlanning = () => {
    navigation.navigate('Planning');
  };

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <GlobalHeader
        title="Relatórios"
        subtitle="Métricas e Análises"
        variant="internal"
        onPressSettings={() => navigation.navigate('Settings')}
        onPressProfile={() => navigation.navigate('ProfileEdit')}
      >
        <View style={styles.tabsBar}>
          {(
            [
              { id: 'all', label: 'Geral' },
              { id: 'health', label: 'Saúde' },
              { id: 'expenses', label: 'Despesas' },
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
                accessibilityLabel={`Aba ${tab.label}`}
                style={[
                  styles.tabPill,
                  active && {
                    backgroundColor: colors.accent,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.15,
                    shadowRadius: 2,
                    elevation: 2,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tabPillText,
                    active && {
                      color: '#081F4D',
                      fontWeight: typography.fontWeight.bold,
                      fontFamily: typography.fontFamily.bold,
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

      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.body}>
          {activeTab === 'all' && (
            <ReportsOverviewTab
              healthData={healthData}
              top3Expenses={top3Expenses}
              currentBalance={currentBalance}
              patrimonyVariation={patrimonyVariation}
              goals={goals}
              hideValues={hideValues}
              setActiveTab={setActiveTab}
              onNavigatePlanning={handleNavigatePlanning}
              colors={colors}
              isDark={isDark}
            />
          )}

          {activeTab === 'health' && (
            <ReportsHealthTab
              healthData={healthData}
              scoreAngleDash={scoreAngleDash}
              goals={goals}
              hideValues={hideValues}
              onNavigatePlanning={handleNavigatePlanning}
              colors={colors}
              isDark={isDark}
            />
          )}

          {activeTab === 'expenses' && (
            <ReportsExpensesTab
              periodFilter={periodFilter}
              setPeriodFilter={setPeriodFilter}
              activePeriodLabel={activePeriodLabel}
              periodAnalytics={periodAnalytics}
              hideValues={hideValues}
              transactions={transactions}
              onSelectCategory={handleSelectCategory}
              onNavigateAllTransactions={handleNavigateAllTransactions}
              colors={colors}
              isDark={isDark}
            />
          )}

          {activeTab === 'evolution' && (
            <PatrimonyChart
              transactions={transactions}
              hideValues={hideValues}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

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

export default ReportsScreen;

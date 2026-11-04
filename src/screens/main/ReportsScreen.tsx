import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { borderRadius, spacing, typography } from '../../theme';
import { AnimatedValue } from '../../components/AnimatedValue';
import { AppCard } from '../../components/AppCard';
import { CategoryBadge } from '../../components/CategoryBadge';
import { EmptyState } from '../../components/EmptyState';
import { GlobalHeader } from '../../components/GlobalHeader';
import { getGoalPresetByIcon } from '../../components/GoalModal';
import { PatrimonyChart } from '../../components/PatrimonyChart';
import { ProgressBar } from '../../components/ProgressBar';
import { TopExpensesPie } from '../../components/TopExpensesPie';
import { WeeklyComparisonCard } from '../../components/WeeklyComparisonCard';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  calculateCurrentPatrimonyVariation,
  calculateHealthScore,
  extractYearMonth,
  formatCurrency,
  MONTH_NAMES_PT_BR,
} from '../../utils';
import { DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, TopExpenseItem } from '../../models';

type ReportTab = 'all' | 'health' | 'expenses';
type PeriodFilter = 'month' | 'quarter' | 'semester' | 'year' | 'all';

interface PeriodBreakdownItem {
  categoryId: CategoryId;
  label: string;
  color: string;
  bgColor: string;
  iconName: string;
  amount: number;
  percentage: number;
}

const PERIOD_LABEL_FORMATTERS: Record<PeriodFilter, (params: { month: number; year: number; monthName: string }) => string> = {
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
    () => calculateHealthScore({ monthlyIncome, monthlyExpenses, monthlyGlobalLimit: globalLimit, budgets, expensesByCategory, goals }),
    [monthlyIncome, monthlyExpenses, globalLimit, budgets, expensesByCategory, goals],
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
      if (periodFilter === 'month') return ym.year === refYear && ym.month === refMonth;
      if (periodFilter === 'quarter') {
        return ym.year === refYear && Math.floor((ym.month - 1) / 3) === Math.floor((refMonth - 1) / 3);
      }
      if (periodFilter === 'semester') {
        return ym.year === refYear && (ym.month <= 6 ? 1 : 2) === (refMonth <= 6 ? 1 : 2);
      }
      if (periodFilter === 'year') return ym.year === refYear;
      return true;
    });

    const totalExpense = filtered.reduce((acc, curr) => acc + curr.amount, 0);
    const map = new Map<CategoryId, number>();
    for (const tx of filtered) map.set(tx.categoryId, (map.get(tx.categoryId) ?? 0) + tx.amount);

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

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <GlobalHeader
        title="Análises"
        subtitle="Métricas e Análises"
        variant="internal"
        onPressSettings={() => navigation.navigate('Settings')}
      >
        <View style={styles.tabsBar}>
          {(
            [
              { id: 'all', label: 'Geral' },
              { id: 'health', label: 'Saúde & Evolução' },
              { id: 'expenses', label: 'Despesas' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[styles.tabPill, active && { backgroundColor: colors.accent }]}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.tabPillText, active && { color: '#081F4D', fontWeight: '700' }]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </GlobalHeader>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.body}>
          {/* ABA GERAL */}
          {activeTab === 'all' && (
            <>
              {/* Saúde Compacta */}
              <Animated.View entering={FadeInDown.duration(300)}>
                <AppCard>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <View style={[styles.iconCircle, { backgroundColor: colors.incomeBg }]}>
                        <Feather name="activity" size={16} color={colors.income} />
                      </View>
                      <View>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Saúde Financeira</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                          <Text style={[styles.scoreText, { color: healthData.statusColor }]}>{healthData.score}/100</Text>
                          <View style={[styles.pill, { backgroundColor: healthData.statusBg }]}>
                            <Text style={[styles.pillText, { color: healthData.statusColor }]}>{healthData.statusLabel}</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                    <Pressable onPress={() => setActiveTab('health')} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                      <Text style={{ fontSize: typography.fontSize.xs, color: colors.accent, fontWeight: '700' }}>Ver diagnóstico</Text>
                      <Feather name="chevron-right" size={14} color={colors.accent} />
                    </Pressable>
                  </View>
                </AppCard>
              </Animated.View>

              {/* 2 Colunas: Maior Categoria & Patrimônio */}
              <Animated.View entering={FadeInDown.duration(300).delay(60)}>
                <AppCard>
                  <View style={{ flexDirection: 'row', gap: spacing.md }}>
                    <View style={{ flex: 1, paddingRight: spacing.sm, borderRightWidth: 1, borderRightColor: colors.borderLight }}>
                      <Text style={[styles.colSub, { color: colors.textSecondary }]}>Maior Categoria</Text>
                      <Text style={[styles.colTitle, { color: colors.textPrimary }]} numberOfLines={1}>{top3Expenses[0]?.label ?? 'Nenhuma'}</Text>
                      <AnimatedValue value={top3Expenses[0]?.amount ?? 0} hideValues={hideValues} style={[styles.colAmt, { color: colors.expense }]} />
                      <Text style={[styles.colPct, { color: colors.textSecondary }]}>
                        {top3Expenses[0] ? `${Math.round(top3Expenses[0].percentage)}% do total` : '0%'}
                      </Text>
                      <Pressable onPress={() => setActiveTab('expenses')} style={{ marginTop: spacing.xs }}>
                        <Text style={{ fontSize: 11, color: colors.accent, fontWeight: '700' }}>Ver despesas →</Text>
                      </Pressable>
                    </View>

                    <View style={{ flex: 1, paddingLeft: spacing.sm }}>
                      <Text style={[styles.colSub, { color: colors.textSecondary }]}>Patrimônio Líquido</Text>
                      <Text style={[styles.colTitle, { color: colors.textPrimary }]}>Saldo Geral</Text>
                      <AnimatedValue value={currentBalance} hideValues={hideValues} style={[styles.colAmt, { color: colors.primary }]} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Feather
                          name={patrimonyVariation.percent >= 0 ? 'trending-up' : 'trending-down'}
                          size={12}
                          color={patrimonyVariation.percent >= 0 ? colors.income : colors.expense}
                        />
                        <Text style={{ fontSize: 11, fontWeight: '700', color: patrimonyVariation.percent >= 0 ? colors.income : colors.expense }}>
                          {patrimonyVariation.formattedPercent}
                        </Text>
                      </View>
                      <Pressable onPress={() => setActiveTab('health')} style={{ marginTop: spacing.xs }}>
                        <Text style={{ fontSize: 11, color: colors.accent, fontWeight: '700' }}>Ver gráfico →</Text>
                      </Pressable>
                    </View>
                  </View>
                </AppCard>
              </Animated.View>

              {/* Comparativo Semanal */}
              <WeeklyComparisonCard transactions={transactions} hideValues={hideValues} />

              {/* Metas em Destaque */}
              <Animated.View entering={FadeInDown.duration(300).delay(180)}>
                <AppCard>
                  <View style={[styles.rowBetween, { marginBottom: spacing.sm }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <View style={[styles.iconCircle, { backgroundColor: colors.accentLight }]}>
                        <Feather name="target" size={16} color={colors.accent} />
                      </View>
                      <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Metas Financeiras</Text>
                    </View>
                    <Pressable onPress={() => navigation.navigate('Planning')}>
                      <Text style={{ fontSize: typography.fontSize.xs, color: colors.accent, fontWeight: '700' }}>Gerenciar</Text>
                    </Pressable>
                  </View>
                  {goals.length > 0 ? (
                    <View style={{ gap: spacing.sm }}>
                      {goals.slice(0, 3).map((goal) => {
                        const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                        return (
                          <View key={goal.id} style={{ gap: 4 }}>
                            <View style={styles.rowBetween}>
                              <Text style={{ fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, color: colors.textPrimary }}>{goal.title}</Text>
                              <Text style={{ fontSize: 11, fontWeight: '700', color: colors.primary }}>{pct}%</Text>
                            </View>
                            <ProgressBar current={goal.currentAmount} target={goal.targetAmount} mode="goal" height={6} barColor={pct >= 100 ? colors.income : colors.primary} />
                          </View>
                        );
                      })}
                    </View>
                  ) : (
                    <EmptyState iconName="target" title="Sem metas ativas" description="Crie metas para acompanhar seu progresso." />
                  )}
                </AppCard>
              </Animated.View>
            </>
          )}

          {/* ABA SAÚDE & EVOLUÇÃO */}
          {activeTab === 'health' && (
            <>
              <Animated.View entering={FadeInDown.duration(300)}>
                <AppCard>
                  <View style={[styles.rowBetween, { marginBottom: spacing.md }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <View style={[styles.iconCircle, { backgroundColor: colors.incomeBg }]}>
                        <Feather name="activity" size={16} color={colors.income} />
                      </View>
                      <View>
                        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Saúde Financeira</Text>
                        <Text style={{ fontSize: 11, color: colors.textSecondary }}>Índice de hábitos financeiros</Text>
                      </View>
                    </View>
                    <View style={[styles.pill, { backgroundColor: healthData.statusBg }]}>
                      <Text style={[styles.pillText, { color: healthData.statusColor }]}>{healthData.statusLabel}</Text>
                    </View>
                  </View>

                  {/* Semicírculo SVG */}
                  <View style={styles.gaugeWrap}>
                    <Svg width={200} height={115} viewBox="0 0 200 115">
                      <Path d="M 30 95 A 70 70 0 0 1 170 95" fill="none" stroke={isDark ? colors.borderLight : colors.divider} strokeWidth={14} strokeLinecap="round" />
                      <Path d="M 30 95 A 70 70 0 0 1 170 95" fill="none" stroke={healthData.statusColor} strokeWidth={14} strokeLinecap="round" strokeDasharray={scoreAngleDash} />
                    </Svg>
                    <View style={styles.gaugeTextWrap}>
                      <Text style={[styles.gaugeScore, { color: healthData.statusColor }]}>{healthData.score}</Text>
                      <Text style={{ fontSize: 11, color: colors.textSecondary }}>de 100 pts</Text>
                    </View>
                  </View>

                  {/* Diagnósticos */}
                  <View style={{ borderTopWidth: 1, borderTopColor: colors.borderLight, paddingTop: spacing.md, gap: spacing.sm }}>
                    <Text style={[styles.cardTitle, { fontSize: typography.fontSize.sm, color: colors.textPrimary }]}>Diagnóstico dos Pilares</Text>
                    {healthData.diagnostics.map((diag) => (
                      <View key={diag.id} style={[styles.diagRow, { backgroundColor: colors.surfaceSubtle }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 }}>
                          <Feather
                            name={diag.tone === 'positive' ? 'check-circle' : diag.tone === 'warning' ? 'alert-triangle' : 'alert-circle'}
                            size={16}
                            color={diag.tone === 'positive' ? colors.income : diag.tone === 'warning' ? colors.warning : colors.expense}
                          />
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: typography.fontSize.xs, fontWeight: '700', color: colors.textPrimary }}>{diag.title}</Text>
                            <Text style={{ fontSize: 11, color: colors.textSecondary }}>{diag.description}</Text>
                          </View>
                        </View>
                        {diag.metricBadge ? (
                          <Text style={{ fontSize: typography.fontSize.xs, fontWeight: '700', color: diag.tone === 'positive' ? colors.income : colors.expense }}>
                            {diag.metricBadge}
                          </Text>
                        ) : null}
                      </View>
                    ))}
                  </View>
                </AppCard>
              </Animated.View>

              {/* Evolução Patrimonial */}
              <Animated.View entering={FadeInDown.duration(300).delay(60)}>
                <PatrimonyChart transactions={transactions} hideValues={hideValues} />
              </Animated.View>
            </>
          )}

          {/* ABA DESPESAS */}
          {activeTab === 'expenses' && (
            <Animated.View entering={FadeInDown.duration(300)}>
              <AppCard>
                <View style={[styles.rowBetween, { marginBottom: spacing.sm }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <View style={[styles.iconCircle, { backgroundColor: colors.brandTurquoiseLight }]}>
                      <Feather name="pie-chart" size={16} color={isDark ? colors.accent : colors.headerBg} />
                    </View>
                    <View>
                      <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Maiores Gastos</Text>
                      <Text style={{ fontSize: 11, color: colors.textSecondary }}>{activePeriodLabel}</Text>
                    </View>
                  </View>
                </View>

                {/* Filtro Período */}
                <View style={[styles.periodBar, { backgroundColor: colors.surfaceSubtle }]}>
                  {(
                    [
                      { id: 'month', label: 'Mês' },
                      { id: 'quarter', label: 'Trimestre' },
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
                        style={[styles.periodBtn, active && { backgroundColor: colors.accent }]}
                      >
                        <Text style={[styles.periodBtnText, { color: active ? '#081F4D' : colors.textSecondary }, active && { fontWeight: '700' }]}>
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
                  onSelectCategory={(catId) => navigation.navigate('Transactions', { filterCategoryId: catId })}
                />

                {/* Lista Completa de Categorias */}
                {periodAnalytics.breakdown.length > 0 && (
                  <View style={{ borderTopWidth: 1, borderTopColor: colors.borderLight, paddingTop: spacing.md, gap: spacing.xs, marginTop: spacing.md }}>
                    <Text style={[styles.cardTitle, { fontSize: typography.fontSize.sm, color: colors.textPrimary, marginBottom: spacing.xs }]}>
                      Todas as Categorias ({periodAnalytics.breakdown.length})
                    </Text>
                    {periodAnalytics.breakdown.map((item) => (
                      <Pressable
                        key={item.categoryId}
                        onPress={() => navigation.navigate('Transactions', { filterCategoryId: item.categoryId })}
                        style={({ pressed }) => [styles.catBreakdownRow, pressed && { backgroundColor: colors.surfaceSubtle }]}
                      >
                        <CategoryBadge categoryId={item.categoryId} variant="icon" size="sm" />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, color: colors.textPrimary }}>{item.label}</Text>
                          <Text style={{ fontSize: 11, color: colors.textSecondary }}>{Math.round(item.percentage)}% do total</Text>
                        </View>
                        <Text style={{ fontSize: typography.fontSize.xs, fontWeight: '700', color: colors.expense }}>
                          {hideValues ? 'R$ ••••' : formatCurrency(item.amount)}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </AppCard>
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screenRoot: { flex: 1 },
  tabsBar: { flexDirection: 'row', marginTop: spacing.md, backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: borderRadius.md, padding: 3, gap: 2 },
  tabPill: { flex: 1, paddingVertical: 7, alignItems: 'center', justifyContent: 'center', borderRadius: borderRadius.sm },
  tabPillText: { fontSize: 11, fontFamily: typography.fontFamily.medium, color: 'rgba(255,255,255,0.85)', textAlign: 'center' },
  body: { paddingHorizontal: spacing.md, paddingTop: spacing.md, gap: spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.md, fontWeight: '700' },
  scoreText: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  pill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: borderRadius.full },
  pillText: { fontSize: 10, fontWeight: '700' },
  colSub: { fontSize: 10, fontFamily: typography.fontFamily.medium },
  colTitle: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginVertical: 2 },
  colAmt: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  colPct: { fontSize: 10, marginTop: 2 },
  gaugeWrap: { alignItems: 'center', justifyContent: 'center', marginVertical: spacing.md },
  gaugeTextWrap: { position: 'absolute', bottom: 8, alignItems: 'center' },
  gaugeScore: { fontSize: 32, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  diagRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.sm, borderRadius: borderRadius.sm },
  periodBar: { flexDirection: 'row', borderRadius: borderRadius.sm, padding: 2, marginBottom: spacing.md },
  periodBtn: { flex: 1, paddingVertical: 5, alignItems: 'center', borderRadius: borderRadius.sm },
  periodBtnText: { fontSize: 11, fontFamily: typography.fontFamily.medium },
  catBreakdownRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 6, borderRadius: borderRadius.sm },
});

export default ReportsScreen;

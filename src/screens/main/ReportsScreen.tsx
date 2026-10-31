import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, MIN_TOUCH_TARGET, spacing, typography, type ThemeColors } from '../../theme';
import { GlobalHeader } from '../../components/GlobalHeader';
import { AppCard } from '../../components/AppCard';
import { CategoryBadge } from '../../components/CategoryBadge';
import { EmptyState } from '../../components/EmptyState';
import { ProgressBar } from '../../components/ProgressBar';
import { SectionHeader } from '../../components/SectionHeader';
import { AnimatedValue } from '../../components/AnimatedValue';
import { PatrimonyChart } from '../../components/PatrimonyChart';
import { TopExpensesPie } from '../../components/TopExpensesPie';
import { WeeklyComparisonCard } from '../../components/WeeklyComparisonCard';
import { getGoalPresetByIcon } from '../../components/GoalModal';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { MainTabScreenProps } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import { calculateHealthScore, type HealthScoreResult } from '../../utils/healthScore';
import { calculateCurrentPatrimonyVariation } from '../../utils/patrimony';
import { formatCurrency } from '../../utils/currency';
import { DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import {
  matchesPeriodFilter,
  MONTH_NAMES_PT_BR,
  type PeriodFilterType,
} from '../../utils/date';
import type { CategoryId, FinancialGoal, TopExpenseItem, Transaction } from '../../models';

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

/* ══════════════════════════════════════════════════════════════════════════════
   SUB-ABA 1: VISÃO GERAL
   ══════════════════════════════════════════════════════════════════════════════ */
interface OverviewTabProps {
  healthData: HealthScoreResult;
  top3Expenses: Array<{ label: string; amount: number; percentage: number }>;
  currentBalance: number;
  patrimonyVariation: { percent: number; formattedPercent: string };
  goals: FinancialGoal[];
  hideValues: boolean;
  setActiveTab: (tab: ReportTab) => void;
  onNavigatePlanning: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

const ReportsOverviewTab: React.FC<OverviewTabProps> = ({
  healthData,
  top3Expenses,
  currentBalance,
  patrimonyVariation,
  goals,
  hideValues,
  setActiveTab,
  onNavigatePlanning,
  colors,
  isDark,
}) => {
  return (
    <>
      {/* Card 1: Saúde Financeira Compacto */}
      <Animated.View entering={FadeInDown.duration(300)}>
        <AppCard>
          <View style={styles.compactCardRow}>
            <View style={styles.compactCardLeft}>
              <View style={[styles.sectionIconCircle, { backgroundColor: colors.incomeBg }]}>
                <Feather name="activity" size={16} color={colors.income} />
              </View>
              <View>
                <Text style={[styles.compactCardTitle, { color: colors.textPrimary }]}>
                  Saúde Financeira
                </Text>
                <View style={styles.compactScoreRow}>
                  <Text style={[styles.compactScoreText, { color: healthData.statusColor }]}>
                    {healthData.score}
                    <Text style={[styles.compactScoreMax, { color: colors.textSecondary }]}>
                      /100
                    </Text>
                  </Text>
                  <View style={[styles.statusPill, { backgroundColor: healthData.statusBg, marginLeft: spacing.sm }]}>
                    <Text style={[styles.statusPillText, { color: healthData.statusColor }]}>
                      {healthData.statusLabel}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <Pressable
              onPress={() => setActiveTab('health')}
              accessibilityRole="button"
              accessibilityLabel="Ver diagnóstico da saúde financeira"
              style={styles.compactLinkBtn}
            >
              <Text style={[styles.compactLinkText, { color: colors.accent }]}>
                Ver diagnóstico
              </Text>
              <Feather name="chevron-right" size={14} color={colors.accent} />
            </Pressable>
          </View>
        </AppCard>
      </Animated.View>

      {/* Card 2: Resumo Gastos e Patrimônio (2 colunas lado a lado) */}
      <Animated.View entering={FadeInDown.duration(300).delay(60)}>
        <AppCard>
          <View style={styles.twoColRow}>
            {/* Coluna Esquerda: Maior Categoria */}
            <View style={styles.twoColBox}>
              <Text style={[styles.twoColSubtitle, { color: colors.textSecondary }]}>
                Maior Categoria
              </Text>
              <Text style={[styles.twoColHighlight, { color: colors.textPrimary }]} numberOfLines={1}>
                {top3Expenses[0]?.label ?? 'Nenhuma'}
              </Text>
              <AnimatedValue
                value={top3Expenses[0]?.amount ?? 0}
                style={[styles.twoColAmount, { color: colors.expense }]}
                hideValues={hideValues}
              />
              <Text style={[styles.twoColPct, { color: colors.textSecondary }]}>
                {top3Expenses[0] ? `${Math.round(top3Expenses[0].percentage)}% do total` : '0% do total'}
              </Text>
              <Pressable
                onPress={() => setActiveTab('expenses')}
                accessibilityRole="button"
                accessibilityLabel="Ver maiores gastos detalhados"
                style={styles.twoColLinkBtn}
              >
                <Text style={[styles.twoColLinkText, { color: colors.accent }]}>
                  Ver gastos
                </Text>
                <Feather name="chevron-right" size={12} color={colors.accent} />
              </Pressable>
            </View>

            {/* Divisor vertical */}
            <View style={[styles.twoColDivider, { backgroundColor: colors.border }]} />

            {/* Coluna Direita: Patrimônio Atual */}
            <View style={styles.twoColBox}>
              <Text style={[styles.twoColSubtitle, { color: colors.textSecondary }]}>
                Patrimônio Atual
              </Text>
              <AnimatedValue
                value={currentBalance}
                style={[
                  styles.twoColAmountMain,
                  { color: currentBalance < 0 ? colors.danger : isDark ? '#F8FAFC' : colors.textPrimary },
                ]}
                hideValues={hideValues}
              />
              <View
                style={[
                  styles.twoColBadge,
                  {
                    backgroundColor:
                      patrimonyVariation.percent < 0 || currentBalance < 0
                        ? colors.expenseBg
                        : patrimonyVariation.percent > 0
                        ? colors.incomeBg
                        : colors.background,
                  },
                ]}
              >
                <Feather
                  name={
                    patrimonyVariation.percent < 0 || currentBalance < 0
                      ? 'trending-down'
                      : patrimonyVariation.percent > 0
                      ? 'trending-up'
                      : 'minus'
                  }
                  size={11}
                  color={
                    patrimonyVariation.percent < 0 || currentBalance < 0
                      ? colors.expense
                      : patrimonyVariation.percent > 0
                      ? colors.income
                      : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.twoColBadgeText,
                    {
                      color:
                        patrimonyVariation.percent < 0 || currentBalance < 0
                          ? colors.expense
                          : patrimonyVariation.percent > 0
                          ? colors.income
                          : colors.textSecondary,
                    },
                  ]}
                >
                  {patrimonyVariation.formattedPercent}
                </Text>
              </View>
              <Pressable
                onPress={() => setActiveTab('evolution')}
                accessibilityRole="button"
                accessibilityLabel="Ver evolução patrimonial detalhada"
                style={styles.twoColLinkBtn}
              >
                <Text style={[styles.twoColLinkText, { color: colors.accent }]}>
                  Ver evolução
                </Text>
                <Feather name="chevron-right" size={12} color={colors.accent} />
              </Pressable>
            </View>
          </View>
        </AppCard>
      </Animated.View>

      {/* Card 3: Progresso das Metas Compacto */}
      <Animated.View entering={FadeInDown.duration(300).delay(120)}>
        <AppCard>
          <View style={styles.compactCardHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={[styles.sectionIconCircle, { backgroundColor: colors.incomeBg }]}>
                <Feather name="target" size={16} color={colors.income} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Progresso das Metas
              </Text>
            </View>
            <Pressable
              onPress={() => setActiveTab('health')}
              accessibilityRole="button"
              accessibilityLabel="Ver detalhes do progresso das metas"
              style={styles.compactLinkBtn}
            >
              <Text style={[styles.compactLinkText, { color: colors.accent }]}>
                Detalhes
              </Text>
              <Feather name="chevron-right" size={14} color={colors.accent} />
            </Pressable>
          </View>

          {goals.length > 0 ? (
            <View style={styles.compactGoalsList}>
              {goals.slice(0, 3).map((goal) => {
                const pct =
                  goal.targetAmount > 0
                    ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                    : 0;
                return (
                  <View key={goal.id} style={styles.compactGoalItem}>
                    <View style={styles.compactGoalItemHeader}>
                      <Text style={[styles.compactGoalItemTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                        {goal.title}
                      </Text>
                      <Text style={[styles.compactGoalItemPct, { color: colors.textSecondary }]}>
                        {pct}%
                      </Text>
                    </View>
                    <ProgressBar
                      current={goal.currentAmount}
                      target={goal.targetAmount}
                      barColor={goal.color}
                      mode="goal"
                      height={6}
                    />
                  </View>
                );
              })}
            </View>
          ) : (
            <EmptyState
              iconName="target"
              title="Nenhuma meta cadastrada"
              description="Cadastre suas metas na aba Planejamento para acompanhar seu progresso."
              actionLabel="Criar Meta"
              onActionPress={onNavigatePlanning}
            />
          )}
        </AppCard>
      </Animated.View>
    </>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   SUB-ABA 2: SAÚDE FINANCEIRA
   ══════════════════════════════════════════════════════════════════════════════ */
interface HealthTabProps {
  healthData: HealthScoreResult;
  scoreAngleDash: string;
  goals: FinancialGoal[];
  hideValues: boolean;
  onNavigatePlanning: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

const ReportsHealthTab: React.FC<HealthTabProps> = ({
  healthData,
  scoreAngleDash,
  goals,
  hideValues,
  onNavigatePlanning,
  colors,
  isDark,
}) => {
  return (
    <>
      <Animated.View entering={FadeInDown.duration(300)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={[styles.sectionIconCircle, { backgroundColor: colors.incomeBg }]}>
                <Feather name="activity" size={16} color={colors.income} />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Saúde Financeira
                </Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  Índice calculado com base nos seus hábitos
                </Text>
              </View>
            </View>

            <View style={[styles.statusPill, { backgroundColor: healthData.statusBg }]}>
              <Text style={[styles.statusPillText, { color: healthData.statusColor }]}>
                {healthData.statusLabel}
              </Text>
            </View>
          </View>

          {/* Medidor Semicircular SVG */}
          <View
            style={styles.gaugeWrapper}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`Score de Saúde Financeira: ${healthData.score} de 100 pontos. Status ${healthData.statusLabel}.`}
          >
            <Svg width={200} height={115} viewBox="0 0 200 115">
              <Path
                d="M 30 95 A 70 70 0 0 1 170 95"
                fill="none"
                stroke={isDark ? colors.borderLight : colors.divider}
                strokeWidth={14}
                strokeLinecap="round"
              />
              <Path
                d="M 30 95 A 70 70 0 0 1 170 95"
                fill="none"
                stroke={healthData.statusColor}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray={scoreAngleDash}
              />
            </Svg>

            <View style={styles.gaugeCenterTextWrap}>
              <Text style={[styles.gaugeScoreValue, { color: healthData.statusColor }]}>
                {healthData.score}
              </Text>
              <Text style={[styles.gaugeScoreSub, { color: colors.textSecondary }]}>
                de 100 pts
              </Text>
            </View>
          </View>

          {/* Diagnósticos */}
          <View style={[styles.diagnosticsContainer, { borderTopColor: colors.borderLight }]}>
            <Text style={[styles.diagnosticsHeading, { color: colors.textPrimary }]}>
              Diagnóstico detalhado do seu índice
            </Text>

            {healthData.diagnostics.map((diag) => {
              const isPositive = diag.tone === 'positive';
              const isDanger = diag.tone === 'danger';
              const isWarning = diag.tone === 'warning';

              const bg = isDark
                ? isPositive
                  ? 'rgba(16, 185, 129, 0.15)'
                  : isDanger
                  ? 'rgba(239, 68, 68, 0.15)'
                  : isWarning
                  ? 'rgba(245, 158, 11, 0.15)'
                  : 'rgba(20, 184, 166, 0.15)'
                : isPositive
                ? '#F0FDF4'
                : isDanger
                ? '#FEF2F2'
                : isWarning
                ? '#FFFBEB'
                : '#F0FDFA';
              const border = isDark
                ? isPositive
                  ? 'rgba(16, 185, 129, 0.35)'
                  : isDanger
                  ? 'rgba(239, 68, 68, 0.35)'
                  : isWarning
                  ? 'rgba(245, 158, 11, 0.35)'
                  : 'rgba(20, 184, 166, 0.35)'
                : isPositive
                ? '#BBF7D0'
                : isDanger
                ? '#FECACA'
                : isWarning
                ? '#FDE68A'
                : '#99F6E4';
              const iconColor = isPositive
                ? colors.income
                : isDanger
                ? colors.expense
                : isWarning
                ? colors.warningDark
                : isDark
                ? colors.accent
                : colors.headerBg;
              const iconName = isPositive
                ? 'check-circle'
                : isDanger || isWarning
                ? 'alert-triangle'
                : 'info';

              return (
                <View
                  key={diag.id}
                  style={[styles.diagnosticCard, { backgroundColor: bg, borderColor: border }]}
                >
                  <Feather name={iconName} size={18} color={iconColor} style={styles.diagnosticIcon} />
                  <View style={styles.diagnosticTextCol}>
                    <View style={styles.diagnosticTitleRow}>
                      <Text style={[styles.diagnosticTitle, { color: colors.textPrimary }]}>
                        {diag.title}
                      </Text>
                      {diag.metricBadge ? (
                        <View
                          style={[
                            styles.diagnosticBadge,
                            { backgroundColor: isDark ? colors.surfaceSubtle : colors.surface },
                          ]}
                        >
                          <Text style={[styles.diagnosticBadgeText, { color: iconColor }]}>
                            {diag.metricBadge}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[styles.diagnosticDesc, { color: colors.textSecondary }]}>
                      {diag.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </AppCard>
      </Animated.View>

      {/* Metas Ativas */}
      <Animated.View entering={FadeInDown.duration(300).delay(60)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={[styles.sectionIconCircle, { backgroundColor: colors.incomeBg }]}>
                <Feather name="target" size={16} color={colors.income} />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Progresso Percentual das Metas Ativas
                </Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  Média geral de conclusão: {healthData.averageGoalPercent}%
                </Text>
              </View>
            </View>
          </View>

          {goals.length > 0 ? (
            <View style={styles.goalsReportList}>
              {goals.map((goal) => {
                const preset = getGoalPresetByIcon(goal.icon);
                return (
                  <View
                    key={goal.id}
                    style={[styles.goalReportItem, { backgroundColor: colors.surfaceSubtle }]}
                  >
                    <View style={styles.goalReportTopRow}>
                      <View style={styles.goalReportTitleRow}>
                        <View style={[styles.goalIconSmall, { backgroundColor: `${goal.color}20` }]}>
                          <Feather name={preset.iconName} size={14} color={goal.color} />
                        </View>
                        <Text style={[styles.goalReportTitle, { color: colors.textPrimary }]}>
                          {goal.title}
                        </Text>
                      </View>
                      <Text style={[styles.goalReportAmounts, { color: colors.textSecondary }]}>
                        {hideValues
                          ? 'R$ •••••'
                          : `${formatCurrency(goal.currentAmount)} / ${formatCurrency(goal.targetAmount)}`}
                      </Text>
                    </View>
                    <ProgressBar
                      current={goal.currentAmount}
                      target={goal.targetAmount}
                      barColor={goal.color}
                      mode="goal"
                      height={8}
                    />
                  </View>
                );
              })}
            </View>
          ) : (
            <EmptyState
              iconName="target"
              title="Nenhuma meta financeira ativa"
              description="Defina metas na aba Planejamento para acompanhar o progresso percentual nos relatórios."
              actionLabel="Ir para Planejamento"
              onActionPress={onNavigatePlanning}
            />
          )}
        </AppCard>
      </Animated.View>
    </>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   SUB-ABA 3: TOP GASTOS POR CATEGORIA
   ══════════════════════════════════════════════════════════════════════════════ */
interface ExpensesTabProps {
  periodFilter: PeriodFilter;
  setPeriodFilter: (filter: PeriodFilter) => void;
  activePeriodLabel: string;
  periodAnalytics: PeriodAnalyticsResult;
  hideValues: boolean;
  transactions: Transaction[];
  onSelectCategory: (categoryId: CategoryId) => void;
  onNavigateAllTransactions: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

const ReportsExpensesTab: React.FC<ExpensesTabProps> = ({
  periodFilter,
  setPeriodFilter,
  activePeriodLabel,
  periodAnalytics,
  hideValues,
  transactions,
  onSelectCategory,
  onNavigateAllTransactions,
  colors,
  isDark,
}) => {
  return (
    <>
      <Animated.View entering={FadeInDown.duration(300)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={[styles.sectionIconCircle, { backgroundColor: colors.brandTurquoiseLight }]}>
                <Feather name="pie-chart" size={16} color={isDark ? colors.accent : colors.headerBg} />
              </View>
              <View>
                <View style={styles.topGastosTitleRow}>
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                    Maiores Gastos
                  </Text>
                  <View style={[styles.activePeriodBadge, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}>
                    <Feather name="calendar" size={11} color={colors.accent} />
                    <Text style={[styles.activePeriodBadgeText, { color: colors.accent }]}>
                      {activePeriodLabel}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  Distribuição de despesas por categoria
                </Text>
              </View>
            </View>
          </View>

          {/* Seletor Segmentado */}
          <View style={[styles.periodSelectorRow, { backgroundColor: colors.surfaceSubtle }]}>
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
                    active && [styles.periodBtnActive, { backgroundColor: colors.accent }],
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

      {/* Detalhamento por Categoria */}
      <Animated.View entering={FadeInDown.duration(300).delay(60)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={[styles.sectionIconCircle, { backgroundColor: colors.brandTurquoiseLight }]}>
                <Feather name="list" size={16} color={isDark ? colors.accent : colors.primary} />
              </View>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Detalhamento por Categoria
                </Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  Composição proporcional no período selecionado
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.periodSummaryBanner, { backgroundColor: colors.surfaceSubtle }]}>
            <View>
              <Text style={[styles.periodSummaryLabel, { color: colors.textSecondary }]}>
                Total gasto no período ({periodAnalytics.transactionsCount}{' '}
                {periodAnalytics.transactionsCount === 1 ? 'lançamento' : 'lançamentos'})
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
              <Text style={[styles.periodLinkBtnText, { color: colors.accent }]}>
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
                  style={[styles.periodBreakdownItem, { borderBottomColor: colors.borderLight }]}
                >
                  <View style={styles.periodBreakdownLeft}>
                    <CategoryBadge categoryId={item.categoryId} variant="icon" size="sm" />
                    <View>
                      <Text style={[styles.periodBreakdownName, { color: colors.textPrimary }]}>
                        {item.label}
                      </Text>
                      <Text style={[styles.periodBreakdownPct, { color: colors.textSecondary }]}>
                        {item.percentage.toFixed(1).replace('.', ',')}% das despesas no período
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.periodBreakdownAmount, { color: colors.expense }]}>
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

      {/* Card Comparativo Semanal */}
      <Animated.View entering={FadeInDown.duration(300).delay(120)}>
        <WeeklyComparisonCard transactions={transactions} hideValues={hideValues} />
      </Animated.View>
    </>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   TELA PRINCIPAL: ReportsScreen
   ══════════════════════════════════════════════════════════════════════════════ */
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
  }, [periodFilter, effectiveRefDate]);

  const periodAnalytics = useMemo<PeriodAnalyticsResult>(() => {
    const expenses = transactions.filter(
      (tx) => tx.type === 'expense' && matchesPeriodFilter(tx.date, periodFilter, effectiveRefDate),
    );

    const transactionsCount = expenses.length;
    const totalExpense = expenses.reduce((acc, tx) => acc + tx.amount, 0);

    const totalsByCat: Record<string, number> = {};
    for (const tx of expenses) {
      totalsByCat[tx.categoryId] = (totalsByCat[tx.categoryId] ?? 0) + tx.amount;
    }

    const breakdown: PeriodBreakdownItem[] = Object.entries(totalsByCat)
      .map(([catId, amount]) => {
        const meta = getCategoryById(catId as CategoryId);
        const percentage = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
        return {
          categoryId: catId as CategoryId,
          label: meta.label,
          color: meta.color,
          bgColor: meta.bgColor,
          iconName: meta.iconName,
          amount,
          percentage,
        };
      })
      .sort((a, b) => b.amount - a.amount);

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

    const recentItems = [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);

    return {
      transactionsCount,
      totalExpense,
      breakdown,
      top3Expenses: top3ExpensesList,
      recentItems,
    };
  }, [transactions, periodFilter, effectiveRefDate]);

  const scoreAngleDash = useMemo(() => {
    const totalCircumference = 220;
    const filled = (healthData.score / 100) * totalCircumference;
    return `${filled} ${totalCircumference}`;
  }, [healthData.score]);

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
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
              onNavigatePlanning={() => navigation.navigate('Planning')}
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
              onSelectCategory={(categoryId) =>
                navigation.navigate('Transactions', {
                  filterCategoryId: categoryId,
                })
              }
              onNavigateAllTransactions={() => navigation.navigate('Transactions')}
              colors={colors}
              isDark={isDark}
            />
          )}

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

/* ══════════════════════════════════════════════════════════════════════════════
   ESTILOS CONSOLIDADOS
   ══════════════════════════════════════════════════════════════════════════════ */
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Overview Tab
  compactCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  sectionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactCardTitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  compactScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  compactScoreText: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  compactScoreMax: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  statusPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  statusPillText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  compactLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  compactLinkText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  twoColRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  twoColBox: {
    flex: 1,
  },
  twoColSubtitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    marginBottom: 4,
  },
  twoColHighlight: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    marginBottom: 2,
  },
  twoColAmount: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  twoColAmountMain: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    marginBottom: 4,
  },
  twoColPct: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
    marginTop: 2,
    marginBottom: 8,
  },
  twoColDivider: {
    width: 1,
    alignSelf: 'stretch',
    marginHorizontal: spacing.md,
  },
  twoColBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginBottom: 8,
  },
  twoColBadgeText: {
    fontSize: 10,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  twoColLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 'auto',
  },
  twoColLinkText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  compactCardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  compactGoalsList: {
    gap: spacing.sm,
  },
  compactGoalItem: {
    gap: 4,
  },
  compactGoalItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  compactGoalItemTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
    flex: 1,
    marginRight: spacing.sm,
  },
  compactGoalItemPct: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
  },
  // Health Tab
  sectionSubtitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    marginTop: 2,
  },
  gaugeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
    position: 'relative',
  },
  gaugeCenterTextWrap: {
    position: 'absolute',
    bottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeScoreValue: {
    fontSize: 34,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  gaugeScoreSub: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
  },
  diagnosticsContainer: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  diagnosticsHeading: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    marginBottom: 4,
  },
  diagnosticCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  diagnosticIcon: {
    marginTop: 2,
  },
  diagnosticTextCol: {
    flex: 1,
  },
  diagnosticTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  diagnosticTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  diagnosticBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: borderRadius.sm,
  },
  diagnosticBadgeText: {
    fontSize: 9,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  diagnosticDesc: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
    lineHeight: 16,
  },
  goalsReportList: {
    gap: spacing.sm,
  },
  goalReportItem: {
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  goalReportTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalReportTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  goalIconSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalReportTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  goalReportAmounts: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
  },
  // Expenses Tab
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
  },
  periodLinkBtnText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  periodBreakdownList: {
    gap: 0,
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
    gap: spacing.sm,
  },
  periodBreakdownName: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  periodBreakdownPct: {
    fontSize: 10,
    fontFamily: typography.fontFamily.regular,
  },
  periodBreakdownAmount: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
});

export default ReportsScreen;

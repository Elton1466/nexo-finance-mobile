import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppCard } from '../../../components/AppCard';
import { AppButton } from '../../../components/AppButton';
import { EmptyState } from '../../../components/EmptyState';
import { ProgressBar } from '../../../components/ProgressBar';
import { AnimatedValue } from '../../../components';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SectionHeader } from '../../../components/SectionHeader';
import { borderRadius, spacing, typography } from '../../../theme';
import { useTheme } from '../../../contexts/ThemeContext';
import type { FinancialGoal } from '../../../models';
import type { HealthScoreResult } from '../../../utils/healthScore';
import type { ReportTab } from '../ReportsScreen';

export interface ReportsOverviewTabProps {
  healthData: HealthScoreResult;
  top3Expenses: Array<{ label: string; amount: number; percentage: number }>;
  currentBalance: number;
  patrimonyVariation: { percent: number; formattedPercent: string };
  goals: FinancialGoal[];
  hideValues: boolean;
  setActiveTab: (tab: ReportTab) => void;
  onNavigatePlanning: () => void;
}

export const ReportsOverviewTab: React.FC<ReportsOverviewTabProps> = ({
  healthData,
  top3Expenses,
  currentBalance,
  patrimonyVariation,
  goals,
  hideValues,
  setActiveTab,
  onNavigatePlanning,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <>
      {/* Card 1: Saúde Financeira Compacto */}
      <Animated.View entering={FadeInDown.duration(300)}>
        <AppCard>
          <View style={styles.compactCardRow}>
            <View style={styles.compactCardLeft}>
              <View
                style={[
                  styles.sectionIconCircle,
                  { backgroundColor: colors.incomeBg },
                ]}
              >
                <Feather name="activity" size={16} color={colors.income} />
              </View>
              <View>
                <Text
                  style={[
                    styles.compactCardTitle,
                    { color: colors.textPrimary },
                  ]}
                >
                  Saúde Financeira
                </Text>
                <View style={styles.compactScoreRow}>
                  <Text
                    style={[
                      styles.compactScoreText,
                      { color: healthData.statusColor },
                    ]}
                  >
                    {healthData.score}
                    <Text
                      style={[
                        styles.compactScoreMax,
                        { color: colors.textSecondary },
                      ]}
                    >
                      /100
                    </Text>
                  </Text>
                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: healthData.statusBg,
                        marginLeft: spacing.sm,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        { color: healthData.statusColor },
                      ]}
                    >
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
              <Text
                style={[styles.twoColSubtitle, { color: colors.textSecondary }]}
              >
                Maior Categoria
              </Text>
              <Text
                style={[
                  styles.twoColHighlight,
                  { color: colors.textPrimary },
                ]}
                numberOfLines={1}
              >
                {top3Expenses[0]?.label ?? 'Nenhuma'}
              </Text>
              <AnimatedValue
                value={top3Expenses[0]?.amount ?? 0}
                style={[styles.twoColAmount, { color: colors.expense }]}
                hideValues={hideValues}
              />
              <Text
                style={[styles.twoColPct, { color: colors.textSecondary }]}
              >
                {top3Expenses[0]
                  ? `${Math.round(top3Expenses[0].percentage)}% do total`
                  : '0% do total'}
              </Text>
              <Pressable
                onPress={() => setActiveTab('expenses')}
                accessibilityRole="button"
                accessibilityLabel="Ver maiores gastos detalhados"
                style={styles.twoColLinkBtn}
              >
                <Text
                  style={[styles.twoColLinkText, { color: colors.accent }]}
                >
                  Ver gastos
                </Text>
                <Feather name="chevron-right" size={12} color={colors.accent} />
              </Pressable>
            </View>

            {/* Divisor vertical */}
            <View
              style={[
                styles.twoColDivider,
                { backgroundColor: colors.border },
              ]}
            />

            {/* Coluna Direita: Patrimônio Atual */}
            <View style={styles.twoColBox}>
              <Text
                style={[styles.twoColSubtitle, { color: colors.textSecondary }]}
              >
                Patrimônio Atual
              </Text>
              <AnimatedValue
                value={currentBalance}
                style={[
                  styles.twoColAmountMain,
                  {
                    color:
                      currentBalance < 0
                        ? colors.danger
                        : isDark
                        ? '#F8FAFC'
                        : colors.textPrimary,
                  },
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
                <Text
                  style={[styles.twoColLinkText, { color: colors.accent }]}
                >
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
              <View
                style={[
                  styles.sectionIconCircle,
                  { backgroundColor: colors.incomeBg },
                ]}
              >
                <Feather name="target" size={16} color={colors.income} />
              </View>
              <Text
                style={[styles.sectionTitle, { color: colors.textPrimary }]}
              >
                Progresso das Metas
              </Text>
            </View>
            <Pressable
              onPress={() => setActiveTab('health')}
              accessibilityRole="button"
              accessibilityLabel="Ver detalhes do progresso das metas"
              style={styles.compactLinkBtn}
            >
              <Text
                style={[styles.compactLinkText, { color: colors.accent }]}
              >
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
                    ? Math.min(
                        100,
                        Math.round(
                          (goal.currentAmount / goal.targetAmount) * 100,
                        ),
                      )
                    : 0;
                return (
                  <View key={goal.id} style={styles.compactGoalItem}>
                    <View style={styles.compactGoalItemHeader}>
                      <Text
                        style={[
                          styles.compactGoalItemTitle,
                          { color: colors.textPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        {goal.title}
                      </Text>
                      <Text
                        style={[
                          styles.compactGoalItemPct,
                          { color: colors.textSecondary },
                        ]}
                      >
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

const styles = StyleSheet.create({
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
});

export default ReportsOverviewTab;

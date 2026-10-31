import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { AppCard } from '../../../components/AppCard';
import { EmptyState } from '../../../components/EmptyState';
import { ProgressBar } from '../../../components/ProgressBar';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { getGoalPresetByIcon } from '../../../components/GoalModal';
import { formatCurrency } from '../../../utils/currency';
import { borderRadius, spacing, typography } from '../../../theme';
import { useTheme } from '../../../contexts/ThemeContext';
import type { FinancialGoal } from '../../../models';
import type { HealthScoreResult } from '../../../utils/healthScore';

export interface ReportsHealthTabProps {
  healthData: HealthScoreResult;
  scoreAngleDash: string;
  goals: FinancialGoal[];
  hideValues: boolean;
  onNavigatePlanning: () => void;
}

export const ReportsHealthTab: React.FC<ReportsHealthTabProps> = ({
  healthData,
  scoreAngleDash,
  goals,
  hideValues,
  onNavigatePlanning,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <>
      {/* Saúde Financeira Detalhado */}
      <Animated.View entering={FadeInDown.duration(300)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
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
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Saúde Financeira
                </Text>
                <Text
                  style={[
                    styles.sectionSubtitle,
                    { color: colors.textSecondary },
                  ]}
                >
                  Índice calculado com base nos seus hábitos
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.statusPill,
                { backgroundColor: healthData.statusBg },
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

          {/* Medidor Semicircular SVG */}
          <View
            style={styles.gaugeWrapper}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`Score de Saúde Financeira: ${healthData.score} de 100 pontos. Status ${healthData.statusLabel}.`}
          >
            <Svg width={200} height={115} viewBox="0 0 200 115">
              {/* Trilho de fundo */}
              <Path
                d="M 30 95 A 70 70 0 0 1 170 95"
                fill="none"
                stroke={isDark ? colors.borderLight : colors.divider}
                strokeWidth={14}
                strokeLinecap="round"
              />
              {/* Arco preenchido proporcional ao score */}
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
              <Text
                style={[
                  styles.gaugeScoreValue,
                  { color: healthData.statusColor },
                ]}
              >
                {healthData.score}
              </Text>
              <Text
                style={[
                  styles.gaugeScoreSub,
                  { color: colors.textSecondary },
                ]}
              >
                de 100 pts
              </Text>
            </View>
          </View>

          {/* Explicação Contextual do Score */}
          <View
            style={[
              styles.diagnosticsContainer,
              { borderTopColor: colors.borderLight },
            ]}
          >
            <Text
              style={[
                styles.diagnosticsHeading,
                { color: colors.textPrimary },
              ]}
            >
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
                  style={[
                    styles.diagnosticCard,
                    { backgroundColor: bg, borderColor: border },
                  ]}
                >
                  <Feather
                    name={iconName}
                    size={18}
                    color={iconColor}
                    style={styles.diagnosticIcon}
                  />
                  <View style={styles.diagnosticTextCol}>
                    <View style={styles.diagnosticTitleRow}>
                      <Text
                        style={[
                          styles.diagnosticTitle,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {diag.title}
                      </Text>
                      {diag.metricBadge ? (
                        <View
                          style={[
                            styles.diagnosticBadge,
                            {
                              backgroundColor: isDark
                                ? colors.surfaceSubtle
                                : colors.surface,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.diagnosticBadgeText,
                              { color: iconColor },
                            ]}
                          >
                            {diag.metricBadge}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text
                      style={[
                        styles.diagnosticDesc,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {diag.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </AppCard>
      </Animated.View>

      {/* Progresso Percentual das Metas Ativas */}
      <Animated.View entering={FadeInDown.duration(300).delay(60)}>
        <AppCard>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View
                style={[
                  styles.sectionIconCircle,
                  { backgroundColor: colors.incomeBg },
                ]}
              >
                <Feather name="target" size={16} color={colors.income} />
              </View>
              <View>
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Progresso Percentual das Metas Ativas
                </Text>
                <Text
                  style={[
                    styles.sectionSubtitle,
                    { color: colors.textSecondary },
                  ]}
                >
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
                    style={[
                      styles.goalReportItem,
                      { backgroundColor: colors.surfaceSubtle },
                    ]}
                  >
                    <View style={styles.goalReportTopRow}>
                      <View style={styles.goalReportTitleRow}>
                        <View
                          style={[
                            styles.goalIconSmall,
                            { backgroundColor: `${goal.color}20` },
                          ]}
                        >
                          <Feather
                            name={preset.iconName}
                            size={14}
                            color={goal.color}
                          />
                        </View>
                        <Text
                          style={[
                            styles.goalReportTitle,
                            { color: colors.textPrimary },
                          ]}
                        >
                          {goal.title}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.goalReportAmounts,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {hideValues
                          ? 'R$ •••••'
                          : `${formatCurrency(
                              goal.currentAmount,
                            )} / ${formatCurrency(goal.targetAmount)}`}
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
  gaugeWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    position: 'relative',
    height: 120,
  },
  gaugeCenterTextWrap: {
    position: 'absolute',
    top: 52,
    alignItems: 'center',
  },
  gaugeScoreValue: {
    fontSize: 34,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    lineHeight: 38,
  },
  gaugeScoreSub: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  diagnosticsContainer: {
    borderTopWidth: 1,
    paddingTop: spacing.md,
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  diagnosticsHeading: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    marginBottom: 4,
  },
  diagnosticCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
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
    marginBottom: 4,
  },
  diagnosticTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    flex: 1,
  },
  diagnosticBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
    borderRadius: borderRadius.sm,
  },
  diagnosticBadgeText: {
    fontSize: 10,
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
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  goalReportTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  goalReportTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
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
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  goalReportAmounts: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
});

export default ReportsHealthTab;

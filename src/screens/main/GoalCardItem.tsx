import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { ProgressBar } from '../../components/ProgressBar';
import { getGoalPresetByIcon } from '../../components/GoalModal';
import { formatCurrency } from '../../utils/currency';
import { isoToBRDate } from '../../utils/date';
import type { FinancialGoal } from '../../models';
import { styles } from './PlanningScreen.styles';

export interface GoalCardItemProps {
  goal: FinancialGoal;
  onPress: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

export const GoalCardItem: React.FC<GoalCardItemProps> = ({
  goal,
  onPress,
  colors,
  isDark,
}) => {
  const preset = getGoalPresetByIcon(goal.icon);

  const realPct =
    goal.targetAmount > 0
      ? (goal.currentAmount / goal.targetAmount) * 100
      : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const isCompleted = realPct >= 100;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Meta ${goal.title}, acumulado ${formatCurrency(
        goal.currentAmount,
      )} de ${formatCurrency(goal.targetAmount)}, ${Math.round(
        realPct,
      )}% concluído. Toque para editar, aportar ou excluir.`}
      style={({ pressed }) => [
        styles.goalCard,
        {
          backgroundColor: isDark ? '#1E293B' : colors.surfaceSubtle,
          borderColor: isDark ? colors.border : colors.borderLight,
        },
        pressed && {
          backgroundColor: isDark ? '#243248' : colors.borderLight,
          opacity: 0.9,
        },
      ]}
    >
      <View style={styles.goalCardRow}>
        <View
          style={[
            styles.goalIconCircle,
            {
              backgroundColor: isDark
                ? `${goal.color || preset.color}25`
                : preset.bgColor,
            },
          ]}
        >
          <Feather
            name={preset.iconName}
            size={18}
            color={goal.color || preset.color}
          />
        </View>

        <View style={styles.goalContentCol}>
          <View style={styles.goalTopRow}>
            <Text
              style={[
                styles.goalTitle,
                { color: isDark ? '#F8FAFC' : colors.textPrimary },
              ]}
              numberOfLines={1}
            >
              {goal.title}
            </Text>
            <View
              style={[
                styles.goalPctPill,
                {
                  backgroundColor: isCompleted
                    ? colors.incomeBg
                    : isDark
                    ? `${goal.color || preset.color}25`
                    : preset.bgColor,
                },
              ]}
            >
              <Text
                style={[
                  styles.goalPctText,
                  {
                    color: isCompleted
                      ? colors.income
                      : goal.color || preset.color,
                  },
                ]}
              >
                {Math.round(realPct)}%
              </Text>
            </View>
          </View>

          <ProgressBar
            current={goal.currentAmount}
            target={goal.targetAmount}
            mode="goal"
            barColor={isCompleted ? colors.income : goal.color || preset.color}
            showPercentageLabel={false}
            height={8}
            style={styles.goalProgressBar}
          />

          <View style={styles.goalAmountsRow}>
            <Text
              style={[
                styles.goalCurrentText,
                { color: isDark ? '#CBD5E1' : colors.textSecondary },
              ]}
            >
              <Text
                style={[
                  styles.goalSavedStrong,
                  { color: goal.color || preset.color },
                ]}
              >
                {formatCurrency(goal.currentAmount)}
              </Text>{' '}
              / {formatCurrency(goal.targetAmount)}
            </Text>

            {isCompleted ? (
              <Text
                style={[styles.goalCompletedText, { color: colors.income }]}
              >
                Concluída!
              </Text>
            ) : (
              <Text
                style={[
                  styles.goalRemainingText,
                  { color: isDark ? '#CBD5E1' : colors.textSecondary },
                ]}
              >
                Faltam {formatCurrency(remaining)}
              </Text>
            )}
          </View>

          {goal.deadline ? (
            <Text
              style={[
                styles.goalDeadlineText,
                { color: isDark ? '#94A3B8' : colors.textMuted },
              ]}
            >
              Prazo: {isoToBRDate(goal.deadline)}
            </Text>
          ) : null}
        </View>

        <Feather
          name="chevron-right"
          size={16}
          color={isDark ? '#94A3B8' : colors.textSecondary}
          style={styles.goalChevron}
        />
      </View>
    </Pressable>
  );
};

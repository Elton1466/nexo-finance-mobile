import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import {
  borderRadius,
  motion,
  spacing,
  typography,
} from '../../../theme';
import { AppCard } from '../../../components';
import { formatCurrency, getMonthYearCompact, WEEK_DAYS_SHORT_PT_BR } from '../../../utils';
import type { ThemeColors } from '../../../theme';

export interface DashboardExpensesCalendarProps {
  calendarCursor: { year: number; month: number };
  onPrevMonth: () => void;
  onNextMonth: () => void;
  calendarCells: Array<number | null>;
  dailyExpensesMap: Record<number, number>;
  selectedCalendarDay: number | null;
  onSelectCalendarDay: (day: number) => void;
  getDayIntensity: (day: number) => 0 | 1 | 2 | 3;
  intensityStyles: Record<
    0 | 1 | 2 | 3,
    { bg: string; text: string; dot: string }
  >;
  colors: ThemeColors;
  isDark: boolean;
}

export const DashboardExpensesCalendar: React.FC<DashboardExpensesCalendarProps> = ({
  calendarCursor,
  onPrevMonth,
  onNextMonth,
  calendarCells,
  dailyExpensesMap,
  selectedCalendarDay,
  onSelectCalendarDay,
  getDayIntensity,
  intensityStyles,
  colors,
  isDark,
}) => {
  return (
    <Animated.View entering={FadeInDown.duration(300).delay(motion.duration.stagger * 4)}>
      <AppCard>
        <View style={styles.calendarHeaderRow}>
          <View style={styles.cardHeaderTitleGroup}>
            <View
              style={[
                styles.cardHeaderIcon,
                { backgroundColor: colors.brandTurquoiseLight },
              ]}
            >
              <Feather name="calendar" size={16} color={isDark ? colors.accent : colors.headerBg} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Calendário de gastos</Text>
          </View>

          <View style={styles.calendarNavRow}>
            <Pressable
              onPress={onPrevMonth}
              accessibilityRole="button"
              accessibilityLabel="Mês anterior"
              hitSlop={8}
              style={[styles.calendarNavBtn, { backgroundColor: colors.surfaceSubtle }]}
            >
              <Feather
                name="chevron-left"
                size={16}
                color={colors.textSecondary}
              />
            </Pressable>
            <Text style={[styles.calendarMonthLabel, { color: colors.textPrimary }]}>
              {getMonthYearCompact(
                calendarCursor.year,
                calendarCursor.month,
              )}
            </Text>
            <Pressable
              onPress={onNextMonth}
              accessibilityRole="button"
              accessibilityLabel="Próximo mês"
              hitSlop={8}
              style={[styles.calendarNavBtn, { backgroundColor: colors.surfaceSubtle }]}
            >
              <Feather
                name="chevron-right"
                size={16}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>
        </View>

        {/* Cabeçalho dias da semana */}
        <View style={styles.weekDaysRow}>
          {WEEK_DAYS_SHORT_PT_BR.map((dayName) => (
            <Text key={dayName} style={[styles.weekDayLabel, { color: colors.textSecondary }]}>
              {dayName}
            </Text>
          ))}
        </View>

        {/* Grade de dias do mês */}
        <View style={styles.calendarGrid}>
          {calendarCells.map((day, idx) => {
            if (day === null) {
              return <View key={`empty-${idx}`} style={styles.calendarCell} />;
            }

            const lvl = getDayIntensity(day);
            const styleTokens = intensityStyles[lvl];
            const dayExpense = dailyExpensesMap[day] ?? 0;
            const isSelectedDay = selectedCalendarDay === day;

            return (
              <Pressable
                key={`day-${day}`}
                onPress={() => onSelectCalendarDay(day)}
                accessibilityRole="button"
                accessibilityLabel={
                  dayExpense > 0
                    ? `Dia ${day}, gasto total de ${formatCurrency(dayExpense)}`
                    : `Dia ${day}, sem gastos registrados`
                }
                style={styles.calendarCell}
              >
                <View
                  style={[
                    styles.dayCircle,
                    { backgroundColor: styleTokens.bg },
                    isSelectedDay && { borderWidth: 2, borderColor: colors.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumberText,
                      { color: styleTokens.text },
                      lvl > 0 && styles.dayNumberBold,
                    ]}
                  >
                    {day}
                  </Text>
                </View>
                {lvl > 0 ? (
                  <View
                    style={[
                      styles.expenseDot,
                      { backgroundColor: styleTokens.dot },
                    ]}
                  />
                ) : (
                  <View style={styles.expenseDotPlaceholder} />
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Detalhe do dia selecionado */}
        {selectedCalendarDay !== null ? (
          <View style={[styles.selectedDayBanner, { backgroundColor: colors.surfaceSubtle }]}>
            <Text style={[styles.selectedDayText, { color: colors.textSecondary }]}>
              Dia {String(selectedCalendarDay).padStart(2, '0')}:{' '}
              <Text style={[styles.selectedDayAmount, { color: colors.textPrimary }]}>
                {(dailyExpensesMap[selectedCalendarDay] ?? 0) > 0
                  ? `${formatCurrency(dailyExpensesMap[selectedCalendarDay] ?? 0)} em despesas`
                  : 'Nenhuma despesa registrada neste dia'}
              </Text>
            </Text>
          </View>
        ) : null}

        {/* Legenda de intensidade */}
        <View style={[styles.legendRow, { borderTopColor: colors.borderLight }]}>
          <Text style={[styles.legendCaption, { color: colors.textSecondary }]}>Intensidade de gastos:</Text>
          <View style={styles.legendBadgeItem}>
            <View
              style={[styles.legendSwatch, { backgroundColor: isDark ? 'rgba(0, 159, 227, 0.20)' : '#EAF6FB' }]}
            />
            <Text style={[styles.legendItemText, { color: colors.textSecondary }]}>baixo</Text>
          </View>
          <View style={styles.legendBadgeItem}>
            <View
              style={[styles.legendSwatch, { backgroundColor: isDark ? 'rgba(0, 159, 227, 0.40)' : '#BCE5F6' }]}
            />
            <Text style={[styles.legendItemText, { color: colors.textSecondary }]}>médio</Text>
          </View>
          <View style={styles.legendBadgeItem}>
            <View
              style={[styles.legendSwatch, { backgroundColor: colors.accent }]}
            />
            <Text style={[styles.legendItemText, { color: colors.textSecondary }]}>alto</Text>
          </View>
        </View>
      </AppCard>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  calendarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  cardHeaderTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardHeaderIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
  },
  calendarNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  calendarNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarMonthLabel: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.xs,
    paddingHorizontal: spacing.xs,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.xs,
    paddingBottom: spacing.xs,
  },
  weekDayLabel: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xxs,
    width: 34,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  calendarCell: {
    width: 38,
    alignItems: 'center',
    paddingVertical: 3,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumberText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
  },
  dayNumberBold: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  expenseDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 2,
  },
  expenseDotPlaceholder: {
    width: 4,
    height: 4,
    marginTop: 2,
  },
  selectedDayBanner: {
    marginTop: spacing.md,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  selectedDayText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
  },
  selectedDayAmount: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
  legendCaption: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xxs,
    marginRight: 4,
  },
  legendBadgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  legendItemText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xxs,
  },
});

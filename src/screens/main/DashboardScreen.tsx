import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { borderRadius, motion, spacing, typography } from '../../theme';
import { AnimatedValue } from '../../components/AnimatedValue';
import { AppCard } from '../../components/AppCard';
import { CategoryBadge } from '../../components/CategoryBadge';
import { EmptyState } from '../../components/EmptyState';
import { GlobalHeader } from '../../components/GlobalHeader';
import { TopExpensesPie } from '../../components/TopExpensesPie';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  extractYearMonth,
  formatCurrency,
  formatDateShort,
  getMonthYearCompact,
  WEEK_DAYS_SHORT_PT_BR,
} from '../../utils';
import { getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, Transaction } from '../../models';

type Props = MainTabScreenProps<'Dashboard'>;

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user, toggleHideBalance } = useAuth();
  const {
    transactions,
    monthlyBalance,
    monthlyIncome,
    monthlyExpenses,
    top3Expenses,
    openTransactionModal,
  } = useFinance();

  const isHidden = user?.hideBalance ?? false;
  const firstName = user?.name?.split(' ')[0] ?? 'Usuário';
  const recentTransactions: Transaction[] = transactions.slice(0, 6);

  const initialCalendarMonth = useMemo(() => {
    const firstExpense = transactions.find((t) => t.type === 'expense');
    if (firstExpense) {
      const ym = extractYearMonth(firstExpense.date);
      if (ym) return { year: ym.year, month: ym.month - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [transactions]);

  const [calendarCursor, setCalendarCursor] = useState(initialCalendarMonth);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);
  const hasInitializedCursorRef = useRef(false);

  useEffect(() => {
    if (!hasInitializedCursorRef.current && transactions.length > 0) {
      const firstExpense = transactions.find((t) => t.type === 'expense');
      if (firstExpense) {
        const ym = extractYearMonth(firstExpense.date);
        if (ym) {
          setCalendarCursor({ year: ym.year, month: ym.month - 1 });
          setSelectedCalendarDay(null);
          hasInitializedCursorRef.current = true;
        }
      }
    }
  }, [transactions]);

  const { dailyExpensesMap, calendarCells } = useMemo(() => {
    const { year, month } = calendarCursor;
    const firstWeekDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const map: Record<number, number> = {};

    for (const tx of transactions) {
      if (tx.type === 'expense') {
        const ym = extractYearMonth(tx.date);
        if (ym && ym.year === year && ym.month === month + 1) {
          const dayMatch = tx.date.match(/(?:^\d{4}-\d{2}-(\d{2}))|(?:^(\d{2})\/\d{2}\/\d{4})/);
          const dayStr = dayMatch ? dayMatch[1] || dayMatch[2] : null;
          const dayNum = dayStr ? parseInt(dayStr, 10) : new Date(tx.date).getDate();
          if (dayNum >= 1 && dayNum <= 31) {
            map[dayNum] = (map[dayNum] ?? 0) + tx.amount;
          }
        }
      }
    }

    const cells: Array<number | null> = [
      ...Array<null>(firstWeekDay).fill(null),
      ...Array.from({ length: totalDays }, (_, idx) => idx + 1),
    ];
    while (cells.length % 7 !== 0) cells.push(null);

    return {
      dailyExpensesMap: map,
      calendarCells: cells,
    };
  }, [calendarCursor, transactions]);

  const handlePrevMonth = () => {
    setSelectedCalendarDay(null);
    setCalendarCursor((prev) => (prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 }));
  };

  const handleNextMonth = () => {
    setSelectedCalendarDay(null);
    setCalendarCursor((prev) => (prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 }));
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.contentContainer, { paddingBottom: 100 + insets.bottom }]}
      showsVerticalScrollIndicator={false}
    >
      <GlobalHeader
        variant="dashboard"
        title={`Olá, ${firstName}!`}
        avatarUri={user?.avatarUri}
        onPressSettings={() => navigation.navigate('Settings')}
      >
        <View style={{ height: 24 }} />
      </GlobalHeader>

      {/* ── Card Principal: Saldo ── */}
      <Animated.View entering={FadeInDown.duration(300).delay(motion.duration.stagger * 1)} style={styles.balanceWrapper}>
        <AppCard padding={0}>
          <View style={styles.balanceTop}>
            <View style={styles.rowBetween}>
              <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>Resultado do Mês</Text>
              <Pressable onPress={() => void toggleHideBalance()} style={styles.visibilityBtn} hitSlop={8} accessibilityLabel="Ocultar ou exibir saldo">
                <Feather name={isHidden ? 'eye-off' : 'eye'} size={15} color={colors.textSecondary} />
                <Text style={[styles.visibilityBtnText, { color: colors.textSecondary }]}>{isHidden ? 'Mostrar' : 'Ocultar'}</Text>
              </Pressable>
            </View>
            <AnimatedValue
              value={monthlyBalance}
              hidden={isHidden}
              style={[styles.balanceAmount, { color: monthlyBalance < 0 ? colors.expense : colors.textPrimary }]}
            />
          </View>

          <View style={[styles.hDivider, { backgroundColor: colors.borderLight }]} />

          <View style={styles.metricsRow}>
            <View style={styles.metricCol}>
              <View style={[styles.metricIcon, { backgroundColor: colors.incomeBg }]}>
                <Feather name="trending-up" size={15} color={colors.income} />
              </View>
              <View>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Receitas</Text>
                <AnimatedValue value={monthlyIncome} hidden={isHidden} style={[styles.metricValue, { color: colors.income }]} />
              </View>
            </View>
            <View style={[styles.vDivider, { backgroundColor: colors.borderLight }]} />
            <View style={styles.metricCol}>
              <View style={[styles.metricIcon, { backgroundColor: colors.expenseBg }]}>
                <Feather name="trending-down" size={15} color={colors.expense} />
              </View>
              <View>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Despesas</Text>
                <AnimatedValue value={monthlyExpenses} hidden={isHidden} style={[styles.metricValue, { color: colors.expense }]} />
              </View>
            </View>
          </View>
        </AppCard>
      </Animated.View>

      <View style={styles.sectionsContainer}>
        {/* ── Últimas Transações ── */}
        <Animated.View entering={FadeInDown.duration(300).delay(motion.duration.stagger * 2)}>
          <AppCard>
            <View style={styles.rowBetween}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Últimas transações</Text>
              <Text style={[styles.counterText, { color: colors.textSecondary }]}>{transactions.length} total</Text>
            </View>

            {recentTransactions.length > 0 ? (
              <View style={{ marginTop: spacing.sm }}>
                {recentTransactions.map((tx, idx) => {
                  const meta = getCategoryById(tx.categoryId);
                  return (
                    <Pressable
                      key={tx.id}
                      onPress={() => openTransactionModal(tx)}
                      style={({ pressed }) => [
                        styles.txRow,
                        idx < recentTransactions.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
                        pressed && { backgroundColor: colors.surfaceSubtle },
                      ]}
                    >
                      <CategoryBadge categoryId={tx.categoryId} variant="icon" size="md" />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.txTitle, { color: colors.textPrimary }]} numberOfLines={1}>{tx.title || meta.label}</Text>
                        <Text style={[styles.txDate, { color: colors.textSecondary }]}>{formatDateShort(tx.date)}</Text>
                      </View>
                      <Text style={[styles.txAmount, { color: tx.type === 'income' ? colors.income : colors.expense }]}>
                        {isHidden ? 'R$ ••••' : formatCurrency(tx.amount, true, tx.type)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <EmptyState iconName="clock" title="Sem lançamentos" description="Suas transações aparecerão aqui." />
            )}
          </AppCard>
        </Animated.View>

        {/* ── Top 3 Maiores Gastos ── */}
        <Animated.View entering={FadeInDown.duration(300).delay(motion.duration.stagger * 3)}>
          <AppCard>
            <View style={[styles.cardHeaderTitleGroup, { marginBottom: spacing.md }]}>
              <View style={[styles.cardHeaderIcon, { backgroundColor: colors.brandTurquoiseLight }]}>
                <Feather name="pie-chart" size={16} color={isDark ? colors.accent : colors.headerBg} />
              </View>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Top 3 maiores gastos mensais</Text>
            </View>
            <TopExpensesPie
              top3Expenses={top3Expenses}
              totalMonthlyExpenses={monthlyExpenses}
              hideValues={isHidden}
              onSelectCategory={(catId) => navigation.navigate('Transactions', { filterCategoryId: catId })}
            />
          </AppCard>
        </Animated.View>

        {/* ── Calendário de Gastos ── */}
        <Animated.View entering={FadeInDown.duration(300).delay(motion.duration.stagger * 4)}>
          <AppCard>
            <View style={[styles.rowBetween, { marginBottom: spacing.md }]}>
              <View style={styles.cardHeaderTitleGroup}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: colors.brandTurquoiseLight }]}>
                  <Feather name="calendar" size={16} color={isDark ? colors.accent : colors.headerBg} />
                </View>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Calendário de gastos</Text>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Pressable onPress={handlePrevMonth} hitSlop={8} style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle }]}>
                  <Feather name="chevron-left" size={16} color={colors.textSecondary} />
                </Pressable>
                <Text style={[styles.monthLabel, { color: colors.textPrimary }]}>{getMonthYearCompact(calendarCursor.year, calendarCursor.month)}</Text>
                <Pressable onPress={handleNextMonth} hitSlop={8} style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle }]}>
                  <Feather name="chevron-right" size={16} color={colors.textSecondary} />
                </Pressable>
              </View>
            </View>

            {/* Cabeçalho dos dias da semana */}
            <View style={styles.weekRow}>
              {WEEK_DAYS_SHORT_PT_BR.map((wd, i) => (
                <Text key={`wd-${i}`} style={[styles.weekDayText, { color: colors.textSecondary }]}>{wd}</Text>
              ))}
            </View>

            {/* Células do Calendário */}
            <View style={styles.cellsGrid}>
              {calendarCells.map((day, idx) => {
                if (day === null) return <View key={`empty-${idx}`} style={styles.dayCell} />;
                const isSelected = selectedCalendarDay === day;
                const hasExpense = (dailyExpensesMap[day] ?? 0) > 0;
                return (
                  <Pressable
                    key={`day-${day}`}
                    onPress={() => setSelectedCalendarDay((prev) => (prev === day ? null : day))}
                    hitSlop={4}
                    accessibilityRole="button"
                    accessibilityLabel={
                      hasExpense
                        ? `Dia ${day}, com despesas: ${formatCurrency(dailyExpensesMap[day] ?? 0)}`
                        : `Dia ${day}, sem despesas`
                    }
                    accessibilityState={{ selected: isSelected }}
                    style={[
                      styles.dayCell,
                      isSelected
                        ? { backgroundColor: '#18A4E0', borderColor: '#18A4E0', borderWidth: 1 }
                        : { backgroundColor: 'transparent', borderColor: 'transparent', borderWidth: 1 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: isSelected ? '#FFFFFF' : colors.text,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {day}
                    </Text>
                    <View
                      style={[
                        styles.dayDot,
                        {
                          backgroundColor: hasExpense
                            ? isSelected
                              ? '#FFFFFF'
                              : '#18A4E0'
                            : 'transparent',
                        },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>

            {/* Detalhe do Dia Selecionado */}
            {selectedCalendarDay !== null && (
              <View style={[styles.dayDetailBox, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}>
                <Text style={[styles.dayDetailTitle, { color: colors.textPrimary }]}>
                  Dia {selectedCalendarDay} de {getMonthYearCompact(calendarCursor.year, calendarCursor.month)}
                </Text>
                <Text style={[styles.dayDetailAmount, { color: colors.expense }]}>
                  Gasto total: {formatCurrency(dailyExpensesMap[selectedCalendarDay] ?? 0)}
                </Text>
              </View>
            )}
          </AppCard>
        </Animated.View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  contentContainer: { paddingBottom: 100 },
  balanceWrapper: { paddingHorizontal: spacing.lg, marginTop: -spacing.xl },
  balanceTop: { padding: spacing.lg },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  balanceAmount: { fontSize: typography.fontSize.xxl, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginTop: spacing.xs },
  visibilityBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  visibilityBtnText: { fontSize: typography.fontSize.xs },
  hDivider: { height: 1 },
  vDivider: { width: 1 },
  metricsRow: { flexDirection: 'row', paddingVertical: spacing.md },
  metricCol: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg },
  metricIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  metricLabel: { fontSize: 11, fontFamily: typography.fontFamily.medium },
  metricValue: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  sectionsContainer: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.lg },
  cardTitle: { fontFamily: typography.fontFamily.bold, fontSize: typography.fontSize.md, fontWeight: '700' },
  counterText: { fontSize: typography.fontSize.xs },
  cardHeaderTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardHeaderIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  txTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.medium },
  txDate: { fontSize: 11, marginTop: 2 },
  txAmount: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  navBtn: { padding: 4, borderRadius: borderRadius.sm },
  monthLabel: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  weekDayText: { width: 34, textAlign: 'center', fontSize: 10, fontFamily: typography.fontFamily.medium },
  cellsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  dayCell: { width: 34, height: 34, borderRadius: borderRadius.sm, alignItems: 'center', justifyContent: 'center', marginVertical: 2 },
  dayText: { fontSize: 11, fontFamily: typography.fontFamily.medium },
  dayDot: { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
  dayDetailBox: { marginTop: spacing.md, padding: spacing.sm, borderRadius: borderRadius.sm, borderWidth: 1, alignItems: 'center' },
  dayDetailTitle: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold },
  dayDetailAmount: { fontSize: typography.fontSize.xs, fontWeight: '700', marginTop: 2 },
});

export default DashboardScreen;

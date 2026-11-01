import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  colors,
  spacing,
  typography,
} from '../../theme';
import {
  AppCard,
  GlobalHeader,
  TopExpensesPie,
} from '../../components';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { motion } from '../../theme';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  extractYearMonth,
} from '../../utils';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, Transaction } from '../../models';
import {
  DashboardBalanceCard,
  DashboardExpensesCalendar,
  DashboardRecentTransactions,
} from './dashboard';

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
      if (ym) {
        return { year: ym.year, month: ym.month - 1 };
      }
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [transactions]);

  const [calendarCursor, setCalendarCursor] = useState<{
    year: number;
    month: number;
  }>(initialCalendarMonth);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);

  const hasInitializedCursorRef = useRef<boolean>(false);
  useEffect(() => {
    if (!hasInitializedCursorRef.current && transactions.length > 0) {
      const firstExpense = transactions.find((t) => t.type === 'expense');
      if (firstExpense) {
        const ym = extractYearMonth(firstExpense.date);
        if (ym) {
          setCalendarCursor({ year: ym.year, month: ym.month - 1 });
          hasInitializedCursorRef.current = true;
        }
      }
    }
  }, [transactions]);

  const { dailyExpensesMap, maxDailyExpense, calendarCells } = useMemo(() => {
    const { year, month } = calendarCursor;
    const firstWeekDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const map: Record<number, number> = {};

    for (const tx of transactions) {
      if (tx.type === 'expense') {
        const ym = extractYearMonth(tx.date);
        if (ym && ym.year === year && ym.month === month + 1) {
          const dayMatch = tx.date.match(
            /(?:^\d{4}-\d{2}-(\d{2}))|(?:^(\d{2})\/\d{2}\/\d{4})/,
          );
          const dayStr = dayMatch ? dayMatch[1] || dayMatch[2] : null;
          const dayNum = dayStr ? parseInt(dayStr, 10) : new Date(tx.date).getDate();
          if (dayNum >= 1 && dayNum <= 31) {
            map[dayNum] = (map[dayNum] ?? 0) + tx.amount;
          }
        }
      }
    }

    const maxVal = Math.max(0, ...Object.values(map));
    const cells: Array<number | null> = [
      ...Array<null>(firstWeekDay).fill(null),
      ...Array.from({ length: totalDays }, (_, idx) => idx + 1),
    ];
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    return {
      dailyExpensesMap: map,
      maxDailyExpense: maxVal,
      calendarCells: cells,
    };
  }, [calendarCursor, transactions]);

  const intensityStyles: Record<
    0 | 1 | 2 | 3,
    { bg: string; text: string; dot: string }
  > = useMemo(
    () => ({
      0: { bg: 'transparent', text: colors.textPrimary, dot: 'transparent' },
      1: {
        bg: isDark ? 'rgba(0, 159, 227, 0.20)' : '#EAF6FB',
        text: isDark ? colors.textPrimary : colors.primary,
        dot: colors.accent,
      },
      2: {
        bg: isDark ? 'rgba(0, 159, 227, 0.40)' : '#BCE5F6',
        text: isDark ? colors.textPrimary : colors.primary,
        dot: colors.accent,
      },
      3: { bg: colors.accent, text: '#FFFFFF', dot: '#FFFFFF' },
    }),
    [colors, isDark],
  );

  const getDayIntensity = (day: number): 0 | 1 | 2 | 3 => {
    const amount = dailyExpensesMap[day] ?? 0;
    if (amount <= 0 || maxDailyExpense <= 0) {
      return 0;
    }
    const ratio = amount / maxDailyExpense;
    if (ratio >= 0.75) return 3;
    if (ratio >= 0.4) return 2;
    return 1;
  };

  const handlePrevMonth = () => {
    setSelectedCalendarDay(null);
    setCalendarCursor((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 },
    );
  };

  const handleNextMonth = () => {
    setSelectedCalendarDay(null);
    setCalendarCursor((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 },
    );
  };

  const handleSelectTopCategory = (categoryId: CategoryId) => {
    navigation.navigate('Transactions', { filterCategoryId: categoryId });
  };

  return (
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
        variant="dashboard"
        title={`Olá, ${firstName}!`}
        avatarUri={user?.avatarUri}
        onPressSettings={() => navigation.navigate('Settings')}
        onPressProfile={() => navigation.navigate('ProfileEdit')}
      >
        <View style={styles.headerBottomSpacer} />
      </GlobalHeader>

      {/* ── Card Principal: Saldo e Métricas ── */}
      <DashboardBalanceCard
        monthlyBalance={monthlyBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpenses={monthlyExpenses}
        isHidden={isHidden}
        onToggleHideBalance={() => void toggleHideBalance()}
        colors={colors}
      />

      <View style={styles.sectionsContainer}>
        {/* ── Card: Últimas Transações ── */}
        <DashboardRecentTransactions
          transactions={transactions}
          recentTransactions={recentTransactions}
          isHidden={isHidden}
          onOpenTransactionModal={(tx) => openTransactionModal(tx)}
          colors={colors}
        />

        {/* ── Card: Top 3 Maiores Gastos Mensais ── */}
        <Animated.View entering={FadeInDown.duration(300).delay(motion.duration.stagger * 3)}>
          <AppCard>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderTitleGroup}>
                <View
                  style={[
                    styles.cardHeaderIcon,
                    { backgroundColor: colors.brandTurquoiseLight },
                  ]}
                >
                  <Feather
                    name="pie-chart"
                    size={16}
                    color={isDark ? colors.accent : colors.headerBg}
                  />
                </View>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Top 3 maiores gastos mensais</Text>
              </View>
            </View>

            <TopExpensesPie
              top3Expenses={top3Expenses}
              totalMonthlyExpenses={monthlyExpenses}
              hideValues={isHidden}
              onSelectCategory={handleSelectTopCategory}
            />
          </AppCard>
        </Animated.View>

        {/* ── Card: Calendário de Gastos Mensal ── */}
        <DashboardExpensesCalendar
          calendarCursor={calendarCursor}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          calendarCells={calendarCells}
          dailyExpensesMap={dailyExpensesMap}
          selectedCalendarDay={selectedCalendarDay}
          onSelectCalendarDay={(day) =>
            setSelectedCalendarDay((prev) => (prev === day ? null : day))
          }
          getDayIntensity={getDayIntensity}
          intensityStyles={intensityStyles}
          colors={colors}
          isDark={isDark}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingBottom: spacing.xxl + 16,
  },
  headerBottomSpacer: {
    height: 24,
  },
  sectionsContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  cardHeaderRow: {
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
});

export default DashboardScreen;

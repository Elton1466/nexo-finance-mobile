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
import {
  AnimatedValue,
  AppCard,
} from '../../../components';
import type { ThemeColors } from '../../../theme';

export interface DashboardBalanceCardProps {
  monthlyBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  isHidden: boolean;
  onToggleHideBalance: () => void;
  colors: ThemeColors;
}

export const DashboardBalanceCard: React.FC<DashboardBalanceCardProps> = ({
  monthlyBalance,
  monthlyIncome,
  monthlyExpenses,
  isHidden,
  onToggleHideBalance,
  colors,
}) => {
  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(motion.duration.stagger * 1)}
      style={styles.balanceCardWrapper}
    >
      <AppCard style={styles.balanceCard} padding={0}>
        <View style={styles.balanceTopSection}>
          <View style={styles.balanceHeaderRow}>
            <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>
              Resultado do Mês
            </Text>

            <Pressable
              onPress={onToggleHideBalance}
              accessibilityRole="button"
              accessibilityLabel={isHidden ? 'Mostrar saldo' : 'Ocultar saldo'}
              style={({ pressed }) => [
                styles.visibilityButton,
                pressed && { opacity: 0.7 },
              ]}
              hitSlop={8}
            >
              <Feather
                name={isHidden ? 'eye-off' : 'eye'}
                size={15}
                color={colors.textSecondary}
              />
              <Text style={[styles.visibilityButtonText, { color: colors.textSecondary }]}>
                {isHidden ? 'Mostrar saldo' : 'Ocultar saldo'}
              </Text>
            </Pressable>
          </View>

          <AnimatedValue
            value={monthlyBalance}
            hidden={isHidden}
            style={[
              styles.balanceAmount,
              { color: colors.textPrimary },
              monthlyBalance < 0 && { color: colors.expense },
            ]}
          />
        </View>

        <View style={[styles.horizontalDivider, { backgroundColor: colors.borderLight }]} />

        <View style={styles.metricsRow}>
          <View style={styles.metricColumn}>
            <View style={[styles.metricIconCircle, { backgroundColor: colors.incomeBg }]}>
              <Feather name="trending-up" size={15} color={colors.income} />
            </View>
            <View style={styles.metricTextContainer}>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Receitas</Text>
              <AnimatedValue
                value={monthlyIncome}
                hidden={isHidden}
                style={[styles.metricValue, { color: colors.income }]}
              />
            </View>
          </View>

          <View style={[styles.verticalDivider, { backgroundColor: colors.borderLight }]} />

          <View style={styles.metricColumn}>
            <View style={[styles.metricIconCircle, { backgroundColor: colors.expenseBg }]}>
              <Feather name="trending-down" size={15} color={colors.expense} />
            </View>
            <View style={styles.metricTextContainer}>
              <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Gasto total</Text>
              <AnimatedValue
                value={monthlyExpenses}
                hidden={isHidden}
                style={[styles.metricValue, { color: colors.expense }]}
              />
            </View>
          </View>
        </View>
      </AppCard>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  balanceCardWrapper: {
    paddingHorizontal: spacing.lg,
    marginTop: -44,
    zIndex: 10,
  },
  balanceCard: {
    borderRadius: borderRadius.lg,
  },
  balanceTopSection: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  balanceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  balanceLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
  },
  visibilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  visibilityButtonText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
  },
  balanceAmount: {
    fontSize: 34,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: -0.5,
  },
  horizontalDivider: {
    height: 1,
    width: '100%',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  metricColumn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metricIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricTextContainer: {
    flex: 1,
  },
  metricLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  metricValue: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    marginTop: 1,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    marginHorizontal: spacing.sm,
  },
});

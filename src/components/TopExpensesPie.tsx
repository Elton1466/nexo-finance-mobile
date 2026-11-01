import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { borderRadius, spacing, typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils';
import type { CategoryId, TopExpenseItem } from '../models';

export interface TopExpensesPieProps {
  top3Expenses: TopExpenseItem[];
  totalMonthlyExpenses: number;
  hideValues?: boolean;
  onSelectCategory?: (categoryId: CategoryId) => void;
}

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function createDonutArc(x: number, y: number, outerR: number, innerR: number, startA: number, endA: number): string {
  const safeEnd = endA - startA >= 360 ? startA + 359.99 : endA;
  const startOuter = polarToCartesian(x, y, outerR, safeEnd);
  const endOuter = polarToCartesian(x, y, outerR, startA);
  const startInner = polarToCartesian(x, y, innerR, safeEnd);
  const endInner = polarToCartesian(x, y, innerR, startA);
  const largeArc = safeEnd - startA <= 180 ? '0' : '1';
  return `M ${startOuter.x} ${startOuter.y} A ${outerR} ${outerR} 0 ${largeArc} 0 ${endOuter.x} ${endOuter.y} L ${endInner.x} ${endInner.y} A ${innerR} ${innerR} 0 ${largeArc} 1 ${startInner.x} ${startInner.y} Z`;
}

export const TopExpensesPie: React.FC<TopExpensesPieProps> = ({
  top3Expenses,
  totalMonthlyExpenses,
  hideValues = false,
  onSelectCategory,
}) => {
  const { colors } = useTheme();

  const topSum = top3Expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const otherAmount = Math.max(0, totalMonthlyExpenses - topSum);
  const otherPct = totalMonthlyExpenses > 0 ? (otherAmount / totalMonthlyExpenses) * 100 : 0;

  const slices = [
    ...top3Expenses.map((t) => ({ id: t.categoryId, categoryId: t.categoryId as CategoryId | undefined, label: t.label, amount: t.amount, percentage: t.percentage, color: t.color })),
    ...(otherAmount > 0 ? [{ id: 'other', categoryId: undefined as CategoryId | undefined, label: 'Outras despesas', amount: otherAmount, percentage: otherPct, color: '#94A3B8' }] : []),
  ];

  let currentAngle = 0;
  const arcData = slices.map((s) => {
    const angle = totalMonthlyExpenses > 0 ? (s.amount / totalMonthlyExpenses) * 360 : 0;
    const start = currentAngle;
    currentAngle += angle;
    return { ...s, startAngle: start, endAngle: currentAngle };
  });

  const size = 130;
  const c = size / 2;
  const outerR = 58;
  const innerR = 38;

  if (totalMonthlyExpenses <= 0 || slices.length === 0) {
    return (
      <View style={{ alignItems: 'center', padding: spacing.md }}>
        <Text style={{ fontSize: typography.fontSize.xs, color: colors.textSecondary }}>Nenhuma despesa no período</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          {arcData.map((arc) => (
            <Path key={arc.id} d={createDonutArc(c, c, outerR, innerR, arc.startAngle, arc.endAngle)} fill={arc.color} />
          ))}
          <Circle cx={c} cy={c} r={innerR - 1} fill={colors.surface} />
        </Svg>
        <View style={styles.centerInfo}>
          <Text style={[styles.centerVal, { color: colors.textPrimary }]}>
            {hideValues ? '••••' : `${Math.round((topSum / totalMonthlyExpenses) * 100)}%`}
          </Text>
          <Text style={{ fontSize: 9, color: colors.textSecondary }}>Top 3</Text>
        </View>
      </View>

      <View style={{ flex: 1, gap: 6 }}>
        {slices.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => item.categoryId && onSelectCategory?.(item.categoryId)}
            style={({ pressed }) => [styles.legendRow, pressed && { opacity: 0.7 }]}
          >
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text style={[styles.legendLabel, { color: colors.textPrimary }]} numberOfLines={1}>{item.label}</Text>
            <Text style={[styles.legendAmount, { color: colors.textSecondary }]}>
              {hideValues ? '••••' : formatCurrency(item.amount)} ({Math.round(item.percentage)}%)
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  centerInfo: { position: 'absolute', alignItems: 'center' },
  centerVal: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { flex: 1, fontSize: 11, fontFamily: typography.fontFamily.medium },
  legendAmount: { fontSize: 11, fontWeight: '600' },
});

export default TopExpensesPie;

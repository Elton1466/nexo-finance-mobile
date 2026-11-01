import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { borderRadius, spacing, typography } from '../theme';
import { AppCard } from './AppCard';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrency } from '../utils';
import type { Transaction } from '../models';

export interface WeeklyComparisonCardProps {
  transactions: Transaction[];
  hideValues?: boolean;
}

const ONE_DAY = 24 * 60 * 60 * 1000;
const ONE_WEEK = 7 * ONE_DAY;

export const WeeklyComparisonCard: React.FC<WeeklyComparisonCardProps> = ({ transactions, hideValues = false }) => {
  const { colors } = useTheme();
  const [weekOffset, setWeekOffset] = useState<number>(0);

  const { items, fullPeriodLabel, prevWeek, currWeek, diffAmount, isHigher, statusText } = useMemo(() => {
    const expenseList = transactions.filter((t) => t.type === 'expense');
    const now = Date.now();
    let maxTime = now;
    for (const tx of expenseList) {
      const t = new Date(tx.date).getTime();
      if (t > maxTime) maxTime = t;
    }
    const anchor = new Date(maxTime);
    anchor.setHours(23, 59, 59, 999);

    const windowEnd = anchor.getTime() - weekOffset * 7 * ONE_DAY;
    const windowStart = windowEnd - 28 * ONE_DAY;

    const intervals = [
      { start: windowStart, end: windowStart + ONE_WEEK, label: 'Sem. 1', isCurrent: false },
      { start: windowStart + ONE_WEEK, end: windowStart + 2 * ONE_WEEK, label: 'Sem. 2', isCurrent: false },
      { start: windowStart + 2 * ONE_WEEK, end: windowStart + 3 * ONE_WEEK, label: 'Sem. 3', isCurrent: false },
      { start: windowStart + 3 * ONE_WEEK, end: windowEnd, label: weekOffset === 0 ? 'Atual' : 'Sem. 4', isCurrent: weekOffset === 0 },
    ];

    const formatDDMM = (ts: number) => {
      const d = new Date(ts);
      return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    };

    const calculatedItems = intervals.map((it) => {
      let total = 0;
      for (const tx of expenseList) {
        const t = new Date(tx.date).getTime();
        if (t > it.start && t <= it.end) total += tx.amount;
      }
      return { ...it, total, rangeLabel: `${formatDDMM(it.start + 1000)} - ${formatDDMM(it.end)}` };
    });

    const prev = calculatedItems[2]?.total ?? 0;
    const curr = calculatedItems[3]?.total ?? 0;
    const diff = curr - prev;
    const higher = diff > 0;
    const pct = prev > 0 ? Math.round((Math.abs(diff) / prev) * 100) : 0;
    const status = diff === 0 ? 'Estável em relação à semana anterior' : `${pct}% ${higher ? 'a mais' : 'a menos'} que na semana anterior`;

    const label = `${formatDDMM(windowStart + 1000)} a ${formatDDMM(windowEnd)}`;
    return { items: calculatedItems, fullPeriodLabel: label, prevWeek: prev, currWeek: curr, diffAmount: diff, isHigher: higher, statusText: status };
  }, [transactions, weekOffset]);

  const maxVal = Math.max(...items.map((i) => i.total), 1);
  const chartHeight = 110;
  const barWidth = 36;
  const chartWidth = 280;

  return (
    <AppCard>
      <View style={styles.headerRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={[styles.iconCircle, { backgroundColor: colors.accentLight }]}>
            <Feather name="bar-chart-2" size={16} color={colors.accent} />
          </View>
          <View>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Evolução Semanal</Text>
            <Text style={{ fontSize: 11, color: colors.textSecondary }}>{fullPeriodLabel}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 4 }}>
          <Pressable onPress={() => setWeekOffset((o) => o + 1)} style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle }]}>
            <Feather name="chevron-left" size={16} color={colors.textSecondary} />
          </Pressable>
          <Pressable onPress={() => setWeekOffset((o) => Math.max(0, o - 1))} disabled={weekOffset === 0} style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle, opacity: weekOffset === 0 ? 0.3 : 1 }]}>
            <Feather name="chevron-right" size={16} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {/* SVG Bar Chart */}
      <View style={{ alignItems: 'center', marginVertical: spacing.sm }}>
        <Svg width={chartWidth} height={chartHeight}>
          <Line x1={10} y1={85} x2={chartWidth - 10} y2={85} stroke={colors.borderLight} />
          {items.map((item, idx) => {
            const h = maxVal > 0 ? (item.total / maxVal) * 65 : 0;
            const x = 20 + idx * 65;
            const y = 85 - h;
            const isHighlight = item.isCurrent;
            return (
              <React.Fragment key={`bar-${idx}`}>
                <Rect x={x} y={y} width={barWidth} height={Math.max(4, h)} rx={4} fill={isHighlight ? colors.primary : colors.accent} />
                <SvgText x={x + barWidth / 2} y={100} fontSize={10} fill={colors.textSecondary} textAnchor="middle">{item.label}</SvgText>
                {item.total > 0 && (
                  <SvgText x={x + barWidth / 2} y={Math.max(12, y - 4)} fontSize={8} fill={colors.textPrimary} textAnchor="middle">
                    {hideValues ? '••••' : formatCurrency(item.total).split(',')[0].replace('R$ ', '')}
                  </SvgText>
                )}
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      {/* Comparação status */}
      <View style={[styles.footer, { backgroundColor: colors.surfaceSubtle }]}>
        <Feather name={isHigher ? 'trending-up' : 'trending-down'} size={14} color={isHigher ? colors.expense : colors.income} />
        <Text style={[styles.footerText, { color: isHigher ? colors.expense : colors.income }]}>{statusText}</Text>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  iconCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  navBtn: { padding: 4, borderRadius: borderRadius.sm },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm },
  footerText: { fontSize: 11, fontWeight: '700' },
});

export default WeeklyComparisonCard;

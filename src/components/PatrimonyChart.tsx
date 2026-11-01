import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { borderRadius, spacing, typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import { calculatePatrimonyGrowth, formatCurrency } from '../utils';
import type { Transaction } from '../models';

export interface PatrimonyDataPoint {
  month: string;
  fullLabel: string;
  value: number;
}

export interface PatrimonyChartProps {
  data?: PatrimonyDataPoint[];
  transactions?: Transaction[];
  hideValues?: boolean;
}

const MONTH_NAMES_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MONTH_NAMES_FULL = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export const PatrimonyChart: React.FC<PatrimonyChartProps> = ({ data: externalData, transactions, hideValues = false }) => {
  const { colors } = useTheme();
  const now = new Date();
  const currentYear = now.getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const chartData = useMemo<PatrimonyDataPoint[]>(() => {
    if (!transactions && externalData?.length) return externalData;
    const txList = transactions ?? [];
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => {
      const lastDay = new Date(selectedYear, m, 0).getDate();
      const cutoff = `${selectedYear}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      let cumulative = 0;
      for (const tx of txList) {
        if (tx.date <= cutoff) cumulative += tx.type === 'income' ? tx.amount : -tx.amount;
      }
      return {
        month: MONTH_NAMES_SHORT[m - 1],
        fullLabel: `${MONTH_NAMES_FULL[m - 1]} de ${selectedYear}`,
        value: Math.round(cumulative * 100) / 100,
      };
    });
  }, [transactions, externalData, selectedYear]);

  const activeIndex = selectedIndex >= 0 && selectedIndex < chartData.length
    ? selectedIndex
    : selectedYear === currentYear ? Math.min(now.getMonth(), chartData.length - 1) : chartData.length - 1;

  const initialVal = chartData[0]?.value ?? 0;
  const currentVal = chartData[chartData.length - 1]?.value ?? 0;
  const variation = useMemo(() => calculatePatrimonyGrowth(initialVal, currentVal), [initialVal, currentVal]);

  const { width } = useWindowDimensions();
  const chartWidth = Math.max(260, Math.min(width - 64, 420));
  const chartHeight = 160;
  const pad = { left: 16, right: 16, top: 20, bottom: 24 };
  const uW = chartWidth - pad.left - pad.right;
  const uH = chartHeight - pad.top - pad.bottom;

  const vals = chartData.map((d) => d.value);
  const minVal = Math.min(...vals) * 0.95;
  const maxVal = Math.max(...vals) * 1.05 || 1;
  const range = Math.max(1, maxVal - minVal);

  const points = chartData.map((item, idx) => ({
    ...item,
    x: pad.left + (chartData.length > 1 ? (idx / (chartData.length - 1)) * uW : uW / 2),
    y: pad.top + uH - ((item.value - minVal) / range) * uH,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = points.length ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + uH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(pad.top + uH).toFixed(1)} Z` : '';
  const selPt = points[activeIndex] || points[points.length - 1];

  return (
    <View style={[styles.root, { backgroundColor: colors.surface, borderColor: colors.borderLight }]}>
      {/* Navegação de Ano */}
      <View style={styles.navRow}>
        <Pressable onPress={() => { setSelectedYear((y) => y - 1); setSelectedIndex(-1); }} hitSlop={8} style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle }]}>
          <Feather name="chevron-left" size={16} color={colors.primary} />
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.textPrimary }]}>Ano de {selectedYear}</Text>
        <Pressable
          onPress={() => { if (selectedYear < currentYear) { setSelectedYear((y) => y + 1); setSelectedIndex(-1); } }}
          disabled={selectedYear >= currentYear}
          hitSlop={8}
          style={[styles.navBtn, { backgroundColor: colors.surfaceSubtle, opacity: selectedYear >= currentYear ? 0.3 : 1 }]}
        >
          <Feather name="chevron-right" size={16} color={colors.primary} />
        </Pressable>
      </View>

      {/* Destaque do Ponto Selecionado */}
      {selPt && (
        <View style={[styles.banner, { backgroundColor: colors.surfaceSubtle }]}>
          <Text style={[styles.bannerLabel, { color: colors.textSecondary }]}>Patrimônio em {selPt.fullLabel}</Text>
          <Text style={[styles.bannerValue, { color: selPt.value < 0 ? colors.expense : colors.textPrimary }]}>
            {hideValues ? 'R$ •••••' : formatCurrency(selPt.value)}
          </Text>
        </View>
      )}

      {/* SVG Chart */}
      <View style={{ alignItems: 'center', marginVertical: spacing.xs }}>
        <Svg width={chartWidth} height={chartHeight}>
          <Defs>
            <LinearGradient id="patGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={colors.accent} stopOpacity="0.3" />
              <Stop offset="100%" stopColor={colors.accent} stopOpacity="0.0" />
            </LinearGradient>
          </Defs>
          {[0, 0.5, 1].map((r, i) => (
            <Line key={`g-${i}`} x1={pad.left} y1={pad.top + r * uH} x2={chartWidth - pad.right} y2={pad.top + r * uH} stroke={colors.borderLight} strokeDasharray="3 3" />
          ))}
          {areaPath ? <Path d={areaPath} fill="url(#patGrad)" /> : null}
          {linePath ? <Path d={linePath} fill="none" stroke={colors.accent} strokeWidth={2.5} /> : null}
          {points.map((pt, i) => {
            const isSel = i === activeIndex;
            return (
              <React.Fragment key={`pt-${i}`}>
                <Circle cx={pt.x} cy={pt.y} r={isSel ? 5.5 : 3} fill={isSel ? colors.primary : colors.accent} stroke="#FFF" strokeWidth={1.5} />
                <SvgText x={pt.x} y={chartHeight - 4} fontSize={9} fill={colors.textSecondary} textAnchor="middle">{pt.month}</SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      {/* Touch Targets para os meses */}
      <View style={[styles.touchRow, { paddingHorizontal: pad.left }]}>
        {points.map((_, i) => (
          <Pressable key={`touch-${i}`} onPress={() => setSelectedIndex(i)} style={styles.touchTarget} />
        ))}
      </View>

      {/* Cards de Resumo */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryBox, { backgroundColor: colors.surfaceSubtle }]}>
          <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Início do Ano</Text>
          <Text style={[styles.sumVal, { color: colors.textPrimary }]}>{hideValues ? 'R$ •••••' : formatCurrency(initialVal)}</Text>
        </View>
        <View style={[styles.summaryBox, { backgroundColor: colors.surfaceSubtle }]}>
          <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Evolução no Ano</Text>
          <Text style={[styles.sumVal, { color: variation.isPositive ? colors.income : colors.expense }]}>
            {variation.formattedBadge}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { borderRadius: borderRadius.md, borderWidth: 1, padding: spacing.md },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  navBtn: { padding: 6, borderRadius: borderRadius.sm },
  navTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  banner: { padding: spacing.sm, borderRadius: borderRadius.sm, alignItems: 'center', marginVertical: spacing.xs },
  bannerLabel: { fontSize: 11, fontFamily: typography.fontFamily.medium },
  bannerValue: { fontSize: typography.fontSize.lg, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginTop: 2 },
  touchRow: { flexDirection: 'row', position: 'absolute', top: 100, left: 0, right: 0, height: 120 },
  touchTarget: { flex: 1, height: '100%' },
  summaryRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  summaryBox: { flex: 1, padding: spacing.sm, borderRadius: borderRadius.sm, alignItems: 'center' },
  sumLabel: { fontSize: 10, fontFamily: typography.fontFamily.medium },
  sumVal: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginTop: 2 },
});

export default PatrimonyChart;

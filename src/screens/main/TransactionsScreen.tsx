import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { borderRadius, spacing, typography } from '../../theme';
import { AppCard } from '../../components/AppCard';
import { CategoryBadge } from '../../components/CategoryBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { GlobalHeader } from '../../components/GlobalHeader';
import { KeyboardDoneAccessory, KEYBOARD_DISMISS_ACCESSORY_ID } from '../../components/KeyboardDoneAccessory';
import { SectionHeader } from '../../components/SectionHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  brDateToISO,
  formatCurrency,
  formatDateFull,
  formatDateInputMask,
  isValidBRDate,
} from '../../utils';
import { exportTransactionsToExcel } from '../../utils/exportExcel';
import { CATEGORIES, getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, Transaction } from '../../models';

type TypeFilter = 'all' | 'expense' | 'income' | 'recurring';
type MonthFilter = 'all' | 'current' | 'custom';

const TYPE_FILTER_ITEMS = [
  { id: 'all', label: 'Todas' },
  { id: 'expense', label: 'Despesas' },
  { id: 'income', label: 'Receitas' },
  { id: 'recurring', label: 'Fixas' },
] as const;

const PERIOD_FILTER_ITEMS = [
  { id: 'all', label: 'Histórico' },
  { id: 'current', label: 'Mês atual' },
  { id: 'custom', label: 'Personalizado' },
] as const;

type Props = MainTabScreenProps<'Transactions'>;

export const TransactionsScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user } = useAuth();
  const {
    transactions,
    openTransactionModal,
    addTransaction,
    deleteTransaction,
    triggerSuccessFeedback,
  } = useFinance();

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [monthFilter, setMonthFilter] = useState<MonthFilter>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  useEffect(() => {
    if (route.params?.filterCategoryId) {
      setSelectedCategory(route.params.filterCategoryId);
    }
  }, [route.params?.filterCategoryId]);

  const frequentTransactions = useMemo(() => {
    const list: Transaction[] = [];
    const seen = new Set<string>();
    for (const tx of transactions) {
      if (tx.isFrequent && !seen.has(tx.title)) {
        seen.add(tx.title);
        list.push(tx);
        if (list.length >= 6) break;
      }
    }
    return list;
  }, [transactions]);

  const recurringTransactions = useMemo(() => {
    return transactions.filter((tx) => tx.isRecurring);
  }, [transactions]);

  const totalRecurringMonthly = useMemo(() => {
    return recurringTransactions.reduce(
      (acc, tx) => (tx.type === 'expense' ? acc + tx.amount : acc),
      0,
    );
  }, [recurringTransactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter === 'expense' && tx.type !== 'expense') return false;
      if (typeFilter === 'income' && tx.type !== 'income') return false;
      if (typeFilter === 'recurring' && !tx.isRecurring) return false;
      if (selectedCategory !== 'all' && tx.categoryId !== selectedCategory) return false;

      if (searchQuery.trim().length > 0) {
        const query = searchQuery.toLowerCase().trim();
        const meta = getCategoryById(tx.categoryId);
        const titleMatch = (tx.title || '').toLowerCase().includes(query);
        const catMatch = meta.label.toLowerCase().includes(query);
        if (!titleMatch && !catMatch) return false;
      }

      if (monthFilter === 'current') {
        const txDate = new Date(tx.date);
        const now = new Date();
        if (txDate.getMonth() !== now.getMonth() || txDate.getFullYear() !== now.getFullYear()) {
          return false;
        }
      } else if (monthFilter === 'custom') {
        const hasStart = isValidBRDate(customStartDate);
        const hasEnd = isValidBRDate(customEndDate);
        const txIso = tx.date.split('T')[0];
        if (hasStart && txIso < brDateToISO(customStartDate)) return false;
        if (hasEnd && txIso > brDateToISO(customEndDate)) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, selectedCategory, searchQuery, monthFilter, customStartDate, customEndDate]);

  const handleQuickRepeat = async (freqTx: Transaction) => {
    try {
      const todayISO = new Date().toISOString();
      await addTransaction({
        type: freqTx.type,
        amount: freqTx.amount,
        categoryId: freqTx.categoryId,
        date: todayISO,
        title: freqTx.title,
        isRecurring: freqTx.isRecurring,
        isFrequent: true,
      });
      triggerSuccessFeedback('Lançamento repetido hoje com sucesso!');
    } catch {
      // silently handle
    }
  };

  const handleRepeatToday = async (tx: Transaction) => {
    try {
      const todayISO = new Date().toISOString();
      await addTransaction({
        type: tx.type,
        amount: tx.amount,
        categoryId: tx.categoryId,
        date: todayISO,
        title: tx.title,
        isRecurring: tx.isRecurring,
        isFrequent: tx.isFrequent,
      });
      triggerSuccessFeedback('Lançamento repetido hoje com sucesso!');
    } catch {
      // silently handle
    }
  };

  const confirmDelete = async () => {
    if (!transactionToDelete) return;
    try {
      await deleteTransaction(transactionToDelete.id);
      setTransactionToDelete(null);
      triggerSuccessFeedback('Transação excluída com sucesso.');
    } catch {
      // silently handle
    }
  };

  const handleExportExcel = async () => {
    if (filteredTransactions.length === 0 || isExporting) return;
    setIsExporting(true);
    try {
      await exportTransactionsToExcel(filteredTransactions);
      triggerSuccessFeedback('Planilha Excel (.xlsx) exportada com sucesso!');
    } catch (error) {
      console.error('[TransactionsScreen] Erro ao exportar Excel:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <GlobalHeader
        title="Transações"
        subtitle="Extrato Financeiro"
        variant="internal"
        onPressSettings={() => navigation.navigate('Settings')}
      />

      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + spacing.xxl + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            {/* Bloco de Despesas Fixas */}
            {recurringTransactions.length > 0 && (
              <AppCard>
                <SectionHeader
                  title="Compromissos Fixos"
                  subtitle={`${recurringTransactions.length} lançamentos recorrentes cadastrados`}
                  icon="repeat"
                  iconBgColor={isDark ? 'rgba(245, 158, 11, 0.2)' : colors.warningBg}
                  iconColor={isDark ? colors.warning : colors.warningDark}
                />
                <View style={[styles.recurringCardContent, { backgroundColor: colors.surfaceSubtle }]}>
                  <View>
                    <Text style={[styles.recurringCardLabel, { color: colors.textSecondary }]}>
                      Total Mensal Previsto
                    </Text>
                    <Text style={[styles.recurringCardAmount, { color: colors.warning }]}>
                      {formatCurrency(totalRecurringMonthly)}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setTypeFilter('recurring')}
                    style={[styles.recurringCardBtn, { backgroundColor: colors.primary }]}
                    accessibilityRole="button"
                    accessibilityLabel="Filtrar por despesas fixas"
                  >
                    <Text style={styles.recurringCardBtnText}>Ver Fixos</Text>
                  </Pressable>
                </View>
              </AppCard>
            )}

            {/* Repetir Rápido */}
            {frequentTransactions.length > 0 && (
              <AppCard>
                <SectionHeader
                  title="Frequentes • 1 Toque"
                  subtitle="Toque para lançar novamente hoje"
                  icon="zap"
                  iconBgColor={isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight}
                  iconColor={isDark ? colors.accent : colors.headerBg}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.frequentRow}>
                  {frequentTransactions.map((freqTx) => (
                    <Pressable
                      key={`freq-${freqTx.id}`}
                      onPress={() => handleQuickRepeat(freqTx)}
                      accessibilityRole="button"
                      accessibilityLabel={`Repetir lançamento ${freqTx.title}`}
                      style={({ pressed }) => [
                        styles.freqCard,
                        { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                        pressed && { opacity: 0.78 },
                      ]}
                    >
                      <View style={styles.freqCardTop}>
                        <CategoryBadge categoryId={freqTx.categoryId} variant="icon" size="sm" />
                        <View style={[styles.quickBadge, { backgroundColor: isDark ? 'rgba(0, 159, 227, 0.2)' : colors.primaryLight }]}>
                          <Feather name="refresh-cw" size={10} color={isDark ? colors.accent : colors.primary} />
                          <Text style={[styles.quickBadgeText, { color: isDark ? colors.accent : colors.primary }]}>Hoje</Text>
                        </View>
                      </View>
                      <Text style={[styles.freqTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                        {freqTx.title || getCategoryById(freqTx.categoryId).label}
                      </Text>
                      <Text style={[styles.freqAmount, { color: freqTx.type === 'income' ? colors.income : colors.expense }]}>
                        {formatCurrency(freqTx.amount, true, freqTx.type)}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </AppCard>
            )}

            {/* Filtros Integrados */}
            <AppCard>
              <View style={[styles.searchBar, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}>
                <Feather name="search" size={16} color={colors.textSecondary} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Buscar lançamento..."
                  placeholderTextColor={colors.textPlaceholder}
                  style={[styles.searchInput, { color: colors.textPrimary }]}
                  inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
                  accessibilityLabel="Buscar lançamentos"
                />
                {searchQuery.length > 0 && (
                  <Pressable onPress={() => setSearchQuery('')} hitSlop={8} accessibilityLabel="Limpar busca">
                    <Feather name="x-circle" size={16} color={colors.textSecondary} />
                  </Pressable>
                )}
              </View>

              {/* Filtro por Tipo */}
              <View style={styles.pillRow}>
                {TYPE_FILTER_ITEMS.map((item) => {
                  const active = typeFilter === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setTypeFilter(item.id as TypeFilter)}
                      style={[
                        styles.filterPill,
                        { backgroundColor: colors.surfaceSubtle },
                        active && {
                          backgroundColor:
                            item.id === 'income'
                              ? colors.income
                              : item.id === 'expense'
                              ? colors.accent
                              : item.id === 'recurring'
                              ? colors.warning
                              : colors.primary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          { color: colors.textSecondary },
                          active && [styles.filterPillTextActive, (item.id === 'expense' || item.id === 'recurring') && { color: '#081F4D' }],
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Filtro por Período */}
              <View style={styles.pillRow}>
                {PERIOD_FILTER_ITEMS.map((m) => {
                  const active = monthFilter === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => setMonthFilter(m.id as MonthFilter)}
                      style={[
                        styles.periodChip,
                        { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                        active && {
                          backgroundColor: isDark ? 'rgba(0, 159, 227, 0.25)' : colors.accentLight,
                          borderColor: colors.accent,
                        },
                      ]}
                    >
                      <Text style={[styles.filterPillText, { color: colors.textSecondary }, active && { color: isDark ? colors.accent : colors.primary, fontWeight: '700' }]}>
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Datas customizadas */}
              {monthFilter === 'custom' && (
                <View style={[styles.customDateBox, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>De (DD/MM/AAAA)</Text>
                    <TextInput
                      value={customStartDate}
                      onChangeText={(t) => setCustomStartDate(formatDateInputMask(t))}
                      placeholder="01/01/2026"
                      placeholderTextColor={colors.textPlaceholder}
                      keyboardType="numeric"
                      maxLength={10}
                      style={[styles.dateInput, { backgroundColor: colors.surface, borderColor: colors.borderLight, color: colors.textPrimary }]}
                      inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>Até (DD/MM/AAAA)</Text>
                    <TextInput
                      value={customEndDate}
                      onChangeText={(t) => setCustomEndDate(formatDateInputMask(t))}
                      placeholder="31/01/2026"
                      placeholderTextColor={colors.textPlaceholder}
                      keyboardType="numeric"
                      maxLength={10}
                      style={[styles.dateInput, { backgroundColor: colors.surface, borderColor: colors.borderLight, color: colors.textPrimary }]}
                      inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
                    />
                  </View>
                  {(customStartDate.length > 0 || customEndDate.length > 0) && (
                    <Pressable onPress={() => { setCustomStartDate(''); setCustomEndDate(''); }} style={{ alignSelf: 'flex-end', padding: 4 }}>
                      <Feather name="x" size={14} color={colors.textSecondary} />
                    </Pressable>
                  )}
                </View>
              )}

              {/* Categorias Horizontal */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs, paddingTop: spacing.xs }}>
                <Pressable
                  onPress={() => setSelectedCategory('all')}
                  style={[
                    styles.catChip,
                    { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                    selectedCategory === 'all' && { backgroundColor: colors.primary, borderColor: colors.primary },
                  ]}
                >
                  <Text style={[styles.catChipText, { color: colors.textSecondary }, selectedCategory === 'all' && { color: '#FFF', fontWeight: '700' }]}>
                    Todas
                  </Text>
                </Pressable>
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => setSelectedCategory(cat.id)}
                      style={[
                        styles.catChip,
                        { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                        active && { backgroundColor: cat.id === 'receita' ? colors.income : cat.color, borderColor: cat.id === 'receita' ? colors.income : cat.color },
                      ]}
                    >
                      <Feather name={cat.iconName} size={12} color={active ? '#FFF' : cat.color} />
                      <Text style={[styles.catChipText, { color: colors.textSecondary }, active && { color: '#FFF', fontWeight: '700' }]}>
                        {cat.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </AppCard>

            <View style={styles.resultsHeader}>
              <Text style={[styles.resultsCount, { color: colors.textSecondary }]}>
                {filteredTransactions.length} {filteredTransactions.length === 1 ? 'transação encontrada' : 'transações encontradas'}
              </Text>
              <Pressable
                onPress={() => void handleExportExcel()}
                disabled={filteredTransactions.length === 0 || isExporting}
                accessibilityRole="button"
                accessibilityLabel="Exportar lançamentos em Excel"
                style={({ pressed }) => [
                  styles.exportBtn,
                  {
                    backgroundColor: isDark ? 'rgba(34, 197, 94, 0.18)' : colors.incomeBg,
                    borderColor: colors.income,
                    opacity: filteredTransactions.length === 0 ? 0.45 : pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather
                  name={isExporting ? 'loader' : 'download'}
                  size={13}
                  color={colors.income}
                />
                <Text style={[styles.exportBtnText, { color: colors.income }]}>
                  {isExporting ? 'Exportando...' : 'Exportar Excel'}
                </Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item, index }) => {
          const meta = getCategoryById(item.categoryId);
          const isLast = index === filteredTransactions.length - 1;
          return (
            <View style={[styles.txItem, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.borderLight }]}>
              <View style={styles.txRow}>
                <CategoryBadge categoryId={item.categoryId} variant="icon" size="md" />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.txTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.title || meta.label}
                  </Text>
                  <View style={styles.txMeta}>
                    <Text style={[styles.txDate, { color: colors.textSecondary }]}>{formatDateFull(item.date)}</Text>
                    {item.isRecurring && (
                      <View style={[styles.fixBadge, { backgroundColor: isDark ? 'rgba(245, 158, 11, 0.2)' : colors.warningBg }]}>
                        <Feather name="repeat" size={9} color={isDark ? colors.warning : colors.warningDark} />
                        <Text style={[styles.fixBadgeText, { color: isDark ? colors.warning : colors.warningDark }]}>Fixo</Text>
                      </View>
                    )}
                  </View>
                </View>
                <CategoryBadge categoryId={item.categoryId} variant="pill" size="sm" />
                <Text style={[styles.txAmount, { color: item.type === 'income' ? colors.income : colors.expense }]}>
                  {formatCurrency(item.amount, true, item.type)}
                </Text>
              </View>

              <View style={styles.txActions}>
                <Pressable
                  onPress={() => openTransactionModal(item)}
                  style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }, pressed && { opacity: 0.7 }]}
                >
                  <Feather name="edit-2" size={13} color={colors.textSecondary} />
                  <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>Editar</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleRepeatToday(item)}
                  style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }, pressed && { opacity: 0.7 }]}
                >
                  <Feather name="refresh-cw" size={13} color={colors.textSecondary} />
                  <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>Repetir</Text>
                </Pressable>
                <Pressable
                  onPress={() => setTransactionToDelete(item)}
                  style={({ pressed }) => [styles.actionBtn, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg, borderColor: 'transparent' }, pressed && { opacity: 0.7 }]}
                >
                  <Feather name="trash-2" size={13} color={colors.expense} />
                  <Text style={[styles.actionBtnText, { color: colors.expense, fontWeight: '700' }]}>Excluir</Text>
                </Pressable>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            iconName="inbox"
            title="Nenhuma transação encontrada"
            description={
              searchQuery || selectedCategory !== 'all' || typeFilter !== 'all' || monthFilter !== 'all'
                ? 'Nenhum lançamento corresponde aos filtros selecionados.'
                : 'Você ainda não registrou lançamentos. Toque em (+) para começar!'
            }
            actionLabel={
              searchQuery || selectedCategory !== 'all' || typeFilter !== 'all' || monthFilter !== 'all'
                ? 'Limpar Filtros'
                : 'Nova Transação'
            }
            onActionPress={() => {
              if (searchQuery || selectedCategory !== 'all' || typeFilter !== 'all' || monthFilter !== 'all') {
                setSearchQuery('');
                setSelectedCategory('all');
                setTypeFilter('all');
                setMonthFilter('all');
                setCustomStartDate('');
                setCustomEndDate('');
              } else {
                openTransactionModal();
              }
            }}
          />
        }
      />

      <ConfirmDialog
        visible={!!transactionToDelete}
        title="Excluir Lançamento"
        description={`Deseja realmente excluir "${transactionToDelete?.title || 'este lançamento'}" de ${transactionToDelete ? formatCurrency(transactionToDelete.amount) : ''}? Esta ação não pode ser desfeita.`}
        confirmLabel="Sim, excluir"
        cancelLabel="Cancelar"
        onConfirm={confirmDelete}
        onCancel={() => setTransactionToDelete(null)}
      />

      <KeyboardDoneAccessory />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  listContent: { paddingHorizontal: spacing.md, paddingTop: spacing.md },
  headerContainer: { gap: spacing.md, marginBottom: spacing.sm },
  recurringCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.xs,
  },
  recurringCardLabel: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  recurringCardAmount: { fontSize: typography.fontSize.lg, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  recurringCardBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.sm },
  recurringCardBtnText: { color: '#FFF', fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold },
  frequentRow: { gap: spacing.sm, paddingTop: spacing.xs },
  freqCard: { width: 130, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.sm },
  freqCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  quickBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 4, paddingVertical: 1, borderRadius: borderRadius.sm },
  quickBadgeText: { fontSize: 9, fontWeight: '700' },
  freqTitle: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, marginBottom: 2 },
  freqAmount: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  searchBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: borderRadius.md, paddingHorizontal: spacing.sm, gap: spacing.xs, marginBottom: spacing.sm },
  searchInput: { flex: 1, fontSize: typography.fontSize.sm, paddingVertical: spacing.sm },
  pillRow: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.sm },
  filterPill: { flex: 1, paddingVertical: 6, borderRadius: borderRadius.sm, alignItems: 'center', justifyContent: 'center' },
  filterPillText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  filterPillTextActive: { fontWeight: '700', color: '#FFF' },
  periodChip: { flex: 1, paddingVertical: 6, borderRadius: borderRadius.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  customDateBox: { flexDirection: 'row', gap: spacing.sm, borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.sm, alignItems: 'center', marginBottom: spacing.sm },
  dateLabel: { fontSize: 10, marginBottom: 2 },
  dateInput: { borderWidth: 1, borderRadius: borderRadius.sm, paddingHorizontal: spacing.sm, paddingVertical: 4, fontSize: typography.fontSize.xs },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 5, borderRadius: borderRadius.full, borderWidth: 1 },
  catChipText: { fontSize: typography.fontSize.xs },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  resultsCount: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  exportBtnText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
  },
  txItem: { paddingVertical: spacing.md },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  txTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.medium },
  txMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: 2 },
  txDate: { fontSize: 11 },
  fixBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 4, paddingVertical: 1, borderRadius: borderRadius.sm },
  fixBadgeText: { fontSize: 9, fontWeight: '700' },
  txAmount: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  txActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.xs, marginTop: spacing.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: borderRadius.sm, borderWidth: 1 },
  actionBtnText: { fontSize: 11, fontFamily: typography.fontFamily.medium },
});

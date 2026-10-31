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
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, MIN_TOUCH_TARGET, spacing, typography, type ThemeColors } from '../../theme';
import { GlobalHeader } from '../../components/GlobalHeader';
import { AppCard } from '../../components/AppCard';
import { CategoryBadge } from '../../components/CategoryBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import { KeyboardDoneAccessory, KEYBOARD_DISMISS_ACCESSORY_ID } from '../../components/KeyboardDoneAccessory';
import { formatCurrency } from '../../utils/currency';
import { brDateToISO, formatDateFull, formatDateInputMask, isValidBRDate } from '../../utils/date';
import { CATEGORIES, getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, Transaction } from '../../models';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';

export type TypeFilter = 'all' | 'expense' | 'income' | 'recurring';
export type MonthFilter = 'all' | 'current' | 'custom';

const TYPE_FILTER_ITEMS = [
  { id: 'all', label: 'Todos' },
  { id: 'expense', label: 'Despesas' },
  { id: 'income', label: 'Receitas' },
  { id: 'recurring', label: 'Recorrentes' },
] as const;

const PERIOD_FILTER_ITEMS = [
  { id: 'all', label: 'Todos os meses' },
  { id: 'current', label: 'Mês atual' },
  { id: 'custom', label: 'Personalizado' },
] as const;

/* ══════════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTE 1: Item da Lista de Transações
   ══════════════════════════════════════════════════════════════════════════════ */
interface TransactionListItemProps {
  tx: Transaction;
  isLast?: boolean;
  onEdit: () => void;
  onRepeat: () => void;
  onDelete: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

const TransactionListItem: React.FC<TransactionListItemProps> = ({
  tx,
  isLast = false,
  onEdit,
  onRepeat,
  onDelete,
  colors,
  isDark,
}) => {
  const meta = getCategoryById(tx.categoryId);

  return (
    <View
      style={[
        styles.txItemContainer,
        !isLast && [styles.txItemBorder, { borderBottomColor: colors.borderLight }],
      ]}
    >
      <View style={styles.txMainRow}>
        <CategoryBadge categoryId={tx.categoryId} variant="icon" size="md" />

        <View style={styles.txInfoCol}>
          <Text style={[styles.txTitleText, { color: colors.textPrimary }]} numberOfLines={1}>
            {tx.title || meta.label}
          </Text>
          <View style={styles.txMetaRow}>
            <Text style={[styles.txDateText, { color: colors.textSecondary }]}>
              {formatDateFull(tx.date)}
            </Text>
            {tx.isRecurring ? (
              <View
                style={[
                  styles.recurringBadge,
                  { backgroundColor: isDark ? 'rgba(245, 158, 11, 0.15)' : colors.warningBg },
                ]}
              >
                <Feather
                  name="repeat"
                  size={10}
                  color={isDark ? colors.warning : colors.warningDark}
                />
                <Text
                  style={[
                    styles.recurringBadgeText,
                    { color: isDark ? colors.warning : colors.warningDark },
                  ]}
                >
                  Fixo
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <CategoryBadge categoryId={tx.categoryId} variant="pill" size="sm" />

        <Text
          style={[
            styles.txAmountText,
            { color: tx.type === 'income' ? colors.income : colors.expense },
          ]}
        >
          {formatCurrency(tx.amount, true, tx.type)}
        </Text>
      </View>

      {/* Ações de Edição, Repetição Rápida e Exclusão */}
      <View style={styles.txActionsRow}>
        <Pressable
          onPress={onEdit}
          accessibilityRole="button"
          accessibilityLabel={`Editar lançamento ${tx.title}`}
          style={({ pressed }) => [
            styles.actionBtnNeutral,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
            pressed && styles.actionBtnPressed,
          ]}
        >
          <Feather name="edit-2" size={14} color={colors.textSecondary} />
          <Text style={[styles.actionBtnNeutralText, { color: colors.textSecondary }]}>
            Editar
          </Text>
        </Pressable>

        <Pressable
          onPress={onRepeat}
          accessibilityRole="button"
          accessibilityLabel={`Repetir lançamento ${tx.title}`}
          style={({ pressed }) => [
            styles.actionBtnNeutral,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
            pressed && styles.actionBtnPressed,
          ]}
        >
          <Feather name="refresh-cw" size={14} color={colors.textSecondary} />
          <Text style={[styles.actionBtnNeutralText, { color: colors.textSecondary }]}>
            Repetir
          </Text>
        </Pressable>

        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Excluir lançamento ${tx.title}`}
          style={({ pressed }) => [
            styles.actionBtnDanger,
            { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg },
            pressed && styles.actionBtnPressed,
          ]}
        >
          <Feather name="trash-2" size={14} color={colors.expense} />
          <Text style={[styles.actionBtnDangerText, { color: colors.expense }]}>
            Excluir
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTE 2: Seção de Transações Frequentes
   ══════════════════════════════════════════════════════════════════════════════ */
interface FrequentTransactionsProps {
  frequentTransactions: Transaction[];
  onQuickRepeat: (tx: Transaction) => void;
  colors: ThemeColors;
  isDark: boolean;
}

const FrequentTransactionsSection: React.FC<FrequentTransactionsProps> = ({
  frequentTransactions,
  onQuickRepeat,
  colors,
  isDark,
}) => {
  if (!frequentTransactions.length) return null;

  return (
    <AppCard>
      <SectionHeader
        title="Transações Frequentes • Repetir Rápido"
        subtitle="Toque em 1 clique para registrar novamente hoje"
        icon="zap"
        iconBgColor={isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight}
        iconColor={isDark ? colors.accent : colors.headerBg}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.frequentCardsRow}
      >
        {frequentTransactions.map((freqTx) => {
          const meta = getCategoryById(freqTx.categoryId);
          return (
            <Pressable
              key={`freq-card-${freqTx.id}`}
              onPress={() => onQuickRepeat(freqTx)}
              accessibilityRole="button"
              accessibilityLabel={`Repetir lançamento ${freqTx.title}, valor ${formatCurrency(freqTx.amount)}`}
              style={({ pressed }) => [
                styles.frequentQuickCard,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                pressed && { opacity: 0.78 },
              ]}
            >
              <View style={styles.frequentQuickCardTop}>
                <CategoryBadge categoryId={freqTx.categoryId} variant="icon" size="sm" />
                <View
                  style={[
                    styles.repeatTag,
                    { backgroundColor: isDark ? 'rgba(0, 159, 227, 0.2)' : colors.primaryLight },
                  ]}
                >
                  <Feather name="refresh-cw" size={11} color={isDark ? colors.accent : colors.primary} />
                  <Text style={[styles.repeatTagText, { color: isDark ? colors.accent : colors.primary }]}>
                    1 clique
                  </Text>
                </View>
              </View>
              <Text style={[styles.frequentQuickTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {freqTx.title || meta.label}
              </Text>
              <Text
                style={[
                  styles.frequentQuickAmount,
                  { color: freqTx.type === 'income' ? colors.income : colors.expense },
                ]}
              >
                {formatCurrency(freqTx.amount, true, freqTx.type)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </AppCard>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTE 3: Barra de Filtros e Busca
   ══════════════════════════════════════════════════════════════════════════════ */
interface FilterBarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  typeFilter: TypeFilter;
  setTypeFilter: (val: TypeFilter) => void;
  monthFilter: MonthFilter;
  setMonthFilter: (val: MonthFilter) => void;
  customStartDate: string;
  setCustomStartDate: (val: string) => void;
  customEndDate: string;
  setCustomEndDate: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: any) => void;
  colors: ThemeColors;
  isDark: boolean;
}

const TransactionsFilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  setSearchQuery,
  typeFilter,
  setTypeFilter,
  monthFilter,
  setMonthFilter,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate,
  selectedCategory,
  setSelectedCategory,
  colors,
  isDark,
}) => {
  return (
    <AppCard>
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
          ]}
        >
          <Feather name="search" size={18} color={colors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar por descrição ou título..."
            placeholderTextColor={colors.textPlaceholder}
            style={[styles.searchInput, { color: colors.textPrimary }]}
            inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
            accessibilityLabel="Campo de busca de lançamentos"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              hitSlop={8}
            >
              <Feather name="x-circle" size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Pílulas de Tipo */}
      <View style={styles.typeFilterRow}>
        {TYPE_FILTER_ITEMS.map((item) => {
          const isActive = typeFilter === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setTypeFilter(item.id as TypeFilter)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filtrar por ${item.label}`}
              style={[
                styles.typeFilterPill,
                { backgroundColor: colors.surfaceSubtle },
                isActive && [
                  styles.typeFilterPillActive,
                  {
                    backgroundColor:
                      item.id === 'income'
                        ? colors.income
                        : item.id === 'expense'
                        ? colors.accent
                        : item.id === 'recurring'
                        ? colors.warning
                        : colors.primary,
                  },
                ],
              ]}
            >
              <Text
                style={[
                  styles.typeFilterPillText,
                  { color: colors.textSecondary },
                  isActive && [
                    styles.typeFilterPillTextActive,
                    (item.id === 'expense' || item.id === 'recurring') && { color: '#081F4D' },
                  ],
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Pílulas de Período */}
      <View style={styles.periodRow}>
        {PERIOD_FILTER_ITEMS.map((m) => {
          const isActive = monthFilter === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => setMonthFilter(m.id as MonthFilter)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filtro de período: ${m.label}`}
              style={[
                styles.periodChip,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                isActive && [
                  styles.periodChipActive,
                  {
                    backgroundColor: isDark ? 'rgba(0, 159, 227, 0.25)' : colors.accentLight,
                    borderColor: colors.accent,
                  },
                ],
              ]}
            >
              <Text
                style={[
                  styles.periodChipText,
                  { color: colors.textSecondary },
                  isActive && [styles.periodChipTextActive, { color: isDark ? colors.accent : colors.primary }],
                ]}
              >
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Campos de Data Personalizada */}
      {monthFilter === 'custom' ? (
        <View
          style={[
            styles.customDateContainer,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
          ]}
        >
          <View style={styles.customDateCol}>
            <Text style={[styles.customDateLabel, { color: colors.textSecondary }]}>
              De (DD/MM/AAAA)
            </Text>
            <TextInput
              value={customStartDate}
              onChangeText={(t) => setCustomStartDate(formatDateInputMask(t))}
              placeholder="01/01/2026"
              placeholderTextColor={colors.textPlaceholder}
              keyboardType="numeric"
              maxLength={10}
              style={[
                styles.customDateInput,
                { backgroundColor: colors.surface, borderColor: colors.borderLight, color: colors.textPrimary },
              ]}
              inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
              accessibilityLabel="Data inicial do filtro"
            />
          </View>

          <View style={styles.customDateCol}>
            <Text style={[styles.customDateLabel, { color: colors.textSecondary }]}>
              Até (DD/MM/AAAA)
            </Text>
            <TextInput
              value={customEndDate}
              onChangeText={(t) => setCustomEndDate(formatDateInputMask(t))}
              placeholder="31/01/2026"
              placeholderTextColor={colors.textPlaceholder}
              keyboardType="numeric"
              maxLength={10}
              style={[
                styles.customDateInput,
                { backgroundColor: colors.surface, borderColor: colors.borderLight, color: colors.textPrimary },
              ]}
              inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
              accessibilityLabel="Data final do filtro"
            />
          </View>

          {(customStartDate.length > 0 || customEndDate.length > 0) && (
            <Pressable
              onPress={() => {
                setCustomStartDate('');
                setCustomEndDate('');
              }}
              accessibilityRole="button"
              accessibilityLabel="Limpar datas personalizadas"
              style={styles.clearCustomDatesBtn}
            >
              <Feather name="x" size={14} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>
      ) : null}

      {/* Categorias */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryChipsRow}
      >
        <Pressable
          onPress={() => setSelectedCategory('all')}
          accessibilityRole="button"
          accessibilityState={{ selected: selectedCategory === 'all' }}
          accessibilityLabel="Todas as categorias"
          style={[
            styles.categoryFilterChip,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
            selectedCategory === 'all' && [
              styles.categoryFilterChipActive,
              { backgroundColor: colors.primary, borderColor: colors.primary },
            ],
          ]}
        >
          <Text
            style={[
              styles.categoryFilterChipText,
              { color: colors.textSecondary },
              selectedCategory === 'all' && styles.categoryFilterChipTextActive,
            ]}
          >
            Todas
          </Text>
        </Pressable>

        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Categoria ${cat.label}`}
              style={[
                styles.categoryFilterChip,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                isActive && [
                  styles.categoryFilterChipActive,
                  {
                    backgroundColor: cat.id === 'receita' ? colors.income : cat.color,
                    borderColor: cat.id === 'receita' ? colors.income : cat.color,
                  },
                ],
              ]}
            >
              <Feather name={cat.iconName} size={13} color={isActive ? '#FFFFFF' : cat.color} />
              <Text
                style={[
                  styles.categoryFilterChipText,
                  { color: colors.textSecondary },
                  isActive && styles.categoryFilterChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </AppCard>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   TELA PRINCIPAL: TransactionsScreen
   ══════════════════════════════════════════════════════════════════════════════ */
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
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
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

      if (selectedCategory !== 'all' && tx.categoryId !== selectedCategory) {
        return false;
      }

      if (monthFilter === 'current') {
        const now = new Date();
        const curYear = now.getFullYear();
        const curMonth = String(now.getMonth() + 1).padStart(2, '0');
        const prefix = `${curYear}-${curMonth}`;
        if (!tx.date.startsWith(prefix)) return false;
      } else if (monthFilter === 'custom') {
        if (customStartDate && isValidBRDate(customStartDate)) {
          const isoStart = brDateToISO(customStartDate);
          if (tx.date < isoStart) return false;
        }
        if (customEndDate && isValidBRDate(customEndDate)) {
          const isoEnd = brDateToISO(customEndDate);
          if (tx.date > isoEnd) return false;
        }
      }

      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase().trim();
        const titleMatch = tx.title.toLowerCase().includes(q);
        const descMatch = tx.description?.toLowerCase().includes(q) ?? false;
        const catMeta = getCategoryById(tx.categoryId);
        const catMatch = catMeta.label.toLowerCase().includes(q);
        if (!titleMatch && !descMatch && !catMatch) return false;
      }

      return true;
    });
  }, [
    transactions,
    typeFilter,
    selectedCategory,
    monthFilter,
    customStartDate,
    customEndDate,
    searchQuery,
  ]);

  const handleQuickRepeat = async (sourceTx: Transaction) => {
    const today = new Date().toISOString().split('T')[0];
    await addTransaction({
      title: sourceTx.title,
      description: sourceTx.description,
      amount: sourceTx.amount,
      type: sourceTx.type,
      categoryId: sourceTx.categoryId,
      date: today,
      isRecurring: sourceTx.isRecurring,
      isFrequent: true,
      installments: sourceTx.installments,
    });
    triggerSuccessFeedback('Lançamento repetido hoje com sucesso!');
  };

  const handleConfirmDelete = async () => {
    if (!transactionToDelete) return;
    await deleteTransaction(transactionToDelete.id);
    setTransactionToDelete(null);
    triggerSuccessFeedback('Lançamento excluído com sucesso.');
  };

  const handleClearFilters = () => {
    setTypeFilter('all');
    setSelectedCategory('all');
    setMonthFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setSearchQuery('');
  };

  const hasActiveFilters =
    typeFilter !== 'all' ||
    selectedCategory !== 'all' ||
    monthFilter !== 'all' ||
    searchQuery.length > 0;

  const renderListHeader = () => (
    <>
      <GlobalHeader
        variant="internal"
        title="Lançamentos"
        avatarUri={user?.avatarUri}
        onPressSettings={() => navigation.navigate('Settings')}
        onPressProfile={() => navigation.navigate('ProfileEdit')}
      />

      <View style={styles.body}>
        <TransactionsFilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          monthFilter={monthFilter}
          setMonthFilter={setMonthFilter}
          customStartDate={customStartDate}
          setCustomStartDate={setCustomStartDate}
          customEndDate={customEndDate}
          setCustomEndDate={setCustomEndDate}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          colors={colors}
          isDark={isDark}
        />

        <FrequentTransactionsSection
          frequentTransactions={frequentTransactions}
          onQuickRepeat={(tx) => void handleQuickRepeat(tx)}
          colors={colors}
          isDark={isDark}
        />

        {typeFilter === 'recurring' ? (
          <AppCard>
            <View style={styles.recurringSummaryRow}>
              <View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Total de Gastos Recorrentes
                </Text>
                <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                  {recurringTransactions.length} assinatura(s) / conta(s) fixa(s)
                </Text>
              </View>
              <Text style={[styles.recurringTotalValue, { color: colors.expense }]}>
                {formatCurrency(totalRecurringMonthly)}/mês
              </Text>
            </View>
          </AppCard>
        ) : null}

        <SectionHeader
          title={`Todos os Lançamentos (${filteredTransactions.length})`}
          icon="list"
          iconBgColor={isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight}
          iconColor={isDark ? colors.accent : colors.headerBg}
          rightAction={
            hasActiveFilters ? (
              <Pressable
                onPress={handleClearFilters}
                accessibilityRole="button"
                accessibilityLabel="Limpar filtros"
              >
                <Text style={[styles.clearFiltersText, { color: colors.accent }]}>
                  Limpar filtros
                </Text>
              </Pressable>
            ) : null
          }
        />
      </View>
    </>
  );

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={{ paddingHorizontal: 16 }}>
            <TransactionListItem
              tx={item}
              isLast={index === filteredTransactions.length - 1}
              onEdit={() => openTransactionModal(item)}
              onRepeat={() => void handleQuickRepeat(item)}
              onDelete={() => setTransactionToDelete(item)}
              colors={colors}
              isDark={isDark}
            />
          </View>
        )}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 16 }}>
            <EmptyState
              iconName="search"
              title="Nenhum lançamento encontrado"
              description="Não há transações correspondentes aos filtros aplicados. Limpe os filtros ou adicione um novo lançamento pelo botão +."
            />
          </View>
        }
        contentContainerStyle={{
          paddingBottom: 100 + insets.bottom,
        }}
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={5}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />

      <ConfirmDialog
        visible={Boolean(transactionToDelete)}
        title="Excluir transação?"
        description="Esta ação não pode ser desfeita. O valor será removido do seu saldo e histórico."
        confirmLabel="Sim, Excluir"
        cancelLabel="Cancelar"
        onCancel={() => setTransactionToDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <KeyboardDoneAccessory />
    </View>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   ESTILOS CONSOLIDADOS
   ══════════════════════════════════════════════════════════════════════════════ */
const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  recurringSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  recurringTotalValue: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  clearFiltersText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  // Item de Transação
  txItemContainer: {
    paddingVertical: spacing.md,
  },
  txItemBorder: {
    borderBottomWidth: 1,
  },
  txMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  txInfoCol: {
    flex: 1,
    gap: 2,
  },
  txTitleText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  txMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  txDateText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  recurringBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: borderRadius.sm,
  },
  recurringBadgeText: {
    fontSize: 10,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  txAmountText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  txActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingLeft: 44,
  },
  actionBtnNeutral: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    minHeight: MIN_TOUCH_TARGET - 6,
  },
  actionBtnDanger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: borderRadius.sm,
    minHeight: MIN_TOUCH_TARGET - 6,
  },
  actionBtnPressed: {
    opacity: 0.7,
  },
  actionBtnNeutralText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  actionBtnDangerText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  // Barra de Busca e Filtros
  searchRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    paddingVertical: 0,
  },
  typeFilterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  typeFilterPill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: MIN_TOUCH_TARGET - 10,
  },
  typeFilterPillActive: {
    elevation: 1,
  },
  typeFilterPillText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  typeFilterPillTextActive: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  periodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  periodChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  periodChipActive: {
    borderWidth: 1,
  },
  periodChipText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
  },
  periodChipTextActive: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  customDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  customDateCol: {
    flex: 1,
  },
  customDateLabel: {
    fontSize: 10,
    fontFamily: typography.fontFamily.regular,
    marginBottom: 2,
  },
  customDateInput: {
    height: 36,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
  },
  clearCustomDatesBtn: {
    padding: spacing.xs,
    marginTop: 12,
  },
  categoryChipsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: 2,
  },
  categoryFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    minHeight: MIN_TOUCH_TARGET - 12,
  },
  categoryFilterChipActive: {},
  categoryFilterChipText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  categoryFilterChipTextActive: {
    color: '#FFFFFF',
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  // Frequentes
  frequentCardsRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  frequentQuickCard: {
    width: 140,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    gap: spacing.xs,
  },
  frequentQuickCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  repeatTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  repeatTagText: {
    fontSize: 9,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  frequentQuickTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  frequentQuickAmount: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
});

export default TransactionsScreen;

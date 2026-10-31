import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, typography } from '../../theme';
import { GlobalHeader } from '../../components/GlobalHeader';
import { AppCard } from '../../components/AppCard';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import { KeyboardDoneAccessory } from '../../components/KeyboardDoneAccessory';
import { formatCurrency } from '../../utils/currency';
import { brDateToISO, isValidBRDate } from '../../utils/date';
import { getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, Transaction } from '../../models';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import { FrequentTransactionsSection } from './FrequentTransactionsSection';
import { TransactionListItem } from './TransactionListItem';
import { TransactionsFilterBar } from './TransactionsFilterBar';

export type TypeFilter = 'all' | 'expense' | 'income' | 'recurring';
export type MonthFilter = 'all' | 'current' | 'custom';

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

  // Estados locais de filtro e pesquisa
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [monthFilter, setMonthFilter] = useState<MonthFilter>('all');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Confirmação de exclusão
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);

  // Sincroniza filtro vindo da Dashboard (ex: Top 3 categorias)
  useEffect(() => {
    if (route.params?.filterCategoryId) {
      setSelectedCategory(route.params.filterCategoryId);
      setTypeFilter('expense');
    }
  }, [route.params?.filterCategoryId]);

  const currentMonthPrefix = useMemo(() => new Date().toISOString().slice(0, 7), []);

  const frequentTransactions = useMemo(() => {
    const fromUser = transactions.filter((t) => t.isFrequent);
    return fromUser.length > 0 ? fromUser.slice(0, 6) : transactions.slice(0, 4);
  }, [transactions]);

  const recurringTransactions = useMemo(
    () => transactions.filter((t) => t.isRecurring),
    [transactions],
  );

  const totalRecurringMonthly = useMemo(
    () =>
      recurringTransactions
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0),
    [recurringTransactions],
  );

  // Lista filtrada
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter === 'expense' && tx.type !== 'expense') return false;
      if (typeFilter === 'income' && tx.type !== 'income') return false;
      if (typeFilter === 'recurring' && !tx.isRecurring) return false;

      if (selectedCategory !== 'all' && tx.categoryId !== selectedCategory) {
        return false;
      }

      if (monthFilter === 'current' && !tx.date.startsWith(currentMonthPrefix)) {
        return false;
      }
      if (monthFilter === 'custom') {
        const txIso = tx.date.split('T')[0];
        if (customStartDate && isValidBRDate(customStartDate)) {
          const startIso = brDateToISO(customStartDate);
          if (txIso < startIso) return false;
        }
        if (customEndDate && isValidBRDate(customEndDate)) {
          const endIso = brDateToISO(customEndDate);
          if (txIso > endIso) return false;
        }
      }

      if (searchQuery.trim().length > 0) {
        const q = searchQuery.trim().toLowerCase();
        const catLabel = getCategoryById(tx.categoryId).label.toLowerCase();
        const matchesTitle = tx.title.toLowerCase().includes(q);
        const matchesDesc = (tx.description ?? '').toLowerCase().includes(q);
        const matchesCat = catLabel.includes(q);
        if (!matchesTitle && !matchesDesc && !matchesCat) {
          return false;
        }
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
    currentMonthPrefix,
    searchQuery,
  ]);

  const handleQuickRepeat = async (tx: Transaction): Promise<void> => {
    const todayIso = new Date().toISOString().slice(0, 10);
    await addTransaction({
      title: tx.title,
      description: tx.description ?? tx.title,
      amount: tx.amount,
      type: tx.type,
      categoryId: tx.categoryId,
      date: todayIso,
      isRecurring: tx.isRecurring,
      isFrequent: true,
      installments: tx.installments,
      isDemoData: false,
    });
    triggerSuccessFeedback('Lançamento repetido com sucesso!');
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!transactionToDelete) return;
    await deleteTransaction(transactionToDelete.id);
    setTransactionToDelete(null);
  };

  const handleClearFilters = (): void => {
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

  // Renderizador do cabeçalho da FlatList (contém filtros e atalhos rápidos)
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

      {/* ── Modal de Confirmação de Exclusão ── */}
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
});

export default TransactionsScreen;

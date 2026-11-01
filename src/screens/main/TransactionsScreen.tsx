import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  colors,
  spacing,
  typography,
} from '../../theme';
import {
  AppCard,
  ConfirmDialog,
  EmptyState,
  GlobalHeader,
  KeyboardDoneAccessory,
  SectionHeader,
} from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  brDateToISO,
  formatCurrency,
  isValidBRDate,
} from '../../utils';
import { getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryId, Transaction } from '../../models';
import {
  FrequentTransactionsSection,
  MonthFilter,
  TransactionListItem,
  TransactionsFilterBar,
  TypeFilter,
} from './transactions';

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

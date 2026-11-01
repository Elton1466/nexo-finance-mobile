import type { CategoryId, Transaction } from '../../../models';
import type { ThemeColors } from '../../../theme';

export type TypeFilter = 'all' | 'expense' | 'income' | 'recurring';
export type MonthFilter = 'all' | 'current' | 'custom';

export const TYPE_FILTER_ITEMS = [
  { id: 'all', label: 'Todas' },
  { id: 'expense', label: 'Despesas' },
  { id: 'income', label: 'Receitas' },
  { id: 'recurring', label: 'Fixas' },
] as const;

export const PERIOD_FILTER_ITEMS = [
  { id: 'all', label: 'Histórico' },
  { id: 'current', label: 'Mês atual' },
  { id: 'custom', label: 'Personalizado' },
] as const;

export interface TransactionListItemProps {
  tx: Transaction;
  isLast?: boolean;
  onEdit: () => void;
  onRepeat: () => void;
  onDelete: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

export interface FrequentTransactionsProps {
  frequentTransactions: Transaction[];
  onQuickRepeat: (tx: Transaction) => void;
  colors: ThemeColors;
  isDark: boolean;
}

export interface FilterBarProps {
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

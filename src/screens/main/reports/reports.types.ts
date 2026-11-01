import type { CategoryId, FinancialGoal, TopExpenseItem, Transaction } from '../../../models';
import type { HealthScoreResult } from '../../../utils';
import type { ThemeColors } from '../../../theme';

export type ReportTab = 'all' | 'health' | 'expenses' | 'evolution';
export type PeriodFilter = 'month' | 'quarter' | 'semester' | 'year' | 'all';

export interface PeriodBreakdownItem {
  categoryId: CategoryId;
  label: string;
  color: string;
  bgColor: string;
  iconName: string;
  amount: number;
  percentage: number;
}

export interface PeriodAnalyticsResult {
  transactionsCount: number;
  totalExpense: number;
  breakdown: PeriodBreakdownItem[];
  top3Expenses: TopExpenseItem[];
  recentItems: Transaction[];
}

export interface OverviewTabProps {
  healthData: HealthScoreResult;
  top3Expenses: Array<{ label: string; amount: number; percentage: number }>;
  currentBalance: number;
  patrimonyVariation: { percent: number; formattedPercent: string };
  goals: FinancialGoal[];
  hideValues: boolean;
  setActiveTab: (tab: ReportTab) => void;
  onNavigatePlanning: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

export interface HealthTabProps {
  healthData: HealthScoreResult;
  scoreAngleDash: string;
  goals: FinancialGoal[];
  hideValues: boolean;
  onNavigatePlanning: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

export interface ExpensesTabProps {
  periodFilter: PeriodFilter;
  setPeriodFilter: (filter: PeriodFilter) => void;
  activePeriodLabel: string;
  periodAnalytics: PeriodAnalyticsResult;
  hideValues: boolean;
  transactions: Transaction[];
  onSelectCategory: (categoryId: CategoryId) => void;
  onNavigateAllTransactions: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

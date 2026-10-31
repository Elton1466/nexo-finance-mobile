import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  CategoryBudget,
  CategoryExpenseSummary,
  CategoryId,
  FinancialGoal,
  TopExpenseItem,
  Transaction,
} from '../models';

export type { CategoryExpenseSummary, TopExpenseItem };
import { computeFinancialMetrics } from '../utils/patrimony';
import {
  budgetRepository,
  transactionRepository,
  type CreateTransactionInput,
  type UpdateTransactionInput,
} from '../data/transactionRepository';
import {
  goalRepository,
  type CreateGoalInput,
  type UpdateGoalInput,
} from '../data/goalRepository';
import { seedDemoData } from '../data/seed';
import { useAuth } from './AuthContext';

export interface FinanceContextData {
  transactions: Transaction[];
  goals: FinancialGoal[];
  budgets: CategoryBudget[];
  isLoading: boolean;
  error: string | null;

  // Métricas dinâmicas calculadas a partir do SQLite
  effectiveRefDate: Date;
  currentBalance: number;
  monthlyBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  predictedMonthlyResult: number;
  expensesByCategory: Record<CategoryId, CategoryExpenseSummary>;
  monthlyExpensesByCategory: Record<CategoryId, CategoryExpenseSummary>;
  top3Expenses: TopExpenseItem[];

  // Controle global do Modal de Lançamento (+) e Feedback de Sucesso
  isTransactionModalOpen: boolean;
  editingTransaction: Transaction | null;
  openTransactionModal: (tx?: Transaction) => void;
  closeTransactionModal: () => void;
  showSuccessFeedback: boolean;
  successFeedbackMessage: string;
  setShowSuccessFeedback: React.Dispatch<React.SetStateAction<boolean>>;
  triggerSuccessFeedback: (message?: string) => void;

  // Recarregamento manual e restauração de dados de demonstração [DEMO]
  refreshFinanceData: () => Promise<void>;
  restoreDemoData: () => Promise<void>;

  // Operações CRUD — Transações
  addTransaction: (
    data: Omit<CreateTransactionInput, 'userId'>,
  ) => Promise<Transaction>;
  updateTransaction: (
    id: string,
    data: UpdateTransactionInput,
  ) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;

  // Operações CRUD — Metas Financeiras
  addGoal: (data: Omit<CreateGoalInput, 'userId'>) => Promise<FinancialGoal>;
  updateGoal: (id: string, data: UpdateGoalInput) => Promise<FinancialGoal>;
  addGoalContribution: (
    id: string,
    contributionAmount: number,
  ) => Promise<FinancialGoal>;
  deleteGoal: (id: string) => Promise<void>;

  // Operações CRUD — Orçamentos por Categoria
  upsertBudget: (
    categoryId: CategoryId,
    limitAmount: number,
    monthYear?: string,
  ) => Promise<CategoryBudget>;
  updateBudget: (id: string, limitAmount: number) => Promise<CategoryBudget>;
  deleteBudget: (id: string) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextData | undefined>(undefined);

function getCurrentMonthYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Controle de visibilidade e edição do TransactionModal
  const [isTransactionModalOpen, setIsTransactionModalOpen] =
    useState<boolean>(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  // Toast / feedback global de sucesso pós-ação
  const [showSuccessFeedback, setShowSuccessFeedback] =
    useState<boolean>(false);
  const [successFeedbackMessage, setSuccessFeedbackMessage] =
    useState<string>('Operação realizada com sucesso!');
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerSuccessFeedback = useCallback(
    (message = 'Operação realizada com sucesso!') => {
      setSuccessFeedbackMessage(message);
      setShowSuccessFeedback(true);
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
      feedbackTimerRef.current = setTimeout(() => {
        setShowSuccessFeedback(false);
      }, 2500);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const refreshFinanceData = useCallback(async (): Promise<void> => {
    if (!user) {
      setTransactions([]);
      setGoals([]);
      setBudgets([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const currentMonthYear = getCurrentMonthYear();
      const [loadedTransactions, loadedGoals, currentBudgets] =
        await Promise.all([
          transactionRepository.getAllByUser(user.id),
          goalRepository.getAllByUser(user.id),
          budgetRepository.getAllByUserAndMonth(user.id, currentMonthYear),
        ]);

      let effectiveBudgets = currentBudgets;
      if (effectiveBudgets.length === 0) {
        const allUserBudgets = await budgetRepository.getAllByUser(user.id);
        if (allUserBudgets.length > 0) {
          const sorted = [...allUserBudgets].sort(
            (a: CategoryBudget, b: CategoryBudget) =>
              (b.monthYear ?? '').localeCompare(a.monthYear ?? ''),
          );
          const latestMonth = sorted[0].monthYear;
          effectiveBudgets = allUserBudgets.filter(
            (b: CategoryBudget) => b.monthYear === latestMonth,
          );
        }
      }

      setTransactions(loadedTransactions);
      setGoals(loadedGoals);
      setBudgets(effectiveBudgets);
    } catch (err) {
      console.error('[FinanceContext] Erro ao carregar dados do SQLite:', err);
      setError('Não foi possível carregar os dados financeiros do banco local.');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshFinanceData();
  }, [refreshFinanceData]);

  // Cálculos de métricas analíticas
  const {
    effectiveRefDate,
    currentBalance,
    monthlyBalance,
    monthlyIncome,
    monthlyExpenses,
    predictedMonthlyResult,
    expensesByCategory,
    top3Expenses,
  } = useMemo(
    () => computeFinancialMetrics(transactions, budgets),
    [transactions, budgets],
  );

  const openTransactionModal = useCallback((tx?: Transaction): void => {
    setEditingTransaction(tx ?? null);
    setIsTransactionModalOpen(true);
  }, []);

  const closeTransactionModal = useCallback((): void => {
    setIsTransactionModalOpen(false);
    setEditingTransaction(null);
  }, []);

  // ── CRUD: Transações ──────────────────────────────────────────────────────
  const addTransaction = useCallback(
    async (
      data: Omit<CreateTransactionInput, 'userId'>,
    ): Promise<Transaction> => {
      if (!user) {
        throw new Error('Usuário não autenticado.');
      }
      const created = await transactionRepository.createTransaction({
        ...data,
        userId: user.id,
      });
      await refreshFinanceData();
      triggerSuccessFeedback(
        created.type === 'expense'
          ? 'Despesa registrada com sucesso!'
          : 'Receita adicionada com sucesso!',
      );
      return created;
    },
    [user, refreshFinanceData, triggerSuccessFeedback],
  );

  const updateTransaction = useCallback(
    async (
      id: string,
      data: UpdateTransactionInput,
    ): Promise<Transaction> => {
      const updated = await transactionRepository.updateTransaction(id, data);
      if (!updated) {
        throw new Error('Transação não encontrada.');
      }
      await refreshFinanceData();
      triggerSuccessFeedback('Lançamento atualizado com sucesso!');
      return updated;
    },
    [refreshFinanceData, triggerSuccessFeedback],
  );

  const deleteTransaction = useCallback(
    async (id: string): Promise<void> => {
      await transactionRepository.deleteTransaction(id);
      await refreshFinanceData();
      triggerSuccessFeedback('Lançamento excluído com sucesso.');
    },
    [refreshFinanceData, triggerSuccessFeedback],
  );

  // ── CRUD: Metas Financeiras ───────────────────────────────────────────────
  const addGoal = useCallback(
    async (data: Omit<CreateGoalInput, 'userId'>): Promise<FinancialGoal> => {
      if (!user) {
        throw new Error('Usuário não autenticado.');
      }
      const created = await goalRepository.createGoal({
        ...data,
        userId: user.id,
      });
      await refreshFinanceData();
      triggerSuccessFeedback('Meta financeira criada com sucesso!');
      return created;
    },
    [user, refreshFinanceData, triggerSuccessFeedback],
  );

  const updateGoal = useCallback(
    async (id: string, data: UpdateGoalInput): Promise<FinancialGoal> => {
      const updated = await goalRepository.updateGoal(id, data);
      if (!updated) {
        throw new Error('Meta não encontrada.');
      }
      await refreshFinanceData();
      triggerSuccessFeedback('Meta atualizada com sucesso!');
      return updated;
    },
    [refreshFinanceData, triggerSuccessFeedback],
  );

  const addGoalContribution = useCallback(
    async (
      id: string,
      contributionAmount: number,
    ): Promise<FinancialGoal> => {
      const updated = await goalRepository.addContributionToGoal(id, contributionAmount);
      if (!updated) {
        throw new Error('Falha ao registrar aporte.');
      }
      await refreshFinanceData();
      triggerSuccessFeedback('Aporte registrado na meta!');
      return updated;
    },
    [refreshFinanceData, triggerSuccessFeedback],
  );

  const deleteGoal = useCallback(
    async (id: string): Promise<void> => {
      await goalRepository.deleteGoal(id);
      await refreshFinanceData();
      triggerSuccessFeedback('Meta excluída com sucesso.');
    },
    [refreshFinanceData, triggerSuccessFeedback],
  );

  // ── CRUD: Orçamentos por Categoria ────────────────────────────────────────
  const upsertBudget = useCallback(
    async (
      categoryId: CategoryId,
      limitAmount: number,
      monthYear?: string,
    ): Promise<CategoryBudget> => {
      if (!user) {
        throw new Error('Usuário não autenticado.');
      }
      const targetMonthYear = monthYear ?? getCurrentMonthYear();
      const budget = await budgetRepository.upsertCategoryBudget({
        userId: user.id,
        categoryId,
        monthYear: targetMonthYear,
        limitAmount,
      });
      await refreshFinanceData();
      triggerSuccessFeedback('Limite de categoria definido!');
      return budget;
    },
    [user, refreshFinanceData, triggerSuccessFeedback],
  );

  const updateBudget = useCallback(
    async (id: string, limitAmount: number): Promise<CategoryBudget> => {
      const updated = await budgetRepository.updateCategoryBudget(id, limitAmount);
      if (!updated) {
        throw new Error('Orçamento não encontrado.');
      }
      await refreshFinanceData();
      triggerSuccessFeedback('Limite orçamentário atualizado!');
      return updated;
    },
    [refreshFinanceData, triggerSuccessFeedback],
  );

  const deleteBudget = useCallback(
    async (id: string): Promise<void> => {
      await budgetRepository.deleteCategoryBudget(id);
      await refreshFinanceData();
      triggerSuccessFeedback('Orçamento excluído com sucesso!');
    },
    [refreshFinanceData, triggerSuccessFeedback],
  );

  const restoreDemoData = useCallback(async (): Promise<void> => {
    if (!user) {
      return;
    }
    await seedDemoData(user.id);
    await refreshFinanceData();
    triggerSuccessFeedback('Dados de demonstração restaurados com sucesso!');
  }, [user, refreshFinanceData, triggerSuccessFeedback]);

  const value = useMemo<FinanceContextData>(
    () => ({
      transactions,
      goals,
      budgets,
      isLoading,
      error,
      effectiveRefDate,
      currentBalance,
      monthlyBalance,
      monthlyIncome,
      monthlyExpenses,
      predictedMonthlyResult,
      expensesByCategory,
      monthlyExpensesByCategory: expensesByCategory,
      top3Expenses,
      isTransactionModalOpen,
      editingTransaction,
      openTransactionModal,
      closeTransactionModal,
      showSuccessFeedback,
      successFeedbackMessage,
      setShowSuccessFeedback,
      triggerSuccessFeedback,
      refreshFinanceData,
      restoreDemoData,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addGoal,
      updateGoal,
      addGoalContribution,
      deleteGoal,
      upsertBudget,
      updateBudget,
      deleteBudget,
    }),
    [
      transactions,
      goals,
      budgets,
      isLoading,
      error,
      effectiveRefDate,
      currentBalance,
      monthlyBalance,
      monthlyIncome,
      monthlyExpenses,
      predictedMonthlyResult,
      expensesByCategory,
      top3Expenses,
      isTransactionModalOpen,
      editingTransaction,
      openTransactionModal,
      closeTransactionModal,
      showSuccessFeedback,
      successFeedbackMessage,
      triggerSuccessFeedback,
      refreshFinanceData,
      restoreDemoData,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addGoal,
      updateGoal,
      addGoalContribution,
      deleteGoal,
      upsertBudget,
      updateBudget,
      deleteBudget,
    ],
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
};

export function useFinance(): FinanceContextData {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance deve ser utilizado dentro de um FinanceProvider.');
  }
  return context;
}

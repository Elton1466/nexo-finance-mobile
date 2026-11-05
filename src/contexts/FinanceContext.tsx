import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CategoryBudget,
  CategoryExpenseSummary,
  CategoryId,
  FinancialGoal,
  TopExpenseItem,
  Transaction,
} from '../models';
export type { CategoryExpenseSummary, TopExpenseItem };
import { computeFinancialMetrics, formatCurrency } from '../utils';
import { mapGoalIconToCategory } from '../constants';
import {
  budgetRepository,
  transactionRepository,
  goalRepository,
  type CreateTransactionInput,
  type UpdateTransactionInput,
  type CreateGoalInput,
  type UpdateGoalInput,
} from '../data/database';
import { seedDemoData } from '../data/seed';
import { useAuth } from './AuthContext';

export interface FinanceContextData {
  transactions: Transaction[];
  goals: FinancialGoal[];
  budgets: CategoryBudget[];
  isLoading: boolean;
  error: string | null;
  effectiveRefDate: Date;
  currentBalance: number;
  monthlyBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  predictedMonthlyResult: number;
  expensesByCategory: Record<CategoryId, CategoryExpenseSummary>;
  monthlyExpensesByCategory: Record<CategoryId, CategoryExpenseSummary>;
  top3Expenses: TopExpenseItem[];
  isTransactionModalOpen: boolean;
  editingTransaction: Transaction | null;
  openTransactionModal: (tx?: Transaction) => void;
  closeTransactionModal: () => void;
  showSuccessFeedback: boolean;
  successFeedbackMessage: string;
  setShowSuccessFeedback: React.Dispatch<React.SetStateAction<boolean>>;
  triggerSuccessFeedback: (message?: string) => void;
  refreshFinanceData: () => Promise<void>;
  restoreDemoData: () => Promise<void>;
  addTransaction: (data: Omit<CreateTransactionInput, 'userId'>) => Promise<Transaction>;
  updateTransaction: (id: string, data: UpdateTransactionInput) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
  addGoal: (data: Omit<CreateGoalInput, 'userId'>) => Promise<FinancialGoal>;
  updateGoal: (id: string, data: UpdateGoalInput) => Promise<FinancialGoal>;
  addGoalContribution: (id: string, contributionAmount: number) => Promise<FinancialGoal>;
  deleteGoal: (id: string) => Promise<void>;
  upsertBudget: (categoryId: CategoryId, limitAmount: number, monthYear?: string) => Promise<CategoryBudget>;
  updateBudget: (id: string, limitAmount: number) => Promise<CategoryBudget>;
  deleteBudget: (id: string) => Promise<void>;
}

const FinanceContext = createContext<FinanceContextData | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showSuccessFeedback, setShowSuccessFeedback] = useState(false);
  const [successFeedbackMessage, setSuccessFeedbackMessage] = useState('Operação realizada com sucesso!');
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadFinanceData = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const ym = new Date().toISOString().slice(0, 7);
      const [txs, gls, bgts] = await Promise.all([
        transactionRepository.findAll(userId),
        goalRepository.findAll(userId),
        budgetRepository.findByMonth(userId, ym),
      ]);
      setTransactions(txs);
      setGoals(gls);
      setBudgets(bgts);
    } catch {
      setError('Falha ao sincronizar dados com o SQLite.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.id) void loadFinanceData(user.id);
    else {
      setTransactions([]);
      setGoals([]);
      setBudgets([]);
      setIsLoading(false);
    }
  }, [user?.id, loadFinanceData]);

  const metrics = useMemo(() => computeFinancialMetrics(transactions, budgets), [transactions, budgets]);

  const triggerSuccessFeedback = useCallback((message = 'Operação realizada com sucesso!') => {
    if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
    setSuccessFeedbackMessage(message);
    setShowSuccessFeedback(true);
    successTimeoutRef.current = setTimeout(() => setShowSuccessFeedback(false), 2400);
  }, []);

  const openTransactionModal = useCallback((tx?: Transaction) => {
    setEditingTransaction(tx ?? null);
    setIsTransactionModalOpen(true);
  }, []);

  const closeTransactionModal = useCallback(() => {
    setIsTransactionModalOpen(false);
    setEditingTransaction(null);
  }, []);

  const refreshFinanceData = useCallback(async () => {
    if (user?.id) await loadFinanceData(user.id);
  }, [user?.id, loadFinanceData]);

  const restoreDemoData = useCallback(async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      await seedDemoData(user.id);
      await loadFinanceData(user.id);
      triggerSuccessFeedback('Dados demonstrativos restaurados!');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, loadFinanceData, triggerSuccessFeedback]);

  const addTransaction = useCallback(async (data: Omit<CreateTransactionInput, 'userId'>) => {
    if (!user?.id) throw new Error('Não autenticado');
    const created = await transactionRepository.create({ ...data, userId: user.id });
    setTransactions((prev) => [created, ...prev]);
    triggerSuccessFeedback('Lançamento adicionado!');
    return created;
  }, [user?.id, triggerSuccessFeedback]);

  const updateTransaction = useCallback(async (id: string, data: UpdateTransactionInput) => {
    const updated = await transactionRepository.update(id, data);
    if (!updated) throw new Error('Falha ao atualizar');
    setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
    triggerSuccessFeedback('Lançamento atualizado!');
    return updated;
  }, [triggerSuccessFeedback]);

  const deleteTransaction = useCallback(async (id: string) => {
    await transactionRepository.delete(id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    triggerSuccessFeedback('Lançamento excluído!');
  }, [triggerSuccessFeedback]);

  const addGoal = useCallback(async (data: Omit<CreateGoalInput, 'userId'>) => {
    if (!user?.id) throw new Error('Não autenticado');
    const created = await goalRepository.create({ ...data, userId: user.id });
    setGoals((prev) => [created, ...prev]);
    triggerSuccessFeedback('Meta adicionada!');
    return created;
  }, [user?.id, triggerSuccessFeedback]);

  const updateGoal = useCallback(async (id: string, data: UpdateGoalInput) => {
    const updated = await goalRepository.update(id, data);
    if (!updated) throw new Error('Falha ao atualizar meta');
    setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
    triggerSuccessFeedback('Meta atualizada!');
    return updated;
  }, [triggerSuccessFeedback]);

  const addGoalContribution = useCallback(async (id: string, amount: number) => {
    if (!user?.id) throw new Error('Não autenticado');
    if (amount <= 0) throw new Error('Valor de aporte deve ser maior que zero');

    const existingGoal = goals.find((g) => g.id === id) ?? (await goalRepository.findById(id));
    if (!existingGoal) throw new Error('Meta não encontrada');

    const categoryId = mapGoalIconToCategory(existingGoal.icon);
    const { updatedGoal, transaction } = await goalRepository.addContributionWithTransaction(
      id,
      amount,
      user.id,
      existingGoal.title,
      categoryId,
    );

    setGoals((prev) => prev.map((g) => (g.id === id ? updatedGoal : g)));
    setTransactions((prev) => [transaction, ...prev]);
    triggerSuccessFeedback(`Aporte de ${formatCurrency(amount)} realizado com sucesso!`);
    return updatedGoal;
  }, [user?.id, goals, triggerSuccessFeedback]);

  const deleteGoal = useCallback(async (id: string) => {
    await goalRepository.delete(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
    triggerSuccessFeedback('Meta excluída!');
  }, [triggerSuccessFeedback]);

  const upsertBudget = useCallback(async (catId: CategoryId, limitAmount: number, monthYear?: string) => {
    if (!user?.id) throw new Error('Não autenticado');
    const budget = await budgetRepository.upsert(user.id, catId, limitAmount, monthYear);
    setBudgets((prev) => {
      const idx = prev.findIndex((b) => b.categoryId === catId && b.monthYear === budget.monthYear);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = budget;
        return next;
      }
      return [...prev, budget];
    });
    triggerSuccessFeedback('Orçamento salvo!');
    return budget;
  }, [user?.id, triggerSuccessFeedback]);

  const updateBudget = useCallback(async (id: string, limitAmount: number) => {
    const updated = await budgetRepository.updateCategoryBudget(id, limitAmount);
    if (!updated) throw new Error('Falha ao atualizar orçamento');
    setBudgets((prev) => prev.map((b) => (b.id === id ? updated : b)));
    triggerSuccessFeedback('Orçamento atualizado!');
    return updated;
  }, [triggerSuccessFeedback]);

  const deleteBudget = useCallback(async (id: string) => {
    await budgetRepository.delete(id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    triggerSuccessFeedback('Orçamento excluído!');
  }, [triggerSuccessFeedback]);

  const value = useMemo(() => ({
    transactions, goals, budgets, isLoading, error, ...metrics,
    isTransactionModalOpen, editingTransaction, openTransactionModal, closeTransactionModal,
    showSuccessFeedback, successFeedbackMessage, setShowSuccessFeedback, triggerSuccessFeedback,
    refreshFinanceData, restoreDemoData, addTransaction, updateTransaction, deleteTransaction,
    addGoal, updateGoal, addGoalContribution, deleteGoal, upsertBudget, updateBudget, deleteBudget,
  }), [
    transactions, goals, budgets, isLoading, error, metrics,
    isTransactionModalOpen, editingTransaction, openTransactionModal, closeTransactionModal,
    showSuccessFeedback, successFeedbackMessage, triggerSuccessFeedback,
    refreshFinanceData, restoreDemoData, addTransaction, updateTransaction, deleteTransaction,
    addGoal, updateGoal, addGoalContribution, deleteGoal, upsertBudget, updateBudget, deleteBudget,
  ]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export function useFinance(): FinanceContextData {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  return ctx;
}

export default FinanceContext;

import type {
  CategoryBudget,
  CategoryExpenseSummary,
  CategoryId,
  TopExpenseItem,
  Transaction,
} from '../models';
import { CATEGORIES, getCategoryById, getDefaultCategoryLimit } from '../constants';
import { getEffectiveReferenceDate, isCurrentMonth } from './date';

export interface FinancialMetricsResult {
  effectiveRefDate: Date;
  currentBalance: number;
  monthlyBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  predictedMonthlyResult: number;
  expensesByCategory: Record<CategoryId, CategoryExpenseSummary>;
  monthlyExpensesByCategory: Record<CategoryId, CategoryExpenseSummary>;
  top3Expenses: TopExpenseItem[];
}

export interface PatrimonyVariationResult {
  percent: number;
  formattedPercent: string; // Ex: "+100,0%", "-100,0%", "0,0%"
  formattedBadge: string;   // Ex: "+100,0% no período", "-100,0% no período", "0,0% no período"
  isPositive: boolean;
}

/**
 * Formata um valor numérico percentual no padrão brasileiro com sinal explícito e 1 casa decimal.
 * Ex: 100 -> "+100,0%", -25.4 -> "-25,4%", 0 -> "0,0%"
 */
export function formatVariationPercent(value: number): string {
  if (value > 0) {
    return `+${value.toFixed(1).replace('.', ',')}%`;
  }
  if (value < 0) {
    return `${value.toFixed(1).replace('.', ',')}%`;
  }
  return '0,0%';
}

/**
 * Calcula a variação percentual de crescimento patrimonial entre dois valores:
 * Variação % = ((finalValue - initialValue) / |initialValue|) * 100
 */
export function calculatePatrimonyGrowth(
  initialValue: number,
  finalValue: number,
): PatrimonyVariationResult {
  let percent = 0;

  if (initialValue === 0) {
    if (finalValue === 0) {
      percent = 0;
    } else if (finalValue > 0) {
      percent = 100;
    } else {
      percent = -100;
    }
  } else {
    percent = ((finalValue - initialValue) / Math.abs(initialValue)) * 100;
  }

  const rounded = Math.round(percent * 10) / 10;
  const isPositive = rounded > 0;
  const formattedPercent = formatVariationPercent(rounded);
  const formattedBadge = `${formattedPercent} no período`;

  return {
    percent: rounded,
    formattedPercent,
    formattedBadge,
    isPositive,
  };
}

/**
 * Retorna os valores patrimoniais inicial (fim de Janeiro) e final (atual ou fim do ano)
 * do ano de referência para o cálculo de evolução patrimonial.
 */
export function getAnnualPatrimonyEndpoints(
  transactions: Transaction[],
  targetYear?: number,
): { initialValue: number; currentValue: number } {
  if (!transactions || transactions.length === 0) {
    return { initialValue: 0, currentValue: 0 };
  }

  const now = new Date();
  const year = targetYear ?? now.getFullYear();

  // Fim de Janeiro do ano selecionado (primeiro mês do período anual)
  const janLastDay = new Date(year, 1, 0).getDate();
  const janCutoff = `${year}-01-${String(janLastDay).padStart(2, '0')}`;

  // Fim do ano selecionado
  const decCutoff = `${year}-12-31`;

  let initialValue = 0;
  let currentValue = 0;

  for (const tx of transactions) {
    if (tx.date <= janCutoff) {
      if (tx.type === 'income') {
        initialValue += tx.amount;
      } else {
        initialValue -= tx.amount;
      }
    }
    if (tx.date <= decCutoff) {
      if (tx.type === 'income') {
        currentValue += tx.amount;
      } else {
        currentValue -= tx.amount;
      }
    }
  }

  return {
    initialValue: Math.round(initialValue * 100) / 100,
    currentValue: Math.round(currentValue * 100) / 100,
  };
}

/**
 * Calcula a variação percentual patrimonial entre o saldo inicial e o saldo final/atual.
 */
export function calculatePatrimonyVariation(
  initialBalance: number,
  currentBalance: number,
  _incomesOrIntermediate?: number | number[],
  _periodExpenses: number = 0,
  _intermediateBalances?: number[],
): PatrimonyVariationResult {
  return calculatePatrimonyGrowth(initialBalance, currentBalance);
}

/**
 * Calcula a variação patrimonial do período anual corrente
 * a partir do rol de transações reais do usuário e seu saldo atual.
 */
export function calculateCurrentPatrimonyVariation(
  transactions: Transaction[],
  currentBalance: number,
  targetYear?: number,
): PatrimonyVariationResult {
  if (!transactions || transactions.length === 0) {
    return {
      percent: 0,
      formattedPercent: '0,0%',
      formattedBadge: '0,0% no período',
      isPositive: true,
    };
  }

  const { initialValue, currentValue } = getAnnualPatrimonyEndpoints(
    transactions,
    targetYear,
  );

  const effectiveFinal = currentBalance !== 0 ? currentBalance : currentValue;
  return calculatePatrimonyGrowth(initialValue, effectiveFinal);
}

/**
 * Computa de forma pura as métricas financeiras consolidadas (saldo all-time,
 * saldo mensal, receitas/despesas do mês, detalhamento por categoria e top 3 despesas).
 * Isolado do FinanceContext para viabilizar testes unitários e respeitar o SRP.
 */
export function computeFinancialMetrics(
  transactions: Transaction[],
  budgets: CategoryBudget[],
): FinancialMetricsResult {
  // 1. Total Acumulado Geral (All-Time): utilizado exclusivamente para compor currentBalance
  let allTimeIncome = 0;
  let allTimeExpenses = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      allTimeIncome += tx.amount;
    } else {
      allTimeExpenses += tx.amount;
    }
  }
  const balance = allTimeIncome - allTimeExpenses;

  // 2. Transações estritas do mês corrente (Current Month)
  const effectiveRefDate = getEffectiveReferenceDate(transactions);

  const currentMonthTransactions = transactions.filter((t) =>
    isCurrentMonth(t.date, effectiveRefDate),
  );

  let mIncome = 0;
  let mExpenses = 0;

  const categorySpentMap: Record<CategoryId, number> = {
    compras: 0,
    casa: 0,
    transporte: 0,
    alimentacao: 0,
    saude: 0,
    lazer: 0,
    viagem: 0,
    educacao: 0,
    receita: 0,
    outros: 0,
  };

  for (const tx of currentMonthTransactions) {
    if (tx.type === 'income') {
      mIncome += tx.amount;
    } else {
      mExpenses += tx.amount;
      const catId = tx.categoryId;
      if (catId in categorySpentMap) {
        categorySpentMap[catId] += tx.amount;
      }
    }
  }

  const predictedResult = mIncome - mExpenses;

  const budgetByCategory = new Map<CategoryId, CategoryBudget>();
  for (const b of budgets) {
    budgetByCategory.set(b.categoryId, b);
  }

  const categorySummaries = {} as Record<CategoryId, CategoryExpenseSummary>;

  for (const cat of CATEGORIES) {
    const catId = cat.id;
    const spent = categorySpentMap[catId] ?? 0;
    const budgetRecord = budgetByCategory.get(catId);
    const limit = budgetRecord
      ? budgetRecord.limitAmount
      : getDefaultCategoryLimit(catId);

    // Sem trava em 100% — Heurística 1 (Visibilidade do Status do Sistema)
    const percentageOfLimit = limit > 0 ? (spent / limit) * 100 : 0;
    const percentageOfTotalExpenses =
      mExpenses > 0 ? (spent / mExpenses) * 100 : 0;

    categorySummaries[catId] = {
      categoryId: catId,
      label: cat.label,
      color: cat.color,
      bgColor: cat.bgColor,
      iconName: cat.iconName,
      spent,
      limit,
      percentageOfLimit,
      percentageOfTotalExpenses,
      isOverLimit: limit > 0 && spent > limit,
      budgetId: budgetRecord?.id,
    };
  }

  const sortedExpenseCategories = Object.values(categorySummaries)
    .filter((item) => item.categoryId !== 'receita' && item.spent > 0)
    .sort((a, b) => b.spent - a.spent);

  const top3: TopExpenseItem[] = sortedExpenseCategories
    .slice(0, 3)
    .map((item, index) => {
      const meta = getCategoryById(item.categoryId);
      return {
        rank: index + 1,
        categoryId: item.categoryId,
        label: meta.label,
        color: meta.color,
        bgColor: meta.bgColor,
        iconName: meta.iconName,
        amount: item.spent,
        percentage: item.percentageOfTotalExpenses,
      };
    });

  return {
    effectiveRefDate,
    currentBalance: balance,
    monthlyBalance: predictedResult,
    monthlyIncome: mIncome,
    monthlyExpenses: mExpenses,
    predictedMonthlyResult: predictedResult,
    expensesByCategory: categorySummaries,
    monthlyExpensesByCategory: categorySummaries,
    top3Expenses: top3,
  };
}

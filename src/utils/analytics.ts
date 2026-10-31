import type {
  CategoryBudget,
  CategoryExpenseSummary,
  CategoryId,
  FinancialGoal,
  TopExpenseItem,
  Transaction,
} from '../models';
import { CATEGORIES, getCategoryById, getDefaultCategoryLimit } from '../constants';
import { formatCurrency, getEffectiveReferenceDate, isCurrentMonth } from './formatters';

/* ══════════════════════════════════════════════════════════════════════════════
   1. MÉTRICAS FINANCEIRAS E EVOLUÇÃO PATRIMONIAL
   ══════════════════════════════════════════════════════════════════════════════ */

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
  formattedPercent: string;
  formattedBadge: string;
  isPositive: boolean;
}

export function formatVariationPercent(value: number): string {
  if (value > 0) return `+${value.toFixed(1).replace('.', ',')}%`;
  if (value < 0) return `${value.toFixed(1).replace('.', ',')}%`;
  return '0,0%';
}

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

export function getAnnualPatrimonyEndpoints(
  transactions: Transaction[],
  targetYear?: number,
): { initialValue: number; currentValue: number } {
  if (!transactions || transactions.length === 0) {
    return { initialValue: 0, currentValue: 0 };
  }

  const now = new Date();
  const year = targetYear ?? now.getFullYear();

  const janLastDay = new Date(year, 1, 0).getDate();
  const janCutoff = `${year}-01-${String(janLastDay).padStart(2, '0')}`;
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

export function calculatePatrimonyVariation(
  initialBalance: number,
  currentBalance: number,
): PatrimonyVariationResult {
  return calculatePatrimonyGrowth(initialBalance, currentBalance);
}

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

export function computeFinancialMetrics(
  transactions: Transaction[],
  budgets: CategoryBudget[],
): FinancialMetricsResult {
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

/* ══════════════════════════════════════════════════════════════════════════════
   2. DIAGNÓSTICO E SCORE DE SAÚDE FINANCEIRA
   ══════════════════════════════════════════════════════════════════════════════ */

export type HealthDiagnosticTone = 'positive' | 'warning' | 'danger' | 'info';

export interface HealthDiagnosticItem {
  id: string;
  tone: HealthDiagnosticTone;
  title: string;
  description: string;
  metricBadge?: string;
}

export interface HealthScoreResult {
  score: number;
  statusLabel: 'Excelente' | 'Bom' | 'Atenção' | 'Crítico';
  statusColor: string;
  statusBg: string;
  savingsRatePercent: number;
  withinLimitCount: number;
  totalBudgetsCount: number;
  exceededCategories: Array<{
    categoryId: CategoryId;
    label: string;
    spent: number;
    limit: number;
    percent: number;
  }>;
  averageGoalPercent: number;
  diagnostics: HealthDiagnosticItem[];
}

export interface CalculateHealthScoreParams {
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlyGlobalLimit: number;
  budgets: CategoryBudget[];
  expensesByCategory: Record<CategoryId, CategoryExpenseSummary>;
  goals: FinancialGoal[];
}

export function calculateHealthScore({
  monthlyIncome,
  monthlyExpenses,
  monthlyGlobalLimit,
  budgets,
  expensesByCategory,
  goals,
}: CalculateHealthScoreParams): HealthScoreResult {
  let savingsRate = 0;
  let savingsScore = 0;

  if (monthlyIncome > 0) {
    savingsRate = (monthlyIncome - monthlyExpenses) / monthlyIncome;
    if (savingsRate >= 0.3) {
      savingsScore = 40 + Math.min(5, Math.round((savingsRate - 0.3) * 14));
    } else if (savingsRate >= 0) {
      savingsScore = Math.round((savingsRate / 0.3) * 40);
    } else {
      savingsScore = Math.max(0, Math.round(15 + savingsRate * 30));
    }
  } else if (monthlyExpenses === 0) {
    savingsScore = 25;
  }

  const savingsRatePercent = Math.round(savingsRate * 100);
  const netSavings = monthlyIncome - monthlyExpenses;

  let budgetScore = 0;
  let withinLimitCount = 0;
  const totalBudgetsCount = budgets.length;
  const exceededCategories: HealthScoreResult['exceededCategories'] = [];

  if (totalBudgetsCount > 0) {
    for (const b of budgets) {
      const catSummary = expensesByCategory[b.categoryId];
      const spent = catSummary ? catSummary.spent : 0;
      const percent =
        b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;

      if (spent <= b.limitAmount) {
        withinLimitCount += 1;
      } else {
        const meta = getCategoryById(b.categoryId);
        exceededCategories.push({
          categoryId: b.categoryId,
          label: meta.label,
          spent,
          limit: b.limitAmount,
          percent,
        });
      }
    }

    const budgetAdherenceRatio = withinLimitCount / totalBudgetsCount;
    budgetScore += Math.round(budgetAdherenceRatio * 25);
  } else {
    budgetScore += 20;
  }

  let globalLimitOver = false;
  if (monthlyGlobalLimit > 0) {
    if (monthlyExpenses <= monthlyGlobalLimit) {
      budgetScore += 10;
    } else {
      globalLimitOver = true;
      budgetScore += Math.max(0, Math.round(10 - ((monthlyExpenses - monthlyGlobalLimit) / monthlyGlobalLimit) * 15));
    }
  } else {
    budgetScore += 8;
  }

  let goalScore = 0;
  let averageGoalPercent = 0;
  const activeGoals = goals.filter((g) => g.currentAmount < g.targetAmount);

  if (activeGoals.length > 0) {
    const totalGoalPercent = activeGoals.reduce((acc, g) => {
      const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
      return acc + Math.min(100, pct);
    }, 0);

    averageGoalPercent = Math.round(totalGoalPercent / activeGoals.length);
    goalScore = Math.round((averageGoalPercent / 100) * 20);
  } else if (goals.length > 0) {
    averageGoalPercent = 100;
    goalScore = 20;
  } else {
    goalScore = 10;
  }

  const rawScore = savingsScore + budgetScore + goalScore;
  const score = Math.max(5, Math.min(100, rawScore));

  let statusLabel: HealthScoreResult['statusLabel'] = 'Excelente';
  let statusColor = '#16803C';
  let statusBg = '#E8F5EE';

  if (score < 40) {
    statusLabel = 'Crítico';
    statusColor = '#B42318';
    statusBg = '#FDECEB';
  } else if (score < 65) {
    statusLabel = 'Atenção';
    statusColor = '#A15C00';
    statusBg = '#FEF6E7';
  } else if (score < 80) {
    statusLabel = 'Bom';
    statusColor = '#0B57A4';
    statusBg = '#E0F4FC';
  }

  const diagnostics: HealthDiagnosticItem[] = [];

  if (savingsRate >= 0.2) {
    diagnostics.push({
      id: 'savings-great',
      tone: 'positive',
      title: 'Poupança sólida no período',
      description: `Você está guardando ${savingsRatePercent}% da sua renda este mês (${formatCurrency(netSavings)}).`,
      metricBadge: `${savingsRatePercent}% da renda`,
    });
  } else if (savingsRate >= 0) {
    diagnostics.push({
      id: 'savings-moderate',
      tone: 'warning',
      title: 'Capacidade de poupança moderada',
      description: `Sua poupança está em ${savingsRatePercent}%. O recomendado por especialistas é reservar pelo menos 20% da renda.`,
      metricBadge: `${savingsRatePercent}% poupado`,
    });
  } else {
    diagnostics.push({
      id: 'savings-negative',
      tone: 'danger',
      title: 'Despesas superando as receitas',
      description: `Você gastou ${formatCurrency(Math.abs(netSavings))} além do que recebeu no período. Cuidado com dívidas.`,
      metricBadge: `${savingsRatePercent}% (Déficit)`,
    });
  }

  if (exceededCategories.length > 0) {
    const names = exceededCategories.map((c) => c.label).join(', ');
    diagnostics.push({
      id: 'budget-exceeded',
      tone: 'danger',
      title: `${exceededCategories.length} categoria(s) estouraram o teto`,
      description: `Atenção especial para: ${names}. Considere redistribuir limites para o próximo mês.`,
      metricBadge: `${exceededCategories.length} acima do limite`,
    });
  } else if (totalBudgetsCount > 0) {
    diagnostics.push({
      id: 'budget-ok',
      tone: 'positive',
      title: 'Categorias sob controle',
      description: `Todas as ${totalBudgetsCount} categorias orçadas estão dentro do planejado.`,
      metricBadge: `${withinLimitCount}/${totalBudgetsCount} dentro do teto`,
    });
  }

  if (globalLimitOver) {
    diagnostics.push({
      id: 'global-limit-exceeded',
      tone: 'warning',
      title: 'Limite global de gastos ultrapassado',
      description: `O total de despesas (${formatCurrency(monthlyExpenses)}) superou o limite mensal definido de ${formatCurrency(monthlyGlobalLimit)}.`,
    });
  }

  if (goals.length > 0) {
    diagnostics.push({
      id: 'goals-active',
      tone: 'info',
      title: 'Evolução das metas financeiras',
      description: `Suas ${goals.length} metas de poupança estão em média ${averageGoalPercent}% concluídas.`,
      metricBadge: `${averageGoalPercent}% concluído`,
    });
  }

  return {
    score,
    statusLabel,
    statusColor,
    statusBg,
    savingsRatePercent,
    withinLimitCount,
    totalBudgetsCount,
    exceededCategories,
    averageGoalPercent,
    diagnostics,
  };
}

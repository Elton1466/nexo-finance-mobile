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

export function calculatePatrimonyGrowth(initialValue: number, finalValue: number): PatrimonyVariationResult {
  let percent = 0;
  if (initialValue === 0) {
    percent = finalValue > 0 ? 100 : finalValue < 0 ? -100 : 0;
  } else {
    percent = ((finalValue - initialValue) / Math.abs(initialValue)) * 100;
  }
  const isPositive = percent >= 0;
  const formattedPercent = formatVariationPercent(percent);
  return { percent, formattedPercent, formattedBadge: `${formattedPercent} no período`, isPositive };
}

export function getAnnualPatrimonyEndpoints(transactions: Transaction[], targetYear?: number): { initialValue: number; currentValue: number } {
  const effectiveYear = targetYear ?? new Date().getFullYear();
  const janCutoff = `${effectiveYear}-01-01T00:00:00.000Z`;
  const decCutoff = `${effectiveYear}-12-31T23:59:59.999Z`;
  let initialValue = 0;
  let currentValue = 0;

  for (const tx of transactions) {
    if (tx.date <= janCutoff) initialValue += tx.type === 'income' ? tx.amount : -tx.amount;
    if (tx.date <= decCutoff) currentValue += tx.type === 'income' ? tx.amount : -tx.amount;
  }
  return {
    initialValue: Math.round(initialValue * 100) / 100,
    currentValue: Math.round(currentValue * 100) / 100,
  };
}

export function calculatePatrimonyVariation(initialBalance: number, currentBalance: number): PatrimonyVariationResult {
  return calculatePatrimonyGrowth(initialBalance, currentBalance);
}

export function calculateCurrentPatrimonyVariation(transactions: Transaction[], currentBalance: number, targetYear?: number): PatrimonyVariationResult {
  if (!transactions?.length) return { percent: 0, formattedPercent: '0,0%', formattedBadge: '0,0% no período', isPositive: true };
  const { initialValue, currentValue } = getAnnualPatrimonyEndpoints(transactions, targetYear);
  return calculatePatrimonyGrowth(initialValue, currentBalance !== 0 ? currentBalance : currentValue);
}

export function calculateFinancialMetrics(transactions: Transaction[], budgets: CategoryBudget[] = [], customRefDate?: Date): FinancialMetricsResult {
  const effectiveRefDate = customRefDate ?? getEffectiveReferenceDate(transactions);
  let balance = 0;
  for (const tx of transactions) balance += tx.type === 'income' ? tx.amount : -tx.amount;

  const currentMonthTransactions = transactions.filter((tx) => isCurrentMonth(tx.date, effectiveRefDate));
  let mIncome = 0;
  let mExpenses = 0;
  const categorySpentMap: Record<string, number> = {};
  for (const cat of CATEGORIES) categorySpentMap[cat.id] = 0;

  for (const tx of currentMonthTransactions) {
    if (tx.type === 'income') mIncome += tx.amount;
    else {
      mExpenses += tx.amount;
      if (tx.categoryId in categorySpentMap) categorySpentMap[tx.categoryId] += tx.amount;
    }
  }

  const budgetByCategory = new Map<CategoryId, CategoryBudget>();
  for (const b of budgets) budgetByCategory.set(b.categoryId, b);

  const categorySummaries = {} as Record<CategoryId, CategoryExpenseSummary>;
  for (const cat of CATEGORIES) {
    const catId = cat.id;
    const spent = categorySpentMap[catId] ?? 0;
    const budgetRecord = budgetByCategory.get(catId);
    const limit = budgetRecord ? budgetRecord.limitAmount : getDefaultCategoryLimit(catId);
    categorySummaries[catId] = {
      categoryId: catId,
      label: cat.label,
      color: cat.color,
      bgColor: cat.bgColor,
      iconName: cat.iconName,
      spent,
      limit,
      percentageOfLimit: limit > 0 ? (spent / limit) * 100 : 0,
      percentageOfTotalExpenses: mExpenses > 0 ? (spent / mExpenses) * 100 : 0,
      isOverLimit: limit > 0 && spent > limit,
      budgetId: budgetRecord?.id,
    };
  }

  const sorted = Object.values(categorySummaries).filter((item) => item.categoryId !== 'receita' && item.spent > 0).sort((a, b) => b.spent - a.spent);
  const top3: TopExpenseItem[] = sorted.slice(0, 3).map((item, index) => ({
    rank: index + 1,
    categoryId: item.categoryId,
    label: item.label,
    color: item.color,
    bgColor: item.bgColor,
    iconName: item.iconName,
    amount: item.spent,
    percentage: item.percentageOfTotalExpenses,
  }));

  return {
    effectiveRefDate,
    currentBalance: balance,
    monthlyBalance: mIncome - mExpenses,
    monthlyIncome: mIncome,
    monthlyExpenses: mExpenses,
    predictedMonthlyResult: mIncome - mExpenses,
    expensesByCategory: categorySummaries,
    monthlyExpensesByCategory: categorySummaries,
    top3Expenses: top3,
  };
}

export const computeFinancialMetrics = calculateFinancialMetrics;

export interface HealthDiagnosticItem {
  id: string;
  tone: 'positive' | 'warning' | 'danger';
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
  exceededCategories: Array<{ categoryId: CategoryId; label: string; spent: number; limit: number; percent: number }>;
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
    savingsScore = savingsRate >= 0.3 ? 40 + Math.min(5, Math.round((savingsRate - 0.3) * 14)) : savingsRate >= 0 ? Math.round((savingsRate / 0.3) * 40) : Math.max(0, Math.round(15 + savingsRate * 30));
  } else if (monthlyExpenses === 0) {
    savingsScore = 25;
  }

  const savingsRatePercent = Math.round(savingsRate * 100);
  const netSavings = monthlyIncome - monthlyExpenses;
  let budgetScore = 0;
  let withinLimitCount = 0;
  const exceededCategories: HealthScoreResult['exceededCategories'] = [];

  if (budgets.length > 0) {
    for (const b of budgets) {
      const spent = expensesByCategory[b.categoryId]?.spent ?? 0;
      const percent = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
      if (spent <= b.limitAmount) withinLimitCount += 1;
      else exceededCategories.push({ categoryId: b.categoryId, label: getCategoryById(b.categoryId).label, spent, limit: b.limitAmount, percent });
    }
    budgetScore += Math.round((withinLimitCount / budgets.length) * 25);
  } else {
    budgetScore += 20;
  }

  let globalLimitOver = false;
  if (monthlyGlobalLimit > 0) {
    if (monthlyExpenses <= monthlyGlobalLimit) budgetScore += 10;
    else {
      globalLimitOver = true;
      budgetScore += Math.max(0, Math.round(10 - ((monthlyExpenses - monthlyGlobalLimit) / monthlyGlobalLimit) * 15));
    }
  } else budgetScore += 8;

  let goalScore = 0;
  let averageGoalPercent = 0;
  const activeGoals = goals.filter((g) => g.currentAmount < g.targetAmount);
  if (activeGoals.length > 0) {
    const totalGoalPercent = activeGoals.reduce((acc, g) => acc + Math.min(100, g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0), 0);
    averageGoalPercent = Math.round(totalGoalPercent / activeGoals.length);
    goalScore = Math.round((averageGoalPercent / 100) * 20);
  } else if (goals.length > 0) {
    averageGoalPercent = 100;
    goalScore = 20;
  } else goalScore = 10;

  const score = Math.max(5, Math.min(100, savingsScore + budgetScore + goalScore));
  let statusLabel: HealthScoreResult['statusLabel'] = 'Excelente';
  let statusColor = '#16803C';
  let statusBg = '#E8F5EE';
  if (score < 40) { statusLabel = 'Crítico'; statusColor = '#B42318'; statusBg = '#FDECEB'; }
  else if (score < 65) { statusLabel = 'Atenção'; statusColor = '#A15C00'; statusBg = '#FEF6E7'; }
  else if (score < 80) { statusLabel = 'Bom'; statusColor = '#0B57A4'; statusBg = '#E0F4FC'; }

  const diagnostics: HealthDiagnosticItem[] = [];
  if (savingsRate >= 0.2) {
    diagnostics.push({ id: 'savings-great', tone: 'positive', title: 'Poupança sólida no período', description: `Você está guardando ${savingsRatePercent}% da sua renda (${formatCurrency(netSavings)}).`, metricBadge: `${savingsRatePercent}% da renda` });
  } else if (savingsRate >= 0) {
    diagnostics.push({ id: 'savings-moderate', tone: 'warning', title: 'Capacidade de poupança moderada', description: `Sua poupança está em ${savingsRatePercent}%. O recomendado é reservar pelo menos 20%.`, metricBadge: `${savingsRatePercent}% poupado` });
  } else {
    diagnostics.push({ id: 'savings-negative', tone: 'danger', title: 'Despesas superando receitas', description: `Déficit de ${formatCurrency(Math.abs(netSavings))} no período.`, metricBadge: `${savingsRatePercent}% (Déficit)` });
  }

  if (exceededCategories.length > 0) {
    diagnostics.push({ id: 'budget-exceeded', tone: 'danger', title: `${exceededCategories.length} categoria(s) acima do limite`, description: `Atenção: ${exceededCategories.map((c) => c.label).join(', ')}.`, metricBadge: `${exceededCategories.length} estouradas` });
  } else if (budgets.length > 0) {
    diagnostics.push({ id: 'budget-ok', tone: 'positive', title: 'Categorias sob controle', description: `Todas as ${budgets.length} categorias orçadas estão dentro do planejado.`, metricBadge: `${withinLimitCount}/${budgets.length} no teto` });
  }

  if (globalLimitOver) {
    diagnostics.push({ id: 'global-limit-exceeded', tone: 'warning', title: 'Limite global ultrapassado', description: `Gastos (${formatCurrency(monthlyExpenses)}) superaram o teto (${formatCurrency(monthlyGlobalLimit)}).` });
  }

  return { score, statusLabel, statusColor, statusBg, savingsRatePercent, withinLimitCount, totalBudgetsCount: budgets.length, exceededCategories, averageGoalPercent, diagnostics };
}

export interface WeeklyExpensesComparisonResult {
  currentWeekTotal: number;
  lastWeekTotal: number;
  variationPercent: number;
  isHigher: boolean;
  statusText: string;
}

export function calculateWeeklyComparison(transactions: Transaction[], now: Date = new Date()): WeeklyExpensesComparisonResult {
  const currentDay = now.getDay();
  const diffToMonday = currentDay === 0 ? 6 : currentDay - 1;
  const startCurrent = new Date(now);
  startCurrent.setDate(now.getDate() - diffToMonday);
  startCurrent.setHours(0, 0, 0, 0);

  const startLast = new Date(startCurrent);
  startLast.setDate(startCurrent.getDate() - 7);
  const endLast = new Date(startCurrent);
  endLast.setMilliseconds(-1);

  let currentWeekTotal = 0;
  let lastWeekTotal = 0;
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    const txDate = new Date(tx.date);
    if (txDate >= startCurrent && txDate <= now) currentWeekTotal += tx.amount;
    else if (txDate >= startLast && txDate <= endLast) lastWeekTotal += tx.amount;
  }

  let variationPercent = 0;
  if (lastWeekTotal > 0) variationPercent = ((currentWeekTotal - lastWeekTotal) / lastWeekTotal) * 100;
  else if (currentWeekTotal > 0) variationPercent = 100;

  const isHigher = currentWeekTotal > lastWeekTotal;
  const statusText = variationPercent === 0 ? 'Gastos estáveis em relação à semana anterior' : isHigher ? `${variationPercent.toFixed(0)}% a mais que na semana anterior` : `${Math.abs(variationPercent).toFixed(0)}% a menos que na semana anterior`;

  return { currentWeekTotal, lastWeekTotal, variationPercent, isHigher, statusText };
}

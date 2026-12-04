import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Transaction } from '../src/models';
import {
  calculateFinancialMetrics,
  calculatePatrimonyGrowth,
  formatVariationPercent,
} from '../src/utils/analytics';

const makeTx = (overrides: Partial<Transaction>): Transaction => ({
  id: 'tx-1',
  userId: 'user-1',
  title: 'Sample',
  amount: 100,
  type: 'expense',
  categoryId: 'alimentacao',
  date: '2026-09-10T12:00:00.000Z',
  isRecurring: false,
  isFrequent: false,
  isDemoData: false,
  createdAt: '2026-09-10T12:00:00.000Z',
  ...overrides,
});

describe('analytics', () => {
  it('formats positive, negative, and neutral variation percentages', () => {
    assert.equal(formatVariationPercent(12.5), '+12,5%');
    assert.equal(formatVariationPercent(-4.2), '-4,2%');
    assert.equal(formatVariationPercent(0), '0,0%');
  });

  it('computes patrimony growth accurately including zero baseline', () => {
    const growth = calculatePatrimonyGrowth(1000, 1250);
    assert.equal(growth.percent, 25);
    assert.equal(growth.isPositive, true);
    assert.equal(growth.formattedPercent, '+25,0%');

    const fromZero = calculatePatrimonyGrowth(0, 500);
    assert.equal(fromZero.percent, 100);
    assert.equal(fromZero.isPositive, true);
  });

  it('aggregates balances, monthly totals, and top expense categories', () => {
    const refDate = new Date('2026-09-20T12:00:00.000Z');
    const transactions: Transaction[] = [
      makeTx({ id: '1', type: 'income', categoryId: 'receita', amount: 5000 }),
      makeTx({ id: '2', type: 'expense', categoryId: 'casa', amount: 1500 }),
      makeTx({ id: '3', type: 'expense', categoryId: 'alimentacao', amount: 700 }),
      makeTx({ id: '4', type: 'expense', categoryId: 'transporte', amount: 300 }),
    ];

    const metrics = calculateFinancialMetrics(transactions, [], refDate);
    assert.equal(metrics.currentBalance, 2500);
    assert.equal(metrics.monthlyIncome, 5000);
    assert.equal(metrics.monthlyExpenses, 2500);
    assert.equal(metrics.monthlyBalance, 2500);
    assert.equal(metrics.top3Expenses.length, 3);
    assert.equal(metrics.top3Expenses[0].categoryId, 'casa');
    assert.equal(metrics.top3Expenses[0].amount, 1500);
  });
});

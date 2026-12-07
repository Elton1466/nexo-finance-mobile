import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Transaction } from '../src/models';
import { buildExportFilename, buildTransactionsXlsx } from '../src/utils/excelBuilder';

const sampleTransactions: Transaction[] = [
  {
    id: 'tx-1',
    userId: 'user-1',
    title: 'Salário & Bônus',
    description: 'Pagamento mensal <CLT>',
    amount: 5000,
    type: 'income',
    categoryId: 'receita',
    date: '2026-09-05T10:00:00.000Z',
    isRecurring: true,
    isFrequent: false,
    isDemoData: false,
    createdAt: '2026-09-05T10:00:00.000Z',
  },
  {
    id: 'tx-2',
    userId: 'user-1',
    title: 'Aluguel',
    description: 'Moradia',
    amount: 1500.5,
    type: 'expense',
    categoryId: 'casa',
    date: '2026-09-07T14:00:00.000Z',
    isRecurring: true,
    isFrequent: true,
    isDemoData: false,
    createdAt: '2026-09-07T14:00:00.000Z',
  },
];

describe('excelBuilder', () => {
  it('formats export filenames with ISO date', () => {
    const name = buildExportFilename(new Date(2026, 8, 5));
    assert.equal(name, 'nexo-lancamentos-2026-09-05.xlsx');
  });

  it('builds a valid OOXML .xlsx ZIP workbook with escaped text and totals', () => {
    const bytes = buildTransactionsXlsx(sampleTransactions);

    // ZIP local file header signature (PK\x03\x04)
    assert.equal(bytes[0], 0x50);
    assert.equal(bytes[1], 0x4b);
    assert.equal(bytes[2], 0x03);
    assert.equal(bytes[3], 0x04);

    // Stored entries can be inspected directly in UTF-8 text
    const decoded = new TextDecoder('utf-8').decode(bytes);
    assert.ok(decoded.includes('xl/worksheets/sheet1.xml'));
    assert.ok(decoded.includes('Salário &amp; Bônus'));
    assert.ok(decoded.includes('Pagamento mensal &lt;CLT&gt;'));
    assert.ok(decoded.includes('<v>5000</v>'));
    assert.ok(decoded.includes('<v>-1500.5</v>'));
    assert.ok(decoded.includes('<v>3499.5</v>')); // Net balance
  });
});

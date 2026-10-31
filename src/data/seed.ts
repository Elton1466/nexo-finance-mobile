import { getDatabase } from './db';
import type { CategoryId } from '../models';

export const DEMO_USER_ID = 'user-demo-teste';

export const DEMO_USER_CREDENTIALS = {
  name: 'Teste',
  email: 'teste@email.com',
  password: '123456',
} as const;

interface SeedExpenseTemplate {
  day: number;
  title: string;
  description: string;
  amount: number;
  categoryId: CategoryId;
  isRecurring?: boolean;
  isFrequent?: boolean;
}

interface SeedIncomeTemplate {
  day: number;
  title: string;
  description: string;
  amount: number;
  isRecurring?: boolean;
}

const TEMPLATE_EXPENSES: SeedExpenseTemplate[] = [
  { day: 5, title: 'Aluguel e Condomínio', description: 'Moradia mensal', amount: 1350.0, categoryId: 'casa', isRecurring: true },
  { day: 6, title: 'Supermercado Mensal', description: 'Compras de mantimentos', amount: 680.0, categoryId: 'alimentacao', isFrequent: true },
  { day: 8, title: 'Internet Fibra e Streaming', description: 'Conexão e entretenimento', amount: 160.0, categoryId: 'casa', isRecurring: true },
  { day: 10, title: 'Combustível Posto Ipiranga', description: 'Abastecimento veículo', amount: 240.0, categoryId: 'transporte', isFrequent: true },
  { day: 12, title: 'Farmácia e Vitaminas', description: 'Medicamentos e cuidados', amount: 115.0, categoryId: 'saude' },
  { day: 15, title: 'Jantar Restaurante', description: 'Refeição final de semana', amount: 145.0, categoryId: 'alimentacao' },
  { day: 18, title: 'Compras Shopping', description: 'Vestuário e utilidades', amount: 210.0, categoryId: 'compras' },
  { day: 20, title: 'Curso Online / Livros', description: 'Educação continuada', amount: 130.0, categoryId: 'educacao' },
  { day: 22, title: 'Passeio e Cinema', description: 'Ingressos e lazer', amount: 95.0, categoryId: 'lazer' },
  { day: 25, title: 'Manutenção e Lavagem', description: 'Serviço de limpeza', amount: 80.0, categoryId: 'transporte' },
  { day: 27, title: 'Lanches e Cafés', description: 'Despesas diversas', amount: 65.0, categoryId: 'outros' },
];

const TEMPLATE_INCOMES: SeedIncomeTemplate[] = [
  { day: 5, title: 'Salário Base CLT', description: 'Depósito em conta', amount: 4200.0, isRecurring: true },
  { day: 15, title: 'Rendimentos e Dividendos', description: 'Proventos FIIs/Renda Fixa', amount: 180.0 },
  { day: 20, title: 'Projeto Freelance', description: 'Consultoria técnica', amount: 650.0 },
];

/**
 * Cria ou restaura dados completos de demonstração para um usuário.
 */
export async function seedDemoData(targetUserId: string = DEMO_USER_ID): Promise<string> {
  const db = await getDatabase();
  const now = new Date();

  await db.withTransactionAsync(async () => {
    // 1. Limpa registros demo anteriores
    await db.runAsync('DELETE FROM transactions WHERE userId = ?;', [targetUserId]);
    await db.runAsync('DELETE FROM financial_goals WHERE userId = ?;', [targetUserId]);
    await db.runAsync('DELETE FROM category_budgets WHERE userId = ?;', [targetUserId]);

    // 2. Garante o usuário no banco
    const existing = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM users WHERE id = ?;',
      [targetUserId]
    );

    if (!existing) {
      await db.runAsync(
        `INSERT INTO users (
          id, name, email, passwordHash, monthlyGlobalLimit,
          twoFactorEnabled, hideBalance, hasCompletedOnboarding, createdAt
        ) VALUES (?, ?, ?, ?, ?, 0, 0, 1, ?);`,
        [
          targetUserId,
          DEMO_USER_CREDENTIALS.name,
          DEMO_USER_CREDENTIALS.email,
          DEMO_USER_CREDENTIALS.password,
          5000.0,
          now.toISOString(),
        ]
      );
    }

    // 3. Cadastra Metas Financeiras
    const goals = [
      { id: `goal-1-${targetUserId}`, title: 'Reserva de Emergência', target: 15000.0, current: 8500.0, icon: 'shield', color: '#10B981', deadline: '2027-12-31' },
      { id: `goal-2-${targetUserId}`, title: 'Viagem de Férias', target: 5000.0, current: 2200.0, icon: 'compass', color: '#009FE3', deadline: '2027-07-20' },
      { id: `goal-3-${targetUserId}`, title: 'Entrada Carro Novo', target: 20000.0, current: 6000.0, icon: 'truck', color: '#F59E0B', deadline: '2028-06-30' },
      { id: `goal-4-${targetUserId}`, title: 'Curso Especialização', target: 3500.0, current: 3500.0, icon: 'book', color: '#8B5CF6', deadline: '2026-11-30' },
    ];

    for (const g of goals) {
      await db.runAsync(
        `INSERT INTO financial_goals (id, userId, title, targetAmount, currentAmount, icon, color, deadline, isDemoData, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?);`,
        [g.id, targetUserId, g.title, g.target, g.current, g.icon, g.color, g.deadline, now.toISOString()]
      );
    }

    // 4. Cadastra Limites Orçamentários por Categoria para os últimos 4 meses
    const budgetLimits: Array<{ categoryId: CategoryId; limit: number }> = [
      { categoryId: 'alimentacao', limit: 900.0 },
      { categoryId: 'casa', limit: 1600.0 },
      { categoryId: 'transporte', limit: 450.0 },
      { categoryId: 'lazer', limit: 300.0 },
      { categoryId: 'compras', limit: 350.0 },
      { categoryId: 'saude', limit: 300.0 },
      { categoryId: 'educacao', limit: 250.0 },
      { categoryId: 'outros', limit: 150.0 },
    ];

    for (let offset = 0; offset < 4; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const monthYear = d.toISOString().slice(0, 7);

      for (const b of budgetLimits) {
        await db.runAsync(
          `INSERT OR REPLACE INTO category_budgets (id, userId, categoryId, monthYear, limitAmount, isDemoData)
           VALUES (?, ?, ?, ?, ?, 1);`,
          [`bg-${targetUserId}-${b.categoryId}-${monthYear}`, targetUserId, b.categoryId, monthYear, b.limit]
        );
      }
    }

    // 5. Gera Lançamentos Históricos Dinâmicos (Últimos 4 meses)
    let txCounter = 1;
    for (let offset = 3; offset >= 0; offset--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const year = monthDate.getFullYear();
      const monthNum = String(monthDate.getMonth() + 1).padStart(2, '0');

      // Incomes
      for (const inc of TEMPLATE_INCOMES) {
        const dayStr = String(inc.day).padStart(2, '0');
        const dateIso = `${year}-${monthNum}-${dayStr}T10:00:00.000Z`;
        await db.runAsync(
          `INSERT INTO transactions (id, userId, title, description, amount, type, categoryId, date, isRecurring, isFrequent, isDemoData, createdAt)
           VALUES (?, ?, ?, ?, ?, 'income', 'receita', ?, ?, 0, 1, ?);`,
          [`tx-${targetUserId}-${txCounter++}`, targetUserId, inc.title, inc.description, inc.amount, dateIso, inc.isRecurring ? 1 : 0, dateIso]
        );
      }

      // Expenses
      for (const exp of TEMPLATE_EXPENSES) {
        // Leve variação no valor para parecer histórico real
        const variance = 1 + ((txCounter % 5) - 2) * 0.04;
        const finalAmount = Math.round(exp.amount * variance * 100) / 100;
        const dayStr = String(exp.day).padStart(2, '0');
        const dateIso = `${year}-${monthNum}-${dayStr}T14:30:00.000Z`;

        await db.runAsync(
          `INSERT INTO transactions (id, userId, title, description, amount, type, categoryId, date, isRecurring, isFrequent, isDemoData, createdAt)
           VALUES (?, ?, ?, ?, ?, 'expense', ?, ?, ?, ?, 1, ?);`,
          [
            `tx-${targetUserId}-${txCounter++}`,
            targetUserId,
            exp.title,
            exp.description,
            finalAmount,
            exp.categoryId,
            dateIso,
            exp.isRecurring ? 1 : 0,
            exp.isFrequent ? 1 : 0,
            dateIso,
          ]
        );
      }
    }
  });

  return targetUserId;
}

export const TESTE_22_USER_ID = DEMO_USER_ID;
export const TESTE_22_CREDENTIALS = DEMO_USER_CREDENTIALS;
export const seedTeste22User = seedDemoData;
export const restoreDemoDataForUser = seedDemoData;

export async function runDatabaseSeed(): Promise<void> {
  try {
    const db = await getDatabase();
    const existing = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM users WHERE id = ? OR LOWER(email) = LOWER(?) LIMIT 1;',
      [DEMO_USER_ID, DEMO_USER_CREDENTIALS.email]
    );

    if (!existing) {
      await seedDemoData(DEMO_USER_ID);
    } else {
      const txCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM transactions WHERE userId = ?;',
        [existing.id]
      );
      if (!txCount || txCount.count === 0) {
        await seedDemoData(existing.id);
      }
    }
  } catch (error) {
    console.error('[Seed] Erro ao executar carga inicial:', error);
  }
}

export const runSeedIfNeeded = runDatabaseSeed;

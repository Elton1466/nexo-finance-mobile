import { getDatabase } from './database';
import type { CategoryId } from '../models';

export const DEMO_USER_ID = 'user-demo-teste';
export const DEMO_USER_CREDENTIALS = {
  name: process.env.EXPO_PUBLIC_DEMO_NAME ?? 'Demo User',
  email: process.env.EXPO_PUBLIC_DEMO_EMAIL ?? 'demo@nexo.local',
  password: process.env.EXPO_PUBLIC_DEMO_PASSWORD ?? 'demo123',
} as const;

const TEMPLATE_EXPENSES: Array<{ day: number; title: string; desc: string; amount: number; cat: CategoryId; rec?: boolean; freq?: boolean }> = [
  { day: 5, title: 'Aluguel e Condomínio', desc: 'Moradia mensal', amount: 1350.0, cat: 'casa', rec: true },
  { day: 6, title: 'Supermercado Mensal', desc: 'Compras de mantimentos', amount: 680.0, cat: 'alimentacao', freq: true },
  { day: 8, title: 'Internet Fibra e Streaming', desc: 'Conexão e entretenimento', amount: 160.0, cat: 'casa', rec: true },
  { day: 10, title: 'Combustível Posto', desc: 'Abastecimento veículo', amount: 240.0, cat: 'transporte', freq: true },
  { day: 12, title: 'Farmácia e Vitaminas', desc: 'Medicamentos', amount: 115.0, cat: 'saude' },
  { day: 15, title: 'Jantar Restaurante', desc: 'Refeição fim de semana', amount: 145.0, cat: 'alimentacao' },
  { day: 18, title: 'Compras Shopping', desc: 'Vestuário e utilidades', amount: 210.0, cat: 'compras' },
  { day: 20, title: 'Curso Online', desc: 'Educação continuada', amount: 130.0, cat: 'educacao' },
  { day: 22, title: 'Passeio e Cinema', desc: 'Ingressos e lazer', amount: 95.0, cat: 'lazer' },
  { day: 25, title: 'Lavagem Automóvel', desc: 'Limpeza veículo', amount: 80.0, cat: 'transporte' },
  { day: 27, title: 'Lanches e Cafés', desc: 'Despesas diversas', amount: 65.0, cat: 'outros' },
];

const TEMPLATE_INCOMES: Array<{ day: number; title: string; desc: string; amount: number; rec?: boolean }> = [
  { day: 5, title: 'Salário Base CLT', desc: 'Depósito em conta', amount: 4200.0, rec: true },
  { day: 15, title: 'Rendimentos e Dividendos', desc: 'Proventos FIIs/Renda Fixa', amount: 180.0 },
  { day: 20, title: 'Projeto Freelance', desc: 'Consultoria técnica', amount: 650.0 },
];

export async function seedDemoData(targetUserId: string = DEMO_USER_ID): Promise<string> {
  const db = await getDatabase();
  const now = new Date();

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM transactions WHERE userId = ?;', [targetUserId]);
    await db.runAsync('DELETE FROM financial_goals WHERE userId = ?;', [targetUserId]);
    await db.runAsync('DELETE FROM category_budgets WHERE userId = ?;', [targetUserId]);

    const existing = await db.getFirstAsync<{ id: string }>('SELECT id FROM users WHERE id = ?;', [targetUserId]);
    if (!existing) {
      await db.runAsync(
        `INSERT INTO users (id, name, email, passwordHash, monthlyGlobalLimit, twoFactorEnabled, hideBalance, hasCompletedOnboarding, createdAt)
         VALUES (?, ?, ?, ?, ?, 0, 0, 1, ?);`,
        [targetUserId, DEMO_USER_CREDENTIALS.name, DEMO_USER_CREDENTIALS.email, DEMO_USER_CREDENTIALS.password, 5000.0, now.toISOString()],
      );
    } else if (targetUserId === DEMO_USER_ID) {
      await db.runAsync(
        `UPDATE users SET name = ?, email = ?, passwordHash = ? WHERE id = ?;`,
        [DEMO_USER_CREDENTIALS.name, DEMO_USER_CREDENTIALS.email, DEMO_USER_CREDENTIALS.password, targetUserId],
      );
    }

    const goals = [
      { id: `goal-1-${targetUserId}`, title: 'Reserva de Emergência', target: 15000.0, current: 8500.0, icon: 'shield', color: '#10B981', deadline: '2027-12-31' },
      { id: `goal-2-${targetUserId}`, title: 'Viagem de Férias', target: 5000.0, current: 2200.0, icon: 'compass', color: '#009FE3', deadline: '2027-07-20' },
      { id: `goal-3-${targetUserId}`, title: 'Entrada Carro', target: 20000.0, current: 6000.0, icon: 'truck', color: '#F59E0B', deadline: '2028-06-30' },
      { id: `goal-4-${targetUserId}`, title: 'Especialização', target: 3500.0, current: 3500.0, icon: 'book', color: '#8B5CF6', deadline: '2026-11-30' },
    ];
    for (const g of goals) {
      await db.runAsync(
        `INSERT INTO financial_goals (id, userId, title, targetAmount, currentAmount, icon, color, deadline, isDemoData, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?);`,
        [g.id, targetUserId, g.title, g.target, g.current, g.icon, g.color, g.deadline, now.toISOString()],
      );
    }

    const budgetLimits: Array<{ cat: CategoryId; limit: number }> = [
      { cat: 'alimentacao', limit: 900.0 }, { cat: 'casa', limit: 1600.0 }, { cat: 'transporte', limit: 450.0 },
      { cat: 'lazer', limit: 300.0 }, { cat: 'compras', limit: 350.0 }, { cat: 'saude', limit: 300.0 },
      { cat: 'educacao', limit: 250.0 }, { cat: 'outros', limit: 150.0 },
    ];
    for (let offset = 0; offset < 4; offset++) {
      const monthYear = new Date(now.getFullYear(), now.getMonth() - offset, 1).toISOString().slice(0, 7);
      for (const b of budgetLimits) {
        await db.runAsync(
          `INSERT OR REPLACE INTO category_budgets (id, userId, categoryId, monthYear, limitAmount, isDemoData) VALUES (?, ?, ?, ?, ?, 1);`,
          [`bg-${targetUserId}-${b.cat}-${monthYear}`, targetUserId, b.cat, monthYear, b.limit],
        );
      }
    }

    let txCounter = 1;
    for (let offset = 3; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      for (const inc of TEMPLATE_INCOMES) {
        const iso = `${ym}-${String(inc.day).padStart(2, '0')}T10:00:00.000Z`;
        await db.runAsync(
          `INSERT INTO transactions (id, userId, title, description, amount, type, categoryId, date, isRecurring, isFrequent, isDemoData, createdAt)
           VALUES (?, ?, ?, ?, ?, 'income', 'receita', ?, ?, 0, 1, ?);`,
          [`tx-${targetUserId}-${txCounter++}`, targetUserId, inc.title, inc.desc, inc.amount, iso, inc.rec ? 1 : 0, iso],
        );
      }
      for (const exp of TEMPLATE_EXPENSES) {
        const iso = `${ym}-${String(exp.day).padStart(2, '0')}T14:30:00.000Z`;
        await db.runAsync(
          `INSERT INTO transactions (id, userId, title, description, amount, type, categoryId, date, isRecurring, isFrequent, isDemoData, createdAt)
           VALUES (?, ?, ?, ?, ?, 'expense', ?, ?, ?, ?, 1, ?);`,
          [`tx-${targetUserId}-${txCounter++}`, targetUserId, exp.title, exp.desc, exp.amount, exp.cat, iso, exp.rec ? 1 : 0, exp.freq ? 1 : 0, iso],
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
    const existing = await db.getFirstAsync<{ id: string; email: string; passwordHash: string }>(
      'SELECT id, email, passwordHash FROM users WHERE id = ? OR LOWER(email) = LOWER(?) LIMIT 1;',
      [DEMO_USER_ID, DEMO_USER_CREDENTIALS.email],
    );
    if (!existing) {
      await seedDemoData(DEMO_USER_ID);
    } else {
      if (
        existing.id === DEMO_USER_ID &&
        (existing.email.toLowerCase() !== DEMO_USER_CREDENTIALS.email.toLowerCase() ||
          existing.passwordHash !== DEMO_USER_CREDENTIALS.password)
      ) {
        await db.runAsync(
          'UPDATE users SET name = ?, email = ?, passwordHash = ? WHERE id = ?;',
          [DEMO_USER_CREDENTIALS.name, DEMO_USER_CREDENTIALS.email, DEMO_USER_CREDENTIALS.password, DEMO_USER_ID],
        );
      }
      const txCount = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) as count FROM transactions WHERE userId = ?;',
        [existing.id],
      );
      if (!txCount || txCount.count === 0) await seedDemoData(existing.id);
    }
  } catch (err) {
    console.error('[Seed] Falha ao inicializar dados demo:', err);
  }
}

export const runSeedIfNeeded = runDatabaseSeed;

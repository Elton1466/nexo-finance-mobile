import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import type { CategoryBudget, CategoryId, FinancialGoal, Transaction, TransactionType, UserProfile } from '../models';

export const DATABASE_NAME = 'gestao_financeira.db';
let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function createTables(db: SQLite.SQLiteDatabase): Promise<void> {
  if (Platform.OS !== 'web') {
    await db.execAsync('PRAGMA journal_mode = WAL;');
  }
  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      birthDate TEXT,
      phone TEXT,
      avatarUri TEXT,
      monthlyGlobalLimit REAL NOT NULL DEFAULT 5000.0,
      twoFactorEnabled INTEGER NOT NULL DEFAULT 0,
      hideBalance INTEGER NOT NULL DEFAULT 0,
      hasCompletedOnboarding INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      amount REAL NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('expense', 'income')),
      categoryId TEXT NOT NULL,
      date TEXT NOT NULL,
      isRecurring INTEGER NOT NULL DEFAULT 0,
      isFrequent INTEGER NOT NULL DEFAULT 0,
      installments INTEGER,
      isDemoData INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS financial_goals (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      targetAmount REAL NOT NULL,
      currentAmount REAL NOT NULL DEFAULT 0.0,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      deadline TEXT,
      isDemoData INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS category_budgets (
      id TEXT PRIMARY KEY NOT NULL,
      userId TEXT NOT NULL,
      categoryId TEXT NOT NULL,
      monthYear TEXT NOT NULL,
      limitAmount REAL NOT NULL,
      isDemoData INTEGER NOT NULL DEFAULT 0,
      UNIQUE(userId, categoryId, monthYear),
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(userId, date DESC);
    CREATE INDEX IF NOT EXISTS idx_transactions_user_category ON transactions(userId, categoryId);
    CREATE INDEX IF NOT EXISTS idx_goals_user ON financial_goals(userId);
    CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON category_budgets(userId, monthYear);
  `);

  try { await db.execAsync('ALTER TABLE users ADD COLUMN birthDate TEXT;'); } catch {}
  try { await db.execAsync('ALTER TABLE users ADD COLUMN phone TEXT;'); } catch {}
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await createTables(db);
      dbInstance = db;
      return db;
    } catch (error) {
      initPromise = null;
      console.error('[Database] Falha ao abrir SQLite:', error);
      throw error;
    }
  })();

  return initPromise;
}

export async function initializeDatabase(db?: SQLite.SQLiteDatabase): Promise<SQLite.SQLiteDatabase> {
  if (db) {
    await createTables(db);
    dbInstance = db;
    return db;
  }
  return getDatabase();
}

export const initDatabase = initializeDatabase;

function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ── USER REPOSITORY ── */
export interface CreateUserInput {
  id?: string;
  name: string;
  email: string;
  passwordHash: string;
  birthDate?: string;
  phone?: string;
  avatarUri?: string;
  monthlyGlobalLimit?: number;
  twoFactorEnabled?: boolean;
  hideBalance?: boolean;
  hasCompletedOnboarding?: boolean;
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  birthDate?: string | null;
  phone?: string | null;
  avatarUri?: string | null;
  hasCompletedOnboarding?: boolean;
}

export interface UpdateSecuritySettingsInput {
  twoFactorEnabled?: boolean;
  passwordHash?: string;
  monthlyGlobalLimit?: number;
  hideBalance?: boolean;
}

export const userRepository = {
  async findByEmail(email: string): Promise<UserProfile | null> {
    const db = await getDatabase();
    const trimmed = email.trim().toLowerCase();
    const row = await db.getFirstAsync<any>(
      `SELECT * FROM users WHERE LOWER(email) = ? OR (LOWER(email) = 'teste@email.com' AND ? IN ('teste', 'teste@email.com', 'teste@nexo.com')) LIMIT 1;`,
      [trimmed, trimmed],
    );
    return row ? { ...row, twoFactorEnabled: Boolean(row.twoFactorEnabled), hideBalance: Boolean(row.hideBalance), hasCompletedOnboarding: Boolean(row.hasCompletedOnboarding) } : null;
  },

  async findById(id: string): Promise<UserProfile | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<any>('SELECT * FROM users WHERE id = ? LIMIT 1;', [id]);
    return row ? { ...row, twoFactorEnabled: Boolean(row.twoFactorEnabled), hideBalance: Boolean(row.hideBalance), hasCompletedOnboarding: Boolean(row.hasCompletedOnboarding) } : null;
  },

  async getFirstUser(): Promise<UserProfile | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<any>('SELECT * FROM users ORDER BY createdAt ASC LIMIT 1;');
    return row ? { ...row, twoFactorEnabled: Boolean(row.twoFactorEnabled), hideBalance: Boolean(row.hideBalance), hasCompletedOnboarding: Boolean(row.hasCompletedOnboarding) } : null;
  },

  async createUser(input: CreateUserInput): Promise<UserProfile> {
    const db = await getDatabase();
    const id = input.id ?? genId('usr');
    const createdAt = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO users (id, name, email, passwordHash, birthDate, phone, avatarUri, monthlyGlobalLimit, twoFactorEnabled, hideBalance, hasCompletedOnboarding, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [id, input.name.trim(), input.email.trim().toLowerCase(), input.passwordHash, input.birthDate ?? null, input.phone ?? null, input.avatarUri ?? null, input.monthlyGlobalLimit ?? 3000.0, input.twoFactorEnabled ? 1 : 0, input.hideBalance ? 1 : 0, input.hasCompletedOnboarding ? 1 : 0, createdAt],
    );
    return (await this.findById(id))!;
  },

  async updateProfile(id: string, input: UpdateProfileInput): Promise<UserProfile | null> {
    const db = await getDatabase();
    const sets: string[] = [];
    const values: any[] = [];
    if (input.name !== undefined) { sets.push('name = ?'); values.push(input.name.trim()); }
    if (input.email !== undefined) { sets.push('email = ?'); values.push(input.email.trim().toLowerCase()); }
    if (input.birthDate !== undefined) { sets.push('birthDate = ?'); values.push(input.birthDate); }
    if (input.phone !== undefined) { sets.push('phone = ?'); values.push(input.phone); }
    if (input.avatarUri !== undefined) { sets.push('avatarUri = ?'); values.push(input.avatarUri); }
    if (input.hasCompletedOnboarding !== undefined) { sets.push('hasCompletedOnboarding = ?'); values.push(input.hasCompletedOnboarding ? 1 : 0); }
    if (sets.length > 0) {
      values.push(id);
      await db.runAsync(`UPDATE users SET ${sets.join(', ')} WHERE id = ?;`, values);
    }
    return this.findById(id);
  },

  async updateSecuritySettings(id: string, input: UpdateSecuritySettingsInput): Promise<UserProfile | null> {
    const db = await getDatabase();
    const sets: string[] = [];
    const values: any[] = [];
    if (input.twoFactorEnabled !== undefined) { sets.push('twoFactorEnabled = ?'); values.push(input.twoFactorEnabled ? 1 : 0); }
    if (input.passwordHash !== undefined) { sets.push('passwordHash = ?'); values.push(input.passwordHash); }
    if (input.monthlyGlobalLimit !== undefined) { sets.push('monthlyGlobalLimit = ?'); values.push(input.monthlyGlobalLimit); }
    if (input.hideBalance !== undefined) { sets.push('hideBalance = ?'); values.push(input.hideBalance ? 1 : 0); }
    if (sets.length > 0) {
      values.push(id);
      await db.runAsync(`UPDATE users SET ${sets.join(', ')} WHERE id = ?;`, values);
    }
    return this.findById(id);
  },

  async deleteUserAccountCascade(userId: string): Promise<boolean> {
    const db = await getDatabase();
    const res = await db.runAsync('DELETE FROM users WHERE id = ?;', [userId]);
    return res.changes > 0;
  },
};

/* ── TRANSACTION REPOSITORY ── */
export interface CreateTransactionInput {
  userId?: string;
  title: string;
  description?: string;
  amount: number;
  type: TransactionType;
  categoryId: CategoryId;
  date: string;
  isRecurring?: boolean;
  isFrequent?: boolean;
  installments?: number;
  isDemoData?: boolean;
}

export interface UpdateTransactionInput {
  title?: string;
  description?: string;
  amount?: number;
  type?: TransactionType;
  categoryId?: CategoryId;
  date?: string;
  isRecurring?: boolean;
  isFrequent?: boolean;
  installments?: number;
}

export const transactionRepository = {
  async create(input: CreateTransactionInput): Promise<Transaction> {
    const db = await getDatabase();
    const id = genId('tx');
    const userId = input.userId ?? 'user-demo-teste';
    const createdAt = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO transactions (id, userId, title, description, amount, type, categoryId, date, isRecurring, isFrequent, installments, isDemoData, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [id, userId, input.title.trim(), input.description ?? input.title.trim(), input.amount, input.type, input.categoryId, input.date, input.isRecurring ? 1 : 0, input.isFrequent ? 1 : 0, input.installments ?? null, input.isDemoData ? 1 : 0, createdAt],
    );
    return (await this.findById(id))!;
  },
  createTransaction(input: CreateTransactionInput) { return this.create(input); },

  async findAll(userId: string): Promise<Transaction[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<any>('SELECT * FROM transactions WHERE userId = ? ORDER BY date DESC, createdAt DESC;', [userId]);
    return rows.map((r) => ({ ...r, isRecurring: Boolean(r.isRecurring), isFrequent: Boolean(r.isFrequent), isDemoData: Boolean(r.isDemoData) }));
  },
  getAllByUser(userId: string) { return this.findAll(userId); },

  async findById(id: string): Promise<Transaction | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<any>('SELECT * FROM transactions WHERE id = ? LIMIT 1;', [id]);
    return row ? { ...row, isRecurring: Boolean(row.isRecurring), isFrequent: Boolean(row.isFrequent), isDemoData: Boolean(row.isDemoData) } : null;
  },

  async update(id: string, input: UpdateTransactionInput): Promise<Transaction | null> {
    const db = await getDatabase();
    const sets: string[] = [];
    const values: any[] = [];
    if (input.title !== undefined) { sets.push('title = ?'); values.push(input.title.trim()); }
    if (input.description !== undefined) { sets.push('description = ?'); values.push(input.description); }
    if (input.amount !== undefined) { sets.push('amount = ?'); values.push(input.amount); }
    if (input.type !== undefined) { sets.push('type = ?'); values.push(input.type); }
    if (input.categoryId !== undefined) { sets.push('categoryId = ?'); values.push(input.categoryId); }
    if (input.date !== undefined) { sets.push('date = ?'); values.push(input.date); }
    if (input.isRecurring !== undefined) { sets.push('isRecurring = ?'); values.push(input.isRecurring ? 1 : 0); }
    if (input.isFrequent !== undefined) { sets.push('isFrequent = ?'); values.push(input.isFrequent ? 1 : 0); }
    if (input.installments !== undefined) { sets.push('installments = ?'); values.push(input.installments); }
    if (sets.length > 0) {
      values.push(id);
      await db.runAsync(`UPDATE transactions SET ${sets.join(', ')} WHERE id = ?;`, values);
    }
    return this.findById(id);
  },
  updateTransaction(id: string, input: UpdateTransactionInput) { return this.update(id, input); },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabase();
    const res = await db.runAsync('DELETE FROM transactions WHERE id = ?;', [id]);
    return res.changes > 0;
  },
  deleteTransaction(id: string) { return this.delete(id); },

  async deleteAllDemoData(userId: string): Promise<number> {
    const db = await getDatabase();
    const res = await db.runAsync('DELETE FROM transactions WHERE userId = ? AND isDemoData = 1;', [userId]);
    return res.changes;
  },

  async findByPeriod(userId: string, startDate: string, endDate: string): Promise<Transaction[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<any>('SELECT * FROM transactions WHERE userId = ? AND date >= ? AND date <= ? ORDER BY date DESC;', [userId, startDate, endDate]);
    return rows.map((r) => ({ ...r, isRecurring: Boolean(r.isRecurring), isFrequent: Boolean(r.isFrequent), isDemoData: Boolean(r.isDemoData) }));
  },

  async getFrequentTransactions(userId: string, limit = 5): Promise<Transaction[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<any>('SELECT * FROM transactions WHERE userId = ? AND isFrequent = 1 ORDER BY date DESC LIMIT ?;', [userId, limit]);
    return rows.map((r) => ({ ...r, isRecurring: Boolean(r.isRecurring), isFrequent: Boolean(r.isFrequent), isDemoData: Boolean(r.isDemoData) }));
  },
};

/* ── BUDGET REPOSITORY ── */
export interface UpsertBudgetInput {
  userId?: string;
  categoryId: CategoryId;
  limitAmount: number;
  monthYear?: string;
  isDemoData?: boolean;
}

export const budgetRepository = {
  async upsert(userId: string, categoryId: CategoryId, limitAmount: number, monthYear?: string): Promise<CategoryBudget> {
    const db = await getDatabase();
    const mYear = monthYear ?? new Date().toISOString().slice(0, 7);
    const existing = await db.getFirstAsync<any>('SELECT * FROM category_budgets WHERE userId = ? AND categoryId = ? AND monthYear = ? LIMIT 1;', [userId, categoryId, mYear]);
    if (existing) {
      await db.runAsync('UPDATE category_budgets SET limitAmount = ? WHERE id = ?;', [limitAmount, existing.id]);
      return { id: existing.id, userId, categoryId, monthYear: mYear, limitAmount, isDemoData: Boolean(existing.isDemoData) };
    }
    const id = genId('bgt');
    await db.runAsync('INSERT INTO category_budgets (id, userId, categoryId, monthYear, limitAmount, isDemoData) VALUES (?, ?, ?, ?, ?, 0);', [id, userId, categoryId, mYear, limitAmount]);
    return { id, userId, categoryId, monthYear: mYear, limitAmount, isDemoData: false };
  },
  upsertCategoryBudget(input: { userId?: string; categoryId: CategoryId; limitAmount: number; monthYear?: string; isDemoData?: boolean }) {
    return this.upsert(input.userId ?? 'user-demo-teste', input.categoryId, input.limitAmount, input.monthYear);
  },

  async updateCategoryBudget(id: string, limitAmount: number): Promise<CategoryBudget | null> {
    const db = await getDatabase();
    await db.runAsync('UPDATE category_budgets SET limitAmount = ? WHERE id = ?;', [limitAmount, id]);
    const row = await db.getFirstAsync<any>('SELECT * FROM category_budgets WHERE id = ? LIMIT 1;', [id]);
    return row ? { ...row, isDemoData: Boolean(row.isDemoData) } : null;
  },

  async findByMonth(userId: string, monthYear?: string): Promise<CategoryBudget[]> {
    const db = await getDatabase();
    const mYear = monthYear ?? new Date().toISOString().slice(0, 7);
    const rows = await db.getAllAsync<any>('SELECT * FROM category_budgets WHERE userId = ? AND monthYear = ?;', [userId, mYear]);
    return rows.map((r) => ({ ...r, isDemoData: Boolean(r.isDemoData) }));
  },
  getAllByUserAndMonth(userId: string, monthYear: string) { return this.findByMonth(userId, monthYear); },

  async getAllByUser(userId: string): Promise<CategoryBudget[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<any>('SELECT * FROM category_budgets WHERE userId = ?;', [userId]);
    return rows.map((r) => ({ ...r, isDemoData: Boolean(r.isDemoData) }));
  },

  async findByCategoryAndMonth(userId: string, categoryId: CategoryId, monthYear?: string): Promise<CategoryBudget | null> {
    const db = await getDatabase();
    const mYear = monthYear ?? new Date().toISOString().slice(0, 7);
    const row = await db.getFirstAsync<any>('SELECT * FROM category_budgets WHERE userId = ? AND categoryId = ? AND monthYear = ? LIMIT 1;', [userId, categoryId, mYear]);
    return row ? { ...row, isDemoData: Boolean(row.isDemoData) } : null;
  },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabase();
    const res = await db.runAsync('DELETE FROM category_budgets WHERE id = ?;', [id]);
    return res.changes > 0;
  },
  deleteCategoryBudget(id: string) { return this.delete(id); },
};

/* ── GOAL REPOSITORY ── */
export interface CreateGoalInput {
  userId?: string;
  title: string;
  targetAmount: number;
  currentAmount?: number;
  icon: string;
  color: string;
  deadline?: string | null;
  isDemoData?: boolean;
}

export interface UpdateGoalInput {
  title?: string;
  targetAmount?: number;
  currentAmount?: number;
  icon?: string;
  color?: string;
  deadline?: string | null;
}

export const goalRepository = {
  async create(input: CreateGoalInput): Promise<FinancialGoal> {
    const db = await getDatabase();
    const id = genId('goal');
    const userId = input.userId ?? 'user-demo-teste';
    const createdAt = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO financial_goals (id, userId, title, targetAmount, currentAmount, icon, color, deadline, isDemoData, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [id, userId, input.title.trim(), input.targetAmount, input.currentAmount ?? 0, input.icon, input.color, input.deadline ?? null, input.isDemoData ? 1 : 0, createdAt],
    );
    return (await this.findById(id))!;
  },
  createGoal(input: CreateGoalInput) { return this.create(input); },

  async findAll(userId: string): Promise<FinancialGoal[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<any>('SELECT * FROM financial_goals WHERE userId = ? ORDER BY createdAt DESC;', [userId]);
    return rows.map((r) => ({ ...r, isDemoData: Boolean(r.isDemoData) }));
  },
  getAllByUser(userId: string) { return this.findAll(userId); },

  async findById(id: string): Promise<FinancialGoal | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<any>('SELECT * FROM financial_goals WHERE id = ? LIMIT 1;', [id]);
    return row ? { ...row, isDemoData: Boolean(row.isDemoData) } : null;
  },

  async update(id: string, input: UpdateGoalInput): Promise<FinancialGoal | null> {
    const db = await getDatabase();
    const sets: string[] = [];
    const values: any[] = [];
    if (input.title !== undefined) { sets.push('title = ?'); values.push(input.title.trim()); }
    if (input.targetAmount !== undefined) { sets.push('targetAmount = ?'); values.push(input.targetAmount); }
    if (input.currentAmount !== undefined) { sets.push('currentAmount = ?'); values.push(input.currentAmount); }
    if (input.icon !== undefined) { sets.push('icon = ?'); values.push(input.icon); }
    if (input.color !== undefined) { sets.push('color = ?'); values.push(input.color); }
    if (input.deadline !== undefined) { sets.push('deadline = ?'); values.push(input.deadline); }
    if (sets.length > 0) {
      values.push(id);
      await db.runAsync(`UPDATE financial_goals SET ${sets.join(', ')} WHERE id = ?;`, values);
    }
    return this.findById(id);
  },
  updateGoal(id: string, input: UpdateGoalInput) { return this.update(id, input); },

  async delete(id: string): Promise<boolean> {
    const db = await getDatabase();
    const res = await db.runAsync('DELETE FROM financial_goals WHERE id = ?;', [id]);
    return res.changes > 0;
  },
  deleteGoal(id: string) { return this.delete(id); },

  async addContribution(id: string, amount: number): Promise<FinancialGoal | null> {
    const db = await getDatabase();
    await db.runAsync('UPDATE financial_goals SET currentAmount = currentAmount + ? WHERE id = ?;', [amount, id]);
    return this.findById(id);
  },
  addContributionToGoal(id: string, amount: number) { return this.addContribution(id, amount); },

  /**
   * Realiza um aporte financeiro em uma meta de forma atômica no SQLite,
   * gerando simultaneamente a transação de despesa correspondente.
   */
  async addContributionWithTransaction(
    goalId: string,
    amount: number,
    userId: string,
    goalTitle: string,
    categoryId: CategoryId = 'outros',
  ): Promise<{ updatedGoal: FinancialGoal; transaction: Transaction }> {
    const db = await getDatabase();
    const txId = genId('tx');
    const nowIso = new Date().toISOString();
    const title = `Aporte na meta: ${goalTitle.trim()}`;
    const description = `Aporte financeiro para meta "${goalTitle.trim()}"`;

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'UPDATE financial_goals SET currentAmount = currentAmount + ? WHERE id = ?;',
        [amount, goalId],
      );
      await db.runAsync(
        `INSERT INTO transactions (id, userId, title, description, amount, type, categoryId, date, isRecurring, isFrequent, installments, isDemoData, createdAt)
         VALUES (?, ?, ?, ?, ?, 'expense', ?, ?, 0, 0, NULL, 0, ?);`,
        [txId, userId, title, description, amount, categoryId, nowIso, nowIso],
      );
    });

    const [updatedGoal, transaction] = await Promise.all([
      this.findById(goalId),
      transactionRepository.findById(txId),
    ]);

    if (!updatedGoal || !transaction) {
      throw new Error('Falha ao registrar aporte e transação');
    }

    return { updatedGoal, transaction };
  },
};



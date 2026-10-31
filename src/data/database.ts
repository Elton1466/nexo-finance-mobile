import { getDatabase } from './db';
import {
  CategoryBudget,
  CategoryId,
  FinancialGoal,
  Transaction,
  TransactionType,
  UserProfile,
} from '../models';

/* ── Utilitário interno para geração de IDs ── */
function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ══════════════════════════════════════════════════════════════════════════════
   1. DOMÍNIO DE USUÁRIO (USER)
   ══════════════════════════════════════════════════════════════════════════════ */

interface UserRow {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  birthDate: string | null;
  phone: string | null;
  avatarUri: string | null;
  monthlyGlobalLimit: number;
  twoFactorEnabled: number;
  hideBalance: number;
  hasCompletedOnboarding: number;
  createdAt: string;
}

function mapRowToUserProfile(row: UserRow): UserProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordHash,
    birthDate: row.birthDate ?? undefined,
    phone: row.phone ?? undefined,
    avatarUri: row.avatarUri ?? undefined,
    monthlyGlobalLimit: Number(row.monthlyGlobalLimit),
    twoFactorEnabled: Boolean(row.twoFactorEnabled),
    hideBalance: Boolean(row.hideBalance),
    hasCompletedOnboarding: Boolean(row.hasCompletedOnboarding),
    createdAt: row.createdAt,
  };
}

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
    try {
      const db = await getDatabase();
      const trimmed = email.trim();
      let row = await db.getFirstAsync<UserRow>(
        'SELECT * FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1;',
        [trimmed],
      );
      if (!row) {
        const cleaned = trimmed.toLowerCase();
        if (
          cleaned === 'teste' ||
          cleaned === 'teste@email.com' ||
          cleaned === 'teste@nexo.com'
        ) {
          row = await db.getFirstAsync<UserRow>(
            `SELECT * FROM users WHERE LOWER(email) = 'teste@email.com' OR LOWER(name) = 'teste' LIMIT 1;`,
          );
        }
      }
      return row ? mapRowToUserProfile(row) : null;
    } catch (error) {
      console.error('[userRepository.findByEmail] Erro:', error);
      throw error;
    }
  },

  async findById(id: string): Promise<UserProfile | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<UserRow>(
        'SELECT * FROM users WHERE id = ? LIMIT 1;',
        [id],
      );
      return row ? mapRowToUserProfile(row) : null;
    } catch (error) {
      console.error('[userRepository.findById] Erro:', error);
      throw error;
    }
  },

  async getFirstUser(): Promise<UserProfile | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<UserRow>(
        'SELECT * FROM users ORDER BY createdAt ASC LIMIT 1;',
      );
      return row ? mapRowToUserProfile(row) : null;
    } catch (error) {
      console.error('[userRepository.getFirstUser] Erro:', error);
      throw error;
    }
  },

  async createUser(input: CreateUserInput): Promise<UserProfile> {
    try {
      const db = await getDatabase();
      const id = input.id ?? generateId('usr');
      const createdAt = new Date().toISOString();
      const monthlyGlobalLimit = input.monthlyGlobalLimit ?? 3000.0;
      const twoFactorEnabled = input.twoFactorEnabled ?? false;
      const hideBalance = input.hideBalance ?? false;
      const hasCompletedOnboarding = input.hasCompletedOnboarding ?? false;

      await db.runAsync(
        `INSERT INTO users (
          id, name, email, passwordHash, birthDate, phone, avatarUri,
          monthlyGlobalLimit, twoFactorEnabled, hideBalance,
          hasCompletedOnboarding, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          id,
          input.name.trim(),
          input.email.trim().toLowerCase(),
          input.passwordHash,
          input.birthDate?.trim() ?? null,
          input.phone?.trim() ?? null,
          input.avatarUri ?? null,
          monthlyGlobalLimit,
          twoFactorEnabled ? 1 : 0,
          hideBalance ? 1 : 0,
          hasCompletedOnboarding ? 1 : 0,
          createdAt,
        ],
      );

      return {
        id,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        passwordHash: input.passwordHash,
        birthDate: input.birthDate?.trim() || undefined,
        phone: input.phone?.trim() || undefined,
        avatarUri: input.avatarUri,
        monthlyGlobalLimit,
        twoFactorEnabled,
        hideBalance,
        hasCompletedOnboarding,
        createdAt,
      };
    } catch (error) {
      console.error('[userRepository.createUser] Erro:', error);
      throw error;
    }
  },

  async updateProfile(
    id: string,
    data: UpdateProfileInput,
  ): Promise<UserProfile | null> {
    try {
      const current = await this.findById(id);
      if (!current) {
        return null;
      }

      const nextName =
        data.name !== undefined ? data.name.trim() : current.name;
      const nextEmail =
        data.email !== undefined
          ? data.email.trim().toLowerCase()
          : current.email;
      const nextBirthDate =
        data.birthDate === null
          ? null
          : data.birthDate !== undefined
            ? data.birthDate.trim()
            : (current.birthDate ?? null);
      const nextPhone =
        data.phone === null
          ? null
          : data.phone !== undefined
            ? data.phone.trim()
            : (current.phone ?? null);
      const nextAvatar =
        data.avatarUri === null
          ? null
          : data.avatarUri !== undefined
            ? data.avatarUri
            : (current.avatarUri ?? null);
      const nextOnboarding =
        data.hasCompletedOnboarding !== undefined
          ? data.hasCompletedOnboarding
          : current.hasCompletedOnboarding;

      const db = await getDatabase();
      await db.runAsync(
        `UPDATE users
         SET name = ?, email = ?, birthDate = ?, phone = ?, avatarUri = ?, hasCompletedOnboarding = ?
         WHERE id = ?;`,
        [
          nextName,
          nextEmail,
          nextBirthDate,
          nextPhone,
          nextAvatar,
          nextOnboarding ? 1 : 0,
          id,
        ],
      );

      return this.findById(id);
    } catch (error) {
      console.error('[userRepository.updateProfile] Erro:', error);
      throw error;
    }
  },

  async updateSecuritySettings(
    id: string,
    settings: UpdateSecuritySettingsInput,
  ): Promise<UserProfile | null> {
    try {
      const current = await this.findById(id);
      if (!current) {
        return null;
      }

      const nextTwoFactor =
        settings.twoFactorEnabled !== undefined
          ? settings.twoFactorEnabled
          : current.twoFactorEnabled;
      const nextPasswordHash =
        settings.passwordHash !== undefined
          ? settings.passwordHash
          : current.passwordHash;
      const nextMonthlyLimit =
        settings.monthlyGlobalLimit !== undefined
          ? settings.monthlyGlobalLimit
          : current.monthlyGlobalLimit;
      const nextHideBalance =
        settings.hideBalance !== undefined
          ? settings.hideBalance
          : current.hideBalance;

      const db = await getDatabase();
      await db.runAsync(
        `UPDATE users
         SET twoFactorEnabled = ?, passwordHash = ?, monthlyGlobalLimit = ?, hideBalance = ?
         WHERE id = ?;`,
        [
          nextTwoFactor ? 1 : 0,
          nextPasswordHash,
          nextMonthlyLimit,
          nextHideBalance ? 1 : 0,
          id,
        ],
      );

      return this.findById(id);
    } catch (error) {
      console.error('[userRepository.updateSecuritySettings] Erro:', error);
      throw error;
    }
  },

  async deleteUserAccountCascade(userId: string): Promise<void> {
    try {
      const db = await getDatabase();
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM transactions WHERE userId = ?;', [userId]);
        await db.runAsync('DELETE FROM financial_goals WHERE userId = ?;', [userId]);
        await db.runAsync('DELETE FROM category_budgets WHERE userId = ?;', [userId]);
        await db.runAsync('DELETE FROM users WHERE id = ?;', [userId]);
      });
    } catch (error) {
      console.error('[userRepository.deleteUserAccountCascade] Erro:', error);
      throw error;
    }
  },
};

/* ══════════════════════════════════════════════════════════════════════════════
   2. DOMÍNIO DE TRANSAÇÕES (TRANSACTIONS)
   ══════════════════════════════════════════════════════════════════════════════ */

interface TransactionRow {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  amount: number;
  type: TransactionType;
  categoryId: CategoryId;
  date: string;
  isRecurring: number;
  isFrequent: number;
  installments: number | null;
  isDemoData: number;
  createdAt: string;
}

function mapRowToTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    description: row.description ?? undefined,
    amount: Number(row.amount),
    type: row.type,
    categoryId: row.categoryId,
    date: row.date,
    isRecurring: Boolean(row.isRecurring),
    isFrequent: Boolean(row.isFrequent),
    installments: row.installments !== null ? Number(row.installments) : undefined,
    isDemoData: Boolean(row.isDemoData),
    createdAt: row.createdAt,
  };
}

export interface CreateTransactionInput {
  id?: string;
  userId: string;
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
  description?: string | null;
  amount?: number;
  type?: TransactionType;
  categoryId?: CategoryId;
  date?: string;
  isRecurring?: boolean;
  isFrequent?: boolean;
  installments?: number | null;
  isDemoData?: boolean;
}

export const transactionRepository = {
  async getAllByUser(userId: string): Promise<Transaction[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<TransactionRow>(
        'SELECT * FROM transactions WHERE userId = ? ORDER BY date DESC, createdAt DESC;',
        [userId],
      );
      return rows.map(mapRowToTransaction);
    } catch (error) {
      console.error('[transactionRepository.getAllByUser] Erro:', error);
      throw error;
    }
  },

  async getById(id: string): Promise<Transaction | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<TransactionRow>(
        'SELECT * FROM transactions WHERE id = ? LIMIT 1;',
        [id],
      );
      return row ? mapRowToTransaction(row) : null;
    } catch (error) {
      console.error('[transactionRepository.getById] Erro:', error);
      throw error;
    }
  },

  async createTransaction(input: CreateTransactionInput): Promise<Transaction> {
    try {
      const db = await getDatabase();
      const id = input.id ?? generateId('tx');
      const createdAt = new Date().toISOString();
      const isRecurring = input.isRecurring ?? false;
      const isFrequent = input.isFrequent ?? false;
      const isDemoData = input.isDemoData ?? false;

      await db.runAsync(
        `INSERT INTO transactions (
          id, userId, title, description, amount, type, categoryId,
          date, isRecurring, isFrequent, installments, isDemoData, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          id,
          input.userId,
          input.title.trim(),
          input.description?.trim() ?? null,
          input.amount,
          input.type,
          input.categoryId,
          input.date,
          isRecurring ? 1 : 0,
          isFrequent ? 1 : 0,
          input.installments ?? null,
          isDemoData ? 1 : 0,
          createdAt,
        ],
      );

      return {
        id,
        userId: input.userId,
        title: input.title.trim(),
        description: input.description?.trim(),
        amount: input.amount,
        type: input.type,
        categoryId: input.categoryId,
        date: input.date,
        isRecurring,
        isFrequent,
        installments: input.installments,
        isDemoData,
        createdAt,
      };
    } catch (error) {
      console.error('[transactionRepository.createTransaction] Erro:', error);
      throw error;
    }
  },

  async updateTransaction(
    id: string,
    data: UpdateTransactionInput,
  ): Promise<Transaction | null> {
    try {
      const current = await this.getById(id);
      if (!current) {
        return null;
      }

      const nextTitle =
        data.title !== undefined ? data.title.trim() : current.title;
      const nextDescription =
        data.description === null
          ? null
          : data.description !== undefined
            ? data.description
            : (current.description ?? null);
      const nextAmount =
        data.amount !== undefined ? data.amount : current.amount;
      const nextType = data.type !== undefined ? data.type : current.type;
      const nextCategoryId =
        data.categoryId !== undefined ? data.categoryId : current.categoryId;
      const nextDate = data.date !== undefined ? data.date : current.date;
      const nextIsRecurring =
        data.isRecurring !== undefined ? data.isRecurring : current.isRecurring;
      const nextIsFrequent =
        data.isFrequent !== undefined ? data.isFrequent : current.isFrequent;
      const nextInstallments =
        data.installments === null
          ? null
          : data.installments !== undefined
            ? data.installments
            : (current.installments ?? null);
      const nextIsDemoData =
        data.isDemoData !== undefined ? data.isDemoData : current.isDemoData;

      const db = await getDatabase();
      await db.runAsync(
        `UPDATE transactions
         SET title = ?, description = ?, amount = ?, type = ?, categoryId = ?,
             date = ?, isRecurring = ?, isFrequent = ?, installments = ?, isDemoData = ?
         WHERE id = ?;`,
        [
          nextTitle,
          nextDescription,
          nextAmount,
          nextType,
          nextCategoryId,
          nextDate,
          nextIsRecurring ? 1 : 0,
          nextIsFrequent ? 1 : 0,
          nextInstallments,
          nextIsDemoData ? 1 : 0,
          id,
        ],
      );

      return this.getById(id);
    } catch (error) {
      console.error('[transactionRepository.updateTransaction] Erro:', error);
      throw error;
    }
  },

  async deleteTransaction(id: string): Promise<boolean> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        'DELETE FROM transactions WHERE id = ?;',
        [id],
      );
      return result.changes > 0;
    } catch (error) {
      console.error('[transactionRepository.deleteTransaction] Erro:', error);
      throw error;
    }
  },

  async getFrequentTransactions(userId: string): Promise<Transaction[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<TransactionRow>(
        'SELECT * FROM transactions WHERE userId = ? AND isFrequent = 1 ORDER BY date DESC, createdAt DESC;',
        [userId],
      );
      return rows.map(mapRowToTransaction);
    } catch (error) {
      console.error(
        '[transactionRepository.getFrequentTransactions] Erro:',
        error,
      );
      throw error;
    }
  },

  async getRecurringTransactions(userId: string): Promise<Transaction[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<TransactionRow>(
        'SELECT * FROM transactions WHERE userId = ? AND isRecurring = 1 ORDER BY date DESC, createdAt DESC;',
        [userId],
      );
      return rows.map(mapRowToTransaction);
    } catch (error) {
      console.error(
        '[transactionRepository.getRecurringTransactions] Erro:',
        error,
      );
      throw error;
    }
  },
};

/* ══════════════════════════════════════════════════════════════════════════════
   3. DOMÍNIO DE ORÇAMENTOS POR CATEGORIA (CATEGORY BUDGETS)
   ══════════════════════════════════════════════════════════════════════════════ */

interface CategoryBudgetRow {
  id: string;
  userId: string;
  categoryId: CategoryId;
  monthYear: string;
  limitAmount: number;
  isDemoData: number;
}

function mapRowToBudget(row: CategoryBudgetRow): CategoryBudget {
  return {
    id: row.id,
    userId: row.userId,
    categoryId: row.categoryId,
    monthYear: row.monthYear,
    limitAmount: Number(row.limitAmount),
    isDemoData: Boolean(row.isDemoData),
  };
}

export interface UpsertCategoryBudgetInput {
  id?: string;
  userId: string;
  categoryId: CategoryId;
  monthYear: string;
  limitAmount: number;
  isDemoData?: boolean;
}

export const budgetRepository = {
  async getAllByUserAndMonth(
    userId: string,
    monthYear: string,
  ): Promise<CategoryBudget[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<CategoryBudgetRow>(
        'SELECT * FROM category_budgets WHERE userId = ? AND monthYear = ? ORDER BY categoryId ASC;',
        [userId, monthYear],
      );
      return rows.map(mapRowToBudget);
    } catch (error) {
      console.error('[budgetRepository.getAllByUserAndMonth] Erro:', error);
      throw error;
    }
  },

  async getAllByUser(userId: string): Promise<CategoryBudget[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<CategoryBudgetRow>(
        'SELECT * FROM category_budgets WHERE userId = ? ORDER BY monthYear DESC, categoryId ASC;',
        [userId],
      );
      return rows.map(mapRowToBudget);
    } catch (error) {
      console.error('[budgetRepository.getAllByUser] Erro:', error);
      throw error;
    }
  },

  async getById(id: string): Promise<CategoryBudget | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<CategoryBudgetRow>(
        'SELECT * FROM category_budgets WHERE id = ? LIMIT 1;',
        [id],
      );
      return row ? mapRowToBudget(row) : null;
    } catch (error) {
      console.error('[budgetRepository.getById] Erro:', error);
      throw error;
    }
  },

  async upsertCategoryBudget(
    input: UpsertCategoryBudgetInput,
  ): Promise<CategoryBudget> {
    try {
      const db = await getDatabase();
      const existing = await db.getFirstAsync<CategoryBudgetRow>(
        'SELECT * FROM category_budgets WHERE userId = ? AND categoryId = ? AND monthYear = ? LIMIT 1;',
        [input.userId, input.categoryId, input.monthYear],
      );

      if (existing) {
        await db.runAsync(
          'UPDATE category_budgets SET limitAmount = ?, isDemoData = ? WHERE id = ?;',
          [
            input.limitAmount,
            input.isDemoData !== undefined
              ? input.isDemoData
                ? 1
                : 0
              : existing.isDemoData,
            existing.id,
          ],
        );
        return {
          id: existing.id,
          userId: existing.userId,
          categoryId: existing.categoryId,
          monthYear: existing.monthYear,
          limitAmount: input.limitAmount,
          isDemoData:
            input.isDemoData !== undefined
              ? input.isDemoData
              : Boolean(existing.isDemoData),
        };
      }

      const id = input.id ?? generateId('bdg');
      const isDemoData = input.isDemoData ?? false;

      await db.runAsync(
        `INSERT INTO category_budgets (
          id, userId, categoryId, monthYear, limitAmount, isDemoData
        ) VALUES (?, ?, ?, ?, ?, ?);`,
        [
          id,
          input.userId,
          input.categoryId,
          input.monthYear,
          input.limitAmount,
          isDemoData ? 1 : 0,
        ],
      );

      return {
        id,
        userId: input.userId,
        categoryId: input.categoryId,
        monthYear: input.monthYear,
        limitAmount: input.limitAmount,
        isDemoData,
      };
    } catch (error) {
      console.error('[budgetRepository.upsertCategoryBudget] Erro:', error);
      throw error;
    }
  },

  async updateCategoryBudget(
    id: string,
    limitAmount: number,
  ): Promise<CategoryBudget | null> {
    try {
      const db = await getDatabase();
      await db.runAsync(
        'UPDATE category_budgets SET limitAmount = ? WHERE id = ?;',
        [limitAmount, id],
      );
      return this.getById(id);
    } catch (error) {
      console.error('[budgetRepository.updateCategoryBudget] Erro:', error);
      throw error;
    }
  },

  async deleteCategoryBudget(id: string): Promise<boolean> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        'DELETE FROM category_budgets WHERE id = ?;',
        [id],
      );
      return result.changes > 0;
    } catch (error) {
      console.error('[budgetRepository.deleteCategoryBudget] Erro:', error);
      throw error;
    }
  },
};

/* ══════════════════════════════════════════════════════════════════════════════
   4. DOMÍNIO DE METAS FINANCEIRAS (FINANCIAL GOALS)
   ══════════════════════════════════════════════════════════════════════════════ */

interface FinancialGoalRow {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  icon: string;
  color: string;
  deadline: string | null;
  isDemoData: number;
  createdAt: string;
}

function mapRowToGoal(row: FinancialGoalRow): FinancialGoal {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    targetAmount: Number(row.targetAmount),
    currentAmount: Number(row.currentAmount),
    icon: row.icon,
    color: row.color,
    deadline: row.deadline ?? undefined,
    isDemoData: Boolean(row.isDemoData),
    createdAt: row.createdAt,
  };
}

export interface CreateGoalInput {
  id?: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount?: number;
  icon: string;
  color: string;
  deadline?: string;
  isDemoData?: boolean;
}

export interface UpdateGoalInput {
  title?: string;
  targetAmount?: number;
  currentAmount?: number;
  icon?: string;
  color?: string;
  deadline?: string | null;
  isDemoData?: boolean;
}

export const goalRepository = {
  async getAllByUser(userId: string): Promise<FinancialGoal[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<FinancialGoalRow>(
        'SELECT * FROM financial_goals WHERE userId = ? ORDER BY createdAt ASC;',
        [userId],
      );
      return rows.map(mapRowToGoal);
    } catch (error) {
      console.error('[goalRepository.getAllByUser] Erro:', error);
      throw error;
    }
  },

  async getById(id: string): Promise<FinancialGoal | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<FinancialGoalRow>(
        'SELECT * FROM financial_goals WHERE id = ? LIMIT 1;',
        [id],
      );
      return row ? mapRowToGoal(row) : null;
    } catch (error) {
      console.error('[goalRepository.getById] Erro:', error);
      throw error;
    }
  },

  async createGoal(input: CreateGoalInput): Promise<FinancialGoal> {
    try {
      const db = await getDatabase();
      const id = input.id ?? generateId('goal');
      const createdAt = new Date().toISOString();
      const currentAmount = input.currentAmount ?? 0;
      const isDemoData = input.isDemoData ?? false;

      await db.runAsync(
        `INSERT INTO financial_goals (
          id, userId, title, targetAmount, currentAmount,
          icon, color, deadline, isDemoData, createdAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          id,
          input.userId,
          input.title.trim(),
          input.targetAmount,
          currentAmount,
          input.icon,
          input.color,
          input.deadline ?? null,
          isDemoData ? 1 : 0,
          createdAt,
        ],
      );

      return {
        id,
        userId: input.userId,
        title: input.title.trim(),
        targetAmount: input.targetAmount,
        currentAmount,
        icon: input.icon,
        color: input.color,
        deadline: input.deadline,
        isDemoData,
        createdAt,
      };
    } catch (error) {
      console.error('[goalRepository.createGoal] Erro:', error);
      throw error;
    }
  },

  async updateGoal(
    id: string,
    data: UpdateGoalInput,
  ): Promise<FinancialGoal | null> {
    try {
      const current = await this.getById(id);
      if (!current) {
        return null;
      }

      const nextTitle =
        data.title !== undefined ? data.title.trim() : current.title;
      const nextTargetAmount =
        data.targetAmount !== undefined
          ? data.targetAmount
          : current.targetAmount;
      const nextCurrentAmount =
        data.currentAmount !== undefined
          ? data.currentAmount
          : current.currentAmount;
      const nextIcon = data.icon !== undefined ? data.icon : current.icon;
      const nextColor = data.color !== undefined ? data.color : current.color;
      const nextDeadline =
        data.deadline === null
          ? null
          : data.deadline !== undefined
            ? data.deadline
            : (current.deadline ?? null);
      const nextIsDemoData =
        data.isDemoData !== undefined ? data.isDemoData : current.isDemoData;

      const db = await getDatabase();
      await db.runAsync(
        `UPDATE financial_goals
         SET title = ?, targetAmount = ?, currentAmount = ?,
             icon = ?, color = ?, deadline = ?, isDemoData = ?
         WHERE id = ?;`,
        [
          nextTitle,
          nextTargetAmount,
          nextCurrentAmount,
          nextIcon,
          nextColor,
          nextDeadline,
          nextIsDemoData ? 1 : 0,
          id,
        ],
      );

      return this.getById(id);
    } catch (error) {
      console.error('[goalRepository.updateGoal] Erro:', error);
      throw error;
    }
  },

  async addContributionToGoal(
    id: string,
    amountToAdd: number,
  ): Promise<FinancialGoal | null> {
    try {
      const current = await this.getById(id);
      if (!current) {
        return null;
      }
      const nextAmount = Math.max(0, current.currentAmount + amountToAdd);
      return this.updateGoal(id, { currentAmount: nextAmount });
    } catch (error) {
      console.error('[goalRepository.addContributionToGoal] Erro:', error);
      throw error;
    }
  },

  async deleteGoal(id: string): Promise<boolean> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        'DELETE FROM financial_goals WHERE id = ?;',
        [id],
      );
      return result.changes > 0;
    } catch (error) {
      console.error('[goalRepository.deleteGoal] Erro:', error);
      throw error;
    }
  },
};

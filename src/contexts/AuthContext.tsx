import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CategoryId, UserProfile } from '../models';
import { initializeDatabase } from '../data/db';
import { runDatabaseSeed, DEMO_USER_ID, seedDemoData } from '../data/seed';
import {
  userRepository,
  budgetRepository,
  type UpdateProfileInput as UpdateUserProfileInput,
} from '../data/database';
import { isRequired, isValidEmail, isValidPassword } from '../utils';

const LOGGED_USER_STORAGE_KEY = '@gestao_financeira:logged_user_id';

const DEFAULT_NEW_USER_BUDGETS: ReadonlyArray<{ categoryId: CategoryId; limitAmount: number }> = [
  { categoryId: 'compras', limitAmount: 1000.0 },
  { categoryId: 'casa', limitAmount: 1500.0 },
  { categoryId: 'transporte', limitAmount: 500.0 },
  { categoryId: 'alimentacao', limitAmount: 1200.0 },
  { categoryId: 'saude', limitAmount: 400.0 },
  { categoryId: 'lazer', limitAmount: 400.0 },
];

export interface AuthActionResult {
  success: boolean;
  error?: string;
}

export type SignUpArgs =
  | [name: string, email: string, password: string, birthDate?: string, phone?: string]
  | [params: { name: string; email: string; password: string; birthDate?: string; phone?: string }];

export interface AuthContextData {
  user: UserProfile | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (...args: any[]) => Promise<AuthActionResult>;
  resetPassword: (email: string, newPassword?: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  updateUserProfile: (data: UpdateUserProfileInput) => Promise<AuthActionResult>;
  toggleHideBalance: () => Promise<void>;
  toggleTwoFactor: (passwordConfirmation: string) => Promise<AuthActionResult>;
  updateMonthlyLimit: (limit: number) => Promise<AuthActionResult>;
  deleteAccount: (passwordConfirmation: string) => Promise<AuthActionResult>;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        await initializeDatabase();
        await runDatabaseSeed();
        const stored = await AsyncStorage.getItem(LOGGED_USER_STORAGE_KEY);
        if (stored) {
          const effective = (stored === 'user-demo-cristiano' || stored === 'user-teste-22') ? DEMO_USER_ID : stored;
          const found = await userRepository.findById(effective);
          if (found && isMounted) {
            setUser(found);
            return;
          }
          await AsyncStorage.removeItem(LOGGED_USER_STORAGE_KEY);
        }
      } catch (e) {
        console.error('[AuthContext] Bootstrap erro:', e);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  const signIn = useCallback(async (email: string, pass: string): Promise<AuthActionResult> => {
    const e = email.trim().toLowerCase();
    const p = pass.trim();
    if (!isRequired(e) || !isValidEmail(e)) return { success: false, error: 'Informe um e-mail válido.' };
    if (!isRequired(p)) return { success: false, error: 'Informe a senha.' };

    try {
      const found = await userRepository.findByEmail(e);
      if (!found) return { success: false, error: 'Nenhuma conta encontrada com este e-mail.' };
      if (found.passwordHash !== p) return { success: false, error: 'Senha incorreta.' };

      await AsyncStorage.setItem(LOGGED_USER_STORAGE_KEY, found.id);
      setUser(found);
      return { success: true };
    } catch {
      return { success: false, error: 'Erro ao autenticar.' };
    }
  }, []);

  const signUp = useCallback(async (...args: any[]): Promise<AuthActionResult> => {
    let name = '';
    let email = '';
    let password = '';
    let birthDate: string | undefined;
    let phone: string | undefined;

    if (typeof args[0] === 'object' && args[0] !== null) {
      name = args[0].name ?? '';
      email = args[0].email ?? '';
      password = args[0].password ?? '';
      birthDate = args[0].birthDate;
      phone = args[0].phone;
    } else {
      name = args[0] ?? '';
      email = args[1] ?? '';
      password = args[2] ?? '';
      birthDate = args[3];
      phone = args[4];
    }

    const n = name.trim();
    const e = email.trim().toLowerCase();
    const p = password.trim();

    if (!isRequired(n) || n.length < 2) return { success: false, error: 'Nome deve ter pelo menos 2 caracteres.' };
    if (!isRequired(e) || !isValidEmail(e)) return { success: false, error: 'Informe um e-mail válido.' };
    if (!isValidPassword(p, 6)) return { success: false, error: 'Senha deve ter pelo menos 6 caracteres.' };

    try {
      const existing = await userRepository.findByEmail(e);
      if (existing) return { success: false, error: 'Este e-mail já está cadastrado.' };

      const newUser = await userRepository.createUser({
        name: n,
        email: e,
        passwordHash: p,
        birthDate: birthDate?.trim() || undefined,
        phone: phone?.trim() || undefined,
        monthlyGlobalLimit: 3000.0,
      });

      if (n.toLowerCase() === 'teste' || e.startsWith('teste@')) {
        await seedDemoData(newUser.id);
      } else {
        const ym = new Date().toISOString().slice(0, 7);
        for (const item of DEFAULT_NEW_USER_BUDGETS) {
          await budgetRepository.upsert(newUser.id, item.categoryId, item.limitAmount, ym);
        }
      }

      await AsyncStorage.setItem(LOGGED_USER_STORAGE_KEY, newUser.id);
      setUser(newUser);
      return { success: true };
    } catch {
      return { success: false, error: 'Erro ao criar conta.' };
    }
  }, []);

  const resetPassword = useCallback(async (email: string, newPass?: string): Promise<AuthActionResult> => {
    const e = email.trim().toLowerCase();
    const p = newPass?.trim() || '123456';
    if (!isValidEmail(e)) return { success: false, error: 'E-mail inválido.' };
    if (!isValidPassword(p, 6)) return { success: false, error: 'A senha deve ter pelo menos 6 caracteres.' };

    try {
      const found = await userRepository.findByEmail(e);
      if (!found) return { success: false, error: 'Conta não encontrada.' };
      const updated = await userRepository.updateSecuritySettings(found.id, { passwordHash: p });
      if (updated) setUser((prev) => (prev?.id === updated.id ? updated : prev));
      return { success: true };
    } catch {
      return { success: false, error: 'Erro ao atualizar senha.' };
    }
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(LOGGED_USER_STORAGE_KEY);
    setUser(null);
  }, []);

  const updateUserProfile = useCallback(async (data: UpdateUserProfileInput): Promise<AuthActionResult> => {
    if (!user) return { success: false, error: 'Não autenticado.' };
    try {
      if (data.email && data.email.toLowerCase() !== user.email.toLowerCase()) {
        const owner = await userRepository.findByEmail(data.email);
        if (owner && owner.id !== user.id) return { success: false, error: 'E-mail já está em uso.' };
      }
      const updated = await userRepository.updateProfile(user.id, data);
      if (updated) setUser(updated);
      return { success: true };
    } catch {
      return { success: false, error: 'Erro ao atualizar perfil.' };
    }
  }, [user]);

  const toggleHideBalance = useCallback(async () => {
    if (!user) return;
    const nextVal = !user.hideBalance;
    const updated = await userRepository.updateSecuritySettings(user.id, { hideBalance: nextVal });
    if (updated) setUser(updated);
  }, [user]);

  const toggleTwoFactor = useCallback(async (pass: string): Promise<AuthActionResult> => {
    if (!user) return { success: false, error: 'Não autenticado.' };
    if (pass.trim() !== user.passwordHash) return { success: false, error: 'Senha incorreta.' };
    const updated = await userRepository.updateSecuritySettings(user.id, { twoFactorEnabled: !user.twoFactorEnabled });
    if (updated) setUser(updated);
    return { success: true };
  }, [user]);

  const updateMonthlyLimit = useCallback(async (limit: number): Promise<AuthActionResult> => {
    if (!user) return { success: false, error: 'Não autenticado.' };
    if (limit <= 0) return { success: false, error: 'Limite deve ser maior que zero.' };
    const updated = await userRepository.updateSecuritySettings(user.id, { monthlyGlobalLimit: limit });
    if (updated) setUser(updated);
    return { success: true };
  }, [user]);

  const deleteAccount = useCallback(async (pass: string): Promise<AuthActionResult> => {
    if (!user) return { success: false, error: 'Não autenticado.' };
    try {
      await userRepository.deleteUserAccountCascade(user.id);
      await AsyncStorage.removeItem(LOGGED_USER_STORAGE_KEY);
      setUser(null);
      return { success: true };
    } catch {
      return { success: false, error: 'Erro ao excluir conta.' };
    }
  }, [user]);

  const value = useMemo(
    () => ({ user, isLoading, signIn, signUp, resetPassword, signOut, updateUserProfile, toggleHideBalance, toggleTwoFactor, updateMonthlyLimit, deleteAccount }),
    [user, isLoading, signIn, signUp, resetPassword, signOut, updateUserProfile, toggleHideBalance, toggleTwoFactor, updateMonthlyLimit, deleteAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextData {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}

export default AuthContext;

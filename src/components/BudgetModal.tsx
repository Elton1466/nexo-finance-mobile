import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { borderRadius, spacing, typography } from '../theme';
import { CATEGORIES } from '../constants';
import { KeyboardDoneAccessory } from './KeyboardDoneAccessory';
import { AppButton } from './AppButton';
import { AppInput } from './AppInput';
import { ModalBottomSheet } from './ModalBottomSheet';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { formatCurrencyInput, numberToCurrencyInput, parseCurrencyInput } from '../utils';
import type { CategoryId } from '../models';

export interface BudgetModalProps {
  visible: boolean;
  initialCategoryId?: CategoryId | null;
  onClose: () => void;
}

const EXPENSE_CATEGORIES = CATEGORIES.filter((cat) => cat.id !== 'receita');

export const BudgetModal: React.FC<BudgetModalProps> = ({ visible, initialCategoryId, onClose }) => {
  const { colors, isDark } = useTheme();
  const { expensesByCategory, upsertBudget } = useFinance();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('alimentacao');
  const [limitInput, setLimitInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setErrorMsg(null);
    const targetCat: CategoryId = initialCategoryId && initialCategoryId !== 'receita' ? initialCategoryId : 'alimentacao';
    setSelectedCategory(targetCat);
    const summary = expensesByCategory[targetCat];
    setLimitInput(summary && summary.limit > 0 ? numberToCurrencyInput(summary.limit) : '');
  }, [visible, initialCategoryId, expensesByCategory]);

  const handleSelectCategory = (catId: CategoryId) => {
    setSelectedCategory(catId);
    const summary = expensesByCategory[catId];
    setLimitInput(summary && summary.limit > 0 ? numberToCurrencyInput(summary.limit) : '');
    setErrorMsg(null);
  };

  const handleSaveBudget = async () => {
    setErrorMsg(null);
    const parsedLimit = parseCurrencyInput(limitInput);
    if (parsedLimit <= 0) return setErrorMsg('Informe um limite mensal maior que R$ 0,00.');

    setIsSaving(true);
    try {
      await upsertBudget(selectedCategory, parsedLimit);
      onClose();
    } catch {
      setErrorMsg('Não foi possível salvar o limite de orçamento.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ModalBottomSheet visible={visible} onClose={onClose} title="Orçamento por Categoria" icon="sliders">
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: spacing.lg, gap: spacing.md }}>
        <Text style={{ fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, color: colors.textSecondary }}>
          Selecione a Categoria
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
          {EXPENSE_CATEGORIES.map((cat) => {
            const selected = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => handleSelectCategory(cat.id)}
                style={[styles.catChip, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }, selected && { backgroundColor: cat.color, borderColor: cat.color }]}
              >
                <Feather name={cat.iconName} size={13} color={selected ? '#FFF' : cat.color} />
                <Text style={{ fontSize: 11, color: selected ? '#FFF' : colors.textPrimary, fontWeight: selected ? '700' : '400' }}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <AppInput
          label="Teto Mensal de Gastos"
          placeholder="0,00"
          value={limitInput}
          onChangeText={(t) => setLimitInput(formatCurrencyInput(t))}
          keyboardType="numeric"
          prefixText="R$"
        />

        {errorMsg && (
          <View style={[styles.errorBox, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg }]}>
            <Feather name="alert-circle" size={14} color={colors.expense} />
            <Text style={{ fontSize: 12, color: colors.expense }}>{errorMsg}</Text>
          </View>
        )}

        <AppButton title={isSaving ? 'Salvando...' : 'Salvar Orçamento'} loading={isSaving} onPress={() => void handleSaveBudget()} />
        <Pressable onPress={onClose} style={[styles.cancelBtn, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}>
          <Text style={{ fontSize: 13, color: colors.textSecondary }}>Cancelar</Text>
        </Pressable>
      </ScrollView>
      <KeyboardDoneAccessory />
    </ModalBottomSheet>
  );
};

const styles = StyleSheet.create({
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.sm, paddingVertical: 6, borderRadius: borderRadius.full, borderWidth: 1 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm },
  cancelBtn: { paddingVertical: 10, borderRadius: borderRadius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

export default BudgetModal;

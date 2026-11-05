import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, MIN_TOUCH_TARGET, spacing, typography } from '../theme';
import { CATEGORIES, getCategoryById } from '../constants';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import { ConfirmDialog } from './ConfirmDialog';
import { KeyboardDoneAccessory, KEYBOARD_DISMISS_ACCESSORY_ID } from './KeyboardDoneAccessory';
import { AppButton } from './AppButton';
import {
  amountToCentsDigits,
  brDateToISO,
  formatCurrency,
  formatCurrencyInput,
  formatDateInputMask,
  getTodayBRDate,
  isoToBRDate,
  isValidBRDate,
} from '../utils';
import type { CategoryId, TransactionType } from '../models';

export interface QuickFrequentPreset {
  id: string;
  title: string;
  amount: number;
  categoryId: CategoryId;
  type: TransactionType;
}

const DEFAULT_FREQUENT_PRESETS: readonly QuickFrequentPreset[] = [
  { id: 'p1', title: 'Lazer', amount: 50.0, categoryId: 'lazer', type: 'expense' },
  { id: 'p2', title: 'Almoço', amount: 45.0, categoryId: 'alimentacao', type: 'expense' },
  { id: 'p3', title: 'iFood', amount: 65.9, categoryId: 'alimentacao', type: 'expense' },
  { id: 'p4', title: 'Transporte', amount: 80.0, categoryId: 'transporte', type: 'expense' },
];

const QUICK_AMOUNT_CHIPS = [25, 50, 100, 200];

export const TransactionModal: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, isDark } = useTheme();

  const {
    isTransactionModalOpen,
    editingTransaction,
    closeTransactionModal,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transactions,
  } = useFinance();

  const cardWidth = Math.floor((Math.min(windowWidth, 540) - spacing.xl * 2 - spacing.sm * 2) / 3);
  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState<TransactionType>('expense');
  const [rawCents, setRawCents] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [title, setTitle] = useState('');
  const [dateBR, setDateBR] = useState(getTodayBRDate());
  const [isRecurring, setIsRecurring] = useState(false);
  const [isFrequent, setIsFrequent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);

  useEffect(() => {
    if (!isTransactionModalOpen) return;
    setErrorMessage(null);
    setConfirmDeleteVisible(false);

    if (editingTransaction) {
      setType(editingTransaction.type);
      setRawCents(amountToCentsDigits(editingTransaction.amount));
      setSelectedCategory(editingTransaction.categoryId);
      setTitle(editingTransaction.title || '');
      setDateBR(isoToBRDate(editingTransaction.date) || getTodayBRDate());
      setIsRecurring(editingTransaction.isRecurring);
      setIsFrequent(editingTransaction.isFrequent);
    } else {
      setType('expense');
      setRawCents('');
      setSelectedCategory(null);
      setTitle('');
      setDateBR(getTodayBRDate());
      setIsRecurring(false);
      setIsFrequent(false);
    }
  }, [isTransactionModalOpen, editingTransaction]);

  const frequentShortcuts = useMemo<QuickFrequentPreset[]>(() => {
    const fromDb: QuickFrequentPreset[] = transactions
      .filter((t) => t.isFrequent)
      .slice(0, 4)
      .map((t) => ({ id: `freq-${t.id}`, title: t.title, amount: t.amount, categoryId: t.categoryId, type: t.type }));
    const combined = [...fromDb];
    for (const p of DEFAULT_FREQUENT_PRESETS) {
      if (!combined.some((c) => c.title.toLowerCase() === p.title.toLowerCase())) combined.push(p);
    }
    return combined.slice(0, 5);
  }, [transactions]);

  const numericAmount = useMemo(() => {
    const digits = rawCents.replace(/\D/g, '');
    return digits ? parseInt(digits, 10) / 100 : 0;
  }, [rawCents]);

  const handleSelectCategory = (catId: CategoryId) => {
    setSelectedCategory(catId);
    if (catId === 'receita') setType('income');
    else if (type === 'income') setType('expense');
    setErrorMessage(null);
  };

  const handleSubmit = async () => {
    setErrorMessage(null);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMessage('Informe um valor maior que R$ 0,00.');
      return;
    }
    if (!selectedCategory) {
      setErrorMessage('Selecione uma categoria para o lançamento.');
      return;
    }
    const effectiveType: TransactionType = selectedCategory === 'receita' ? 'income' : type;
    const effectiveTitle = title.trim() || getCategoryById(selectedCategory).label;
    const trimmedDate = dateBR.trim();
    if (trimmedDate && !isValidBRDate(trimmedDate)) {
      setErrorMessage('Informe uma data válida no formato DD/MM/AAAA.');
      return;
    }
    const safeDate = trimmedDate ? brDateToISO(trimmedDate) : brDateToISO(getTodayBRDate());

    setIsSaving(true);
    try {
      if (isEditing && editingTransaction) {
        await updateTransaction(editingTransaction.id, {
          title: effectiveTitle,
          description: effectiveTitle,
          amount: numericAmount,
          type: effectiveType,
          categoryId: selectedCategory,
          date: safeDate,
          isRecurring,
          isFrequent,
        });
      } else {
        await addTransaction({
          title: effectiveTitle,
          description: effectiveTitle,
          amount: numericAmount,
          type: effectiveType,
          categoryId: selectedCategory,
          date: safeDate,
          isRecurring,
          isFrequent,
          isDemoData: false,
        });
      }
      closeTransactionModal();
    } catch {
      setErrorMessage('Não foi possível gravar o lançamento no banco local.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!editingTransaction) return;
    setConfirmDeleteVisible(false);
    setIsSaving(true);
    try {
      await deleteTransaction(editingTransaction.id);
      closeTransactionModal();
    } catch {
      setErrorMessage('Não foi possível excluir o lançamento.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal visible={isTransactionModalOpen} transparent animationType="slide" onRequestClose={closeTransactionModal}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.backdrop}>
          <Pressable style={{ flex: 1 }} onPress={closeTransactionModal} />
          <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.borderLight, paddingBottom: Math.max(insets.bottom, 16) + spacing.md }]}>
            {/* Header */}
            <View style={styles.headerRow}>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{isEditing ? 'Editar Lançamento' : 'Novo Lançamento'}</Text>
              <Pressable onPress={closeTransactionModal} hitSlop={8} style={[styles.closeBtn, { backgroundColor: colors.surfaceSubtle }]}>
                <Feather name="x" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: spacing.lg }}>
              {/* Type Switcher */}
              <View style={styles.typeToggleRow}>
                <Pressable
                  onPress={() => { setType('expense'); if (selectedCategory === 'receita') setSelectedCategory(null); }}
                  style={[styles.typePill, { backgroundColor: colors.surfaceSubtle }, type === 'expense' && selectedCategory !== 'receita' && { backgroundColor: colors.expense }]}
                >
                  <Text style={[styles.typePillText, { color: colors.textSecondary }, type === 'expense' && selectedCategory !== 'receita' && { color: '#FFF', fontWeight: '700' }]}>
                    Despesa
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => { setType('income'); setSelectedCategory('receita'); }}
                  style={[styles.typePill, { backgroundColor: colors.surfaceSubtle }, (type === 'income' || selectedCategory === 'receita') && { backgroundColor: colors.income }]}
                >
                  <Text style={[styles.typePillText, { color: colors.textSecondary }, (type === 'income' || selectedCategory === 'receita') && { color: isDark ? '#081F4D' : '#FFF', fontWeight: '700' }]}>
                    Receita
                  </Text>
                </Pressable>
              </View>

              {/* Amount Input */}
              <View style={{ marginBottom: spacing.md }}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Valor</Text>
                <View style={[styles.amountInputContainer, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}>
                  <Text style={[styles.amountCurrencyPrefix, { color: colors.textSecondary }]}>R$</Text>
                  <TextInput
                    value={formatCurrencyInput(rawCents)}
                    onChangeText={(t) => { setRawCents(t.replace(/\D/g, '')); setErrorMessage(null); }}
                    placeholder="0,00"
                    placeholderTextColor={colors.textPlaceholder}
                    keyboardType="numeric"
                    inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
                    style={[styles.amountInput, { color: colors.textPrimary }]}
                  />
                  {rawCents.length > 0 && (
                    <Pressable onPress={() => setRawCents('')} hitSlop={8}>
                      <Feather name="x-circle" size={18} color={colors.textSecondary} />
                    </Pressable>
                  )}
                </View>

                {/* Quick Chips */}
                <View style={styles.quickAmountRow}>
                  {QUICK_AMOUNT_CHIPS.map((val) => (
                    <Pressable
                      key={val}
                      onPress={() => { setRawCents(amountToCentsDigits(val)); setErrorMessage(null); }}
                      style={[styles.quickAmountChip, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }, Math.abs(numericAmount - val) < 0.001 && { backgroundColor: colors.accentLight, borderColor: colors.accent }]}
                    >
                      <Text style={[styles.quickAmountText, { color: colors.textSecondary }, Math.abs(numericAmount - val) < 0.001 && { color: isDark ? colors.accent : colors.primary, fontWeight: '700' }]}>
                        {formatCurrency(val)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Categorias Grid */}
              <View style={{ marginBottom: spacing.md }}>
                <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Categoria</Text>
                <View style={styles.categoryGrid}>
                  {CATEGORIES.map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    const activeBg = cat.id === 'receita' ? colors.income : colors.accent;
                    return (
                      <Pressable
                        key={cat.id}
                        onPress={() => handleSelectCategory(cat.id)}
                        style={[styles.categoryCard, { width: cardWidth, backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }, isSelected && { backgroundColor: activeBg, borderColor: activeBg }]}
                      >
                        <Feather name={cat.iconName} size={20} color={isSelected ? (cat.id === 'receita' && isDark ? '#081F4D' : '#FFF') : colors.textPrimary} />
                        <Text style={[styles.categoryLabel, { color: colors.textSecondary }, isSelected && { color: cat.id === 'receita' && isDark ? '#081F4D' : '#FFF', fontWeight: '700' }]} numberOfLines={1}>
                          {cat.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Frequentes Shortcuts */}
              {frequentShortcuts.length > 0 && (
                <View style={{ marginBottom: spacing.md }}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Preenchimento Rápido</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
                    {frequentShortcuts.map((s) => (
                      <Pressable
                        key={s.id}
                        onPress={() => { setType(s.type); setSelectedCategory(s.categoryId); setRawCents(amountToCentsDigits(s.amount)); setTitle(s.title); }}
                        style={[styles.frequentChip, { backgroundColor: isDark ? 'rgba(0, 159, 227, 0.2)' : colors.accentLight, borderColor: colors.accent }]}
                      >
                        <Feather name="zap" size={11} color={isDark ? colors.accent : colors.primary} />
                        <Text style={[styles.frequentChipText, { color: isDark ? colors.accent : colors.primary }]}>{s.title} • {formatCurrency(s.amount)}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Descrição & Data */}
              <View style={styles.inputsRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Descrição (opcional)</Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Ex: Almoço, Cinema..."
                    placeholderTextColor={colors.textPlaceholder}
                    style={[styles.textInput, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight, color: colors.textPrimary }]}
                  />
                </View>
                <View style={{ width: 110 }}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Data</Text>
                  <TextInput
                    value={dateBR}
                    onChangeText={(txt) => setDateBR(formatDateInputMask(txt))}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={colors.textPlaceholder}
                    keyboardType="numeric"
                    maxLength={10}
                    inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
                    style={[styles.textInput, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight, color: colors.textPrimary }]}
                  />
                </View>
              </View>

              {/* Checkboxes */}
              <View style={styles.checkRow}>
                <Pressable
                  onPress={() => setIsRecurring((prev) => !prev)}
                  style={styles.checkItem}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isRecurring }}
                  accessibilityLabel="Recorrente"
                >
                  <View style={[styles.checkBox, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }, isRecurring && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                    {isRecurring && <Feather name="check" size={12} color="#FFF" />}
                  </View>
                  <Text style={[styles.checkLabel, { color: colors.textPrimary }]}>Recorrente</Text>
                </Pressable>
                <Pressable onPress={() => setIsFrequent((prev) => !prev)} style={styles.checkItem}>
                  <View style={[styles.checkBox, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }, isFrequent && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                    {isFrequent && <Feather name="check" size={12} color="#FFF" />}
                  </View>
                  <Text style={[styles.checkLabel, { color: colors.textPrimary }]}>Uso Frequente</Text>
                </Pressable>
              </View>

              {/* Erro */}
              {errorMessage && (
                <View style={[styles.errorBox, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg }]}>
                  <Feather name="alert-circle" size={14} color={colors.expense} />
                  <Text style={[styles.errorText, { color: colors.expense }]}>{errorMessage}</Text>
                </View>
              )}

              {/* Botão Salvar */}
              <AppButton
                title={isSaving ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Adicionar Lançamento'}
                loading={isSaving}
                disabled={!numericAmount || !selectedCategory || isSaving}
                tone="accent"
                onPress={() => void handleSubmit()}
              />

              {/* Ações Secundárias */}
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
                {isEditing && (
                  <Pressable
                    onPress={() => setConfirmDeleteVisible(true)}
                    style={[styles.secBtn, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg, borderColor: 'transparent' }]}
                  >
                    <Feather name="trash-2" size={14} color={colors.expense} />
                    <Text style={{ fontSize: 13, color: colors.expense, fontWeight: '700' }}>Excluir</Text>
                  </Pressable>
                )}
                <Pressable onPress={closeTransactionModal} style={[styles.secBtn, { flex: 1, backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>Cancelar</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirmDeleteVisible}
        title="Excluir transação?"
        description="Esta ação removerá permanentemente o lançamento do seu histórico financeiro."
        confirmLabel="Sim, Excluir"
        cancelLabel="Cancelar"
        onCancel={() => setConfirmDeleteVisible(false)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <KeyboardDoneAccessory />
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl, paddingHorizontal: spacing.lg, paddingTop: spacing.md, maxHeight: '92%' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  headerTitle: { fontSize: typography.fontSize.lg, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  typeToggleRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  typePill: { flex: 1, minHeight: MIN_TOUCH_TARGET - 6, borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center' },
  typePillText: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.medium },
  fieldLabel: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, marginBottom: 4 },
  amountInputContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: borderRadius.md, borderWidth: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  amountCurrencyPrefix: { fontSize: 24, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginRight: 4 },
  amountInput: { flex: 1, fontSize: 24, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  quickAmountRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs },
  quickAmountChip: { flex: 1, paddingVertical: 6, borderRadius: borderRadius.sm, borderWidth: 1, alignItems: 'center' },
  quickAmountText: { fontSize: 11, fontFamily: typography.fontFamily.medium },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  categoryCard: { height: 60, borderRadius: borderRadius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center', padding: 4 },
  categoryLabel: { fontSize: 11, fontFamily: typography.fontFamily.medium, marginTop: 2 },
  frequentChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 6, borderRadius: borderRadius.full, borderWidth: 1 },
  frequentChipText: { fontSize: 11, fontWeight: '600' },
  inputsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  textInput: { borderWidth: 1, borderRadius: borderRadius.sm, paddingHorizontal: spacing.sm, paddingVertical: 8, fontSize: typography.fontSize.xs },
  checkRow: { flexDirection: 'row', gap: spacing.lg, marginBottom: spacing.md },
  checkItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  checkBox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  checkLabel: { fontSize: 12 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.sm },
  errorText: { fontSize: 12 },
  secBtn: { paddingVertical: 10, borderRadius: borderRadius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 },
});

export default TransactionModal;

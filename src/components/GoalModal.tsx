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
import { ConfirmDialog } from './ConfirmDialog';
import { KeyboardDoneAccessory } from './KeyboardDoneAccessory';
import { AppButton } from './AppButton';
import { AppInput } from './AppInput';
import { ModalBottomSheet } from './ModalBottomSheet';
import { useFinance } from '../contexts/FinanceContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  brDateToISO,
  formatCurrency,
  formatCurrencyInput,
  formatDateInputMask,
  isoToBRDate,
  isValidBRDate,
  numberToCurrencyInput,
  parseCurrencyInput,
} from '../utils';
import type { FinancialGoal } from '../models';
import type { FeatherIconName } from '../constants';

export interface GoalIconPreset {
  key: string;
  iconName: FeatherIconName;
  label: string;
  color: string;
  bgColor: string;
}

export const GOAL_ICON_PRESETS: readonly GoalIconPreset[] = [
  { key: 'shield', iconName: 'shield', label: 'Reserva', color: '#009FE3', bgColor: '#E0F4FC' },
  { key: 'send', iconName: 'send', label: 'Viagem', color: '#6366F1', bgColor: '#EEF2FF' },
  { key: 'monitor', iconName: 'monitor', label: 'Tecnologia', color: '#F97316', bgColor: '#FFF7ED' },
  { key: 'target', iconName: 'target', label: 'Meta', color: '#EC4899', bgColor: '#FDF2F8' },
  { key: 'book', iconName: 'book', label: 'Educação', color: '#16A34A', bgColor: '#F0FDF4' },
  { key: 'star', iconName: 'star', label: 'Outro', color: '#FDB913', bgColor: '#FEF8E7' },
];

export function getGoalPresetByIcon(iconKey: string): GoalIconPreset {
  return GOAL_ICON_PRESETS.find((item) => item.key === iconKey) ?? GOAL_ICON_PRESETS[0];
}

export interface GoalModalProps {
  visible: boolean;
  editingGoal: FinancialGoal | null;
  onClose: () => void;
}

export const GoalModal: React.FC<GoalModalProps> = ({ visible, editingGoal, onClose }) => {
  const { colors, isDark } = useTheme();
  const { addGoal, updateGoal, addGoalContribution, deleteGoal } = useFinance();
  const isEditing = Boolean(editingGoal);

  const [title, setTitle] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [currentInput, setCurrentInput] = useState('');
  const [contributionInput, setContributionInput] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selectedIconKey, setSelectedIconKey] = useState('shield');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setErrorMsg(null);
    setContributionInput('');
    setConfirmDeleteVisible(false);

    if (editingGoal) {
      setTitle(editingGoal.title);
      setTargetInput(numberToCurrencyInput(editingGoal.targetAmount));
      setCurrentInput(numberToCurrencyInput(editingGoal.currentAmount));
      setDeadline(isoToBRDate(editingGoal.deadline));
      const match = GOAL_ICON_PRESETS.find((p) => p.key === editingGoal.icon || p.iconName === editingGoal.icon);
      setSelectedIconKey(match ? match.key : 'shield');
    } else {
      setTitle('');
      setTargetInput('');
      setCurrentInput('');
      setDeadline('');
      setSelectedIconKey('target');
    }
  }, [visible, editingGoal]);

  const handleSaveGoal = async () => {
    setErrorMsg(null);
    const trimmedTitle = title.trim();
    const targetVal = parseCurrencyInput(targetInput);
    const currentVal = currentInput.trim() ? parseCurrencyInput(currentInput) : 0;

    if (!trimmedTitle) return setErrorMsg('Informe o nome da meta financeira.');
    if (targetVal <= 0) return setErrorMsg('Informe um valor alvo maior que R$ 0,00.');
    if (currentVal < 0) return setErrorMsg('O valor acumulado não pode ser negativo.');

    let isoDeadline: string | null | undefined;
    if (deadline.trim()) {
      if (!isValidBRDate(deadline.trim())) return setErrorMsg('Data limite inválida (DD/MM/AAAA).');
      isoDeadline = brDateToISO(deadline.trim());
    }

    const preset = getGoalPresetByIcon(selectedIconKey);
    setIsSaving(true);
    try {
      if (isEditing && editingGoal) {
        await updateGoal(editingGoal.id, {
          title: trimmedTitle,
          targetAmount: targetVal,
          currentAmount: currentVal,
          icon: preset.key,
          color: preset.color,
          deadline: isoDeadline ?? null,
        });
      } else {
        await addGoal({
          title: trimmedTitle,
          targetAmount: targetVal,
          currentAmount: currentVal,
          icon: preset.key,
          color: preset.color,
          deadline: isoDeadline ?? undefined,
          isDemoData: false,
        });
      }
      onClose();
    } catch {
      setErrorMsg('Não foi possível salvar a meta financeira.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddContribution = async () => {
    if (!editingGoal) return;
    const amount = parseCurrencyInput(contributionInput);
    if (amount <= 0) return setErrorMsg('Informe um valor de aporte maior que R$ 0,00.');
    setIsSaving(true);
    try {
      await addGoalContribution(editingGoal.id, amount);
      setContributionInput('');
      onClose();
    } catch {
      setErrorMsg('Não foi possível registrar o aporte.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!editingGoal) return;
    setConfirmDeleteVisible(false);
    setIsSaving(true);
    try {
      await deleteGoal(editingGoal.id);
      onClose();
    } catch {
      setErrorMsg('Não foi possível excluir a meta.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <ModalBottomSheet visible={visible} onClose={onClose} title={isEditing ? 'Editar Meta' : 'Nova Meta'} icon="target">
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: spacing.lg, gap: spacing.sm }}>
          {isEditing && editingGoal && (
            <View
              style={[
                styles.box,
                {
                  backgroundColor: isDark ? 'rgba(0, 159, 227, 0.12)' : colors.primaryLight,
                  borderColor: isDark ? 'rgba(56, 189, 248, 0.25)' : colors.borderLight,
                },
              ]}
            >
              <Text style={[styles.boxTitle, { color: isDark ? colors.primary : colors.primary }]}>
                Aporte Rápido
              </Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2, marginBottom: spacing.xs }}>
                Atual: <Text style={{ fontWeight: '700', color: colors.textPrimary }}>{formatCurrency(editingGoal.currentAmount)}</Text> de {formatCurrency(editingGoal.targetAmount)}
              </Text>
              <View style={styles.quickContributionRow}>
                <View style={styles.quickContributionInputWrapper}>
                  <AppInput
                    placeholder="0,00"
                    value={contributionInput}
                    onChangeText={(t) => {
                      if (errorMsg) setErrorMsg(null);
                      setContributionInput(formatCurrencyInput(t));
                    }}
                    keyboardType="numeric"
                    prefixText="R$"
                    accessibilityLabel="Valor do aporte rápido"
                  />
                </View>
                <AppButton
                  title="+ Aportar"
                  variant="primary"
                  tone="accent"
                  fullWidth={false}
                  loading={isSaving}
                  onPress={() => void handleAddContribution()}
                  style={styles.quickContributionBtn}
                />
              </View>
            </View>
          )}

          <AppInput label="Nome da Meta" placeholder="Ex: Reserva de Emergência" value={title} onChangeText={setTitle} />
          <AppInput label="Valor Alvo" placeholder="0,00" value={targetInput} onChangeText={(t) => setTargetInput(formatCurrencyInput(t))} keyboardType="numeric" prefixText="R$" />
          <AppInput label="Valor Já Acumulado" placeholder="0,00" value={currentInput} onChangeText={(t) => setCurrentInput(formatCurrencyInput(t))} keyboardType="numeric" prefixText="R$" />
          <AppInput label="Data Limite (opcional)" placeholder="DD/MM/AAAA" value={deadline} onChangeText={(t) => setDeadline(formatDateInputMask(t))} keyboardType="numeric" maxLength={10} />

          <Text style={{ fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, color: colors.textSecondary }}>Ícone</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm }}>
            {GOAL_ICON_PRESETS.map((p) => {
              const selected = selectedIconKey === p.key;
              const chipBg = selected
                ? isDark
                  ? 'rgba(56, 189, 248, 0.18)'
                  : p.bgColor
                : colors.surfaceSubtle;
              const chipBorder = selected
                ? isDark
                  ? colors.primary
                  : p.color
                : colors.borderLight;
              const iconColor = selected
                ? isDark
                  ? colors.primary
                  : p.color
                : colors.textSecondary;
              const textColor = selected
                ? isDark
                  ? colors.textPrimary
                  : colors.textPrimary
                : colors.textSecondary;

              return (
                <Pressable
                  key={p.key}
                  onPress={() => setSelectedIconKey(p.key)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Ícone ${p.label}`}
                  style={[
                    styles.iconChip,
                    {
                      backgroundColor: chipBg,
                      borderColor: chipBorder,
                    },
                  ]}
                >
                  <Feather name={p.iconName} size={16} color={iconColor} />
                  <Text
                    style={{
                      fontSize: 11,
                      color: textColor,
                      fontFamily: selected ? typography.fontFamily.bold : typography.fontFamily.regular,
                      fontWeight: selected ? '700' : '400',
                    }}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {errorMsg && (
            <View style={[styles.errorBox, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg }]}>
              <Feather name="alert-circle" size={14} color={colors.expense} />
              <Text style={{ fontSize: 12, color: colors.expense }}>{errorMsg}</Text>
            </View>
          )}

          <AppButton title={isSaving ? 'Salvando...' : 'Salvar Meta'} loading={isSaving} onPress={() => void handleSaveGoal()} />

          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
            {isEditing && (
              <Pressable
                onPress={() => setConfirmDeleteVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Excluir meta"
                style={[
                  styles.btnSec,
                  {
                    backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : colors.expenseBg,
                    paddingHorizontal: spacing.md,
                  },
                ]}
              >
                <Feather name="trash-2" size={14} color={colors.expense} />
                <Text style={{ fontSize: 13, color: colors.expense, fontWeight: '700' }}>Excluir</Text>
              </Pressable>
            )}
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Cancelar edição da meta"
              style={[
                styles.btnSec,
                {
                  flex: 1,
                  backgroundColor: colors.surfaceSubtle,
                  borderColor: colors.borderLight,
                  borderWidth: 1,
                },
              ]}
            >
              <Text style={{ fontSize: 13, color: colors.textSecondary }}>Cancelar</Text>
            </Pressable>
          </View>
        </ScrollView>
      </ModalBottomSheet>

      <ConfirmDialog
        visible={confirmDeleteVisible}
        title="Excluir Meta?"
        description="Esta ação removerá esta meta financeira do seu planejamento."
        confirmLabel="Sim, Excluir"
        onCancel={() => setConfirmDeleteVisible(false)}
        onConfirm={() => void handleDelete()}
      />

      <KeyboardDoneAccessory />
    </>
  );
};

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  boxTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  quickContributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  quickContributionInputWrapper: {
    flex: 1,
  },
  quickContributionBtn: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  btnSec: {
    minHeight: 44,
    paddingVertical: 10,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
});

export default GoalModal;

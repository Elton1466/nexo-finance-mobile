import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { borderRadius, spacing, typography } from '../../theme';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { formatCurrencyInput } from '../../utils/currency';

export interface GlobalLimitModalProps {
  visible: boolean;
  onClose: () => void;
  value: string;
  onChangeValue: (val: string) => void;
  error?: string | null;
  loading: boolean;
  onSave: () => Promise<void>;
  colors: ThemeColors;
}

export const GlobalLimitModal: React.FC<GlobalLimitModalProps> = ({
  visible,
  onClose,
  value,
  onChangeValue,
  error,
  loading,
  onSave,
  colors,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.alertBackdrop}>
        <View style={[styles.alertDialog, { backgroundColor: colors.surface }]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar edição de meta mensal"
            style={[
              styles.alertCloseBtn,
              { backgroundColor: colors.surfaceSubtle },
            ]}
          >
            <Feather name="x" size={18} color={colors.textSecondary} />
          </Pressable>

          <Text style={[styles.alertTitle, { color: colors.textPrimary }]}>
            Editar Meta Mensal Global
          </Text>
          <Text style={[styles.alertMessage, { color: colors.textSecondary }]}>
            Defina o teto total de gastos planejados para o mês.
          </Text>

          <View style={styles.globalLimitInputWrap}>
            <AppInput
              label="Meta mensal (R$)"
              placeholder="0,00"
              value={value}
              onChangeText={(txt) => onChangeValue(formatCurrencyInput(txt))}
              keyboardType="numeric"
              prefixText="R$"
              errorMessage={error ?? undefined}
            />
          </View>

          <View style={styles.alertButtonsRow}>
            <View style={styles.alertBtnCol}>
              <AppButton title="Cancelar" variant="outline" onPress={onClose} />
            </View>
            <View style={styles.alertBtnCol}>
              <AppButton
                title="Salvar"
                tone="accent"
                loading={loading}
                onPress={() => void onSave()}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  alertBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  alertDialog: {
    width: '100%',
    maxWidth: 440,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  alertCloseBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  alertMessage: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  globalLimitInputWrap: {
    width: '100%',
    marginBottom: spacing.md,
  },
  alertButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
  },
  alertBtnCol: {
    flex: 1,
  },
});


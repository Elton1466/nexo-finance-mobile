import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  borderRadius,
  colors as defaultColors,
  spacing,
  typography,
} from '../../../theme';
import { AppButton, AppInput } from '../../../components';
import { formatCurrencyInput } from '../../../utils';
import type { ThemeColors } from '../../../theme';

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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.alertBackdrop}>
        <View style={[styles.alertDialog, { backgroundColor: colors.surface }]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar edição de meta mensal"
            style={[styles.alertCloseBtn, { backgroundColor: colors.surfaceSubtle }]}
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
    backgroundColor: defaultColors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  alertDialog: {
    width: '100%',
    maxWidth: 380,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
  },
  alertCloseBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  alertMessage: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  globalLimitInputWrap: {
    width: '100%',
    marginBottom: spacing.lg,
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

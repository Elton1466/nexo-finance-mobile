import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../../theme';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { formatCurrencyInput } from '../../utils/currency';
import { styles } from './PlanningScreen.styles';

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

import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, spacing, typography } from '../../theme';
import { AppButton } from '../../components/AppButton';
import { AppCard } from '../../components/AppCard';
import { AppInput } from '../../components/AppInput';
import { KeyboardDoneAccessory } from '../../components/KeyboardDoneAccessory';
import { UserInitialsAvatar } from '../../components/UserInitialsAvatar';
import {
  formatCurrencyInput,
  formatDateInputMask,
  formatPhoneInputMask,
  isValidBRDate,
  isValidBRPhone,
  isValidEmail,
  numberToCurrencyInput,
  parseCurrencyInput,
} from '../../utils';
import type { RootStackScreenProps } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';

type Props = RootStackScreenProps<'ProfileEdit'>;

export const ProfileEditScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors: themeColors, isDark } = useTheme();
  const { user, updateUserProfile, resetPassword, updateMonthlyLimit } = useAuth();
  const { triggerSuccessFeedback } = useFinance();

  const [name, setName] = useState(user?.name ?? 'Usuário');
  const [email, setEmail] = useState(user?.email ?? '');
  const [birthDate, setBirthDate] = useState(user?.birthDate ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [monthlyLimit, setMonthlyLimit] = useState(user?.monthlyGlobalLimit ? numberToCurrencyInput(user.monthlyGlobalLimit) : '3.000,00');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      if (user.birthDate) setBirthDate(user.birthDate);
      if (user.phone) setPhone(user.phone);
      if (user.monthlyGlobalLimit != null) setMonthlyLimit(numberToCurrencyInput(user.monthlyGlobalLimit));
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setErrorMessage(null);
    if (name.trim().length < 2) return setErrorMessage('Informe seu nome completo (mínimo 2 caracteres).');
    if (!isValidEmail(email.trim())) return setErrorMessage('Informe um e-mail válido.');
    if (birthDate.trim() && !isValidBRDate(birthDate.trim())) return setErrorMessage('Data de nascimento inválida (DD/MM/AAAA).');
    if (phone.trim() && !isValidBRPhone(phone.trim())) return setErrorMessage('Telefone com DDD inválido.');

    setIsSaving(true);
    try {
      await updateUserProfile({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        birthDate: birthDate.trim() || null,
        phone: phone.trim() || null,
      });

      const parsedLimit = parseCurrencyInput(monthlyLimit);
      if (parsedLimit > 0) await updateMonthlyLimit(parsedLimit);

      if (newPassword.trim()) {
        if (newPassword.trim().length < 6) {
          setErrorMessage('A nova senha deve ter pelo menos 6 caracteres.');
          return;
        }
        if (newPassword !== confirmPassword) {
          setErrorMessage('As senhas digitadas não coincidem.');
          return;
        }
        await resetPassword(email.trim().toLowerCase(), newPassword.trim());
      }

      triggerSuccessFeedback('Perfil atualizado com sucesso!');
      navigation.goBack();
    } catch {
      setErrorMessage('Não foi possível salvar as alterações.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: themeColors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.headerBar, { paddingTop: insets.top + 10, backgroundColor: themeColors.headerBg }]}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.backBtn}>
            <Feather name="arrow-left" size={20} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Editar Perfil</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Avatar Destaque */}
          <View style={styles.avatarCenter}>
            <UserInitialsAvatar name={name} avatarUri={user?.avatarUri} size={64} />
            <Text style={[styles.avatarSubtitle, { color: themeColors.textSecondary }]}>{email}</Text>
          </View>

          <AppCard style={{ padding: spacing.lg }}>
            <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Informações Pessoais</Text>
            {errorMessage && (
              <View style={[styles.errorBox, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : themeColors.expenseBg }]}>
                <Feather name="alert-circle" size={14} color={themeColors.expense} />
                <Text style={{ fontSize: 12, color: themeColors.expense }}>{errorMessage}</Text>
              </View>
            )}

            <View style={{ gap: spacing.xs, marginTop: spacing.xs }}>
              <AppInput label="Nome Completo" value={name} onChangeText={setName} leftIcon="user" />
              <AppInput label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" leftIcon="mail" />
              <AppInput label="Data de Nascimento" value={birthDate} onChangeText={(t) => setBirthDate(formatDateInputMask(t))} keyboardType="numeric" maxLength={10} leftIcon="calendar" />
              <AppInput label="Telefone / Celular" value={phone} onChangeText={(t) => setPhone(formatPhoneInputMask(t))} keyboardType="phone-pad" maxLength={15} leftIcon="phone" />
              <AppInput label="Teto Mensal Global" value={monthlyLimit} onChangeText={(t) => setMonthlyLimit(formatCurrencyInput(t))} keyboardType="numeric" prefixText="R$" />
            </View>
          </AppCard>

          <AppCard style={{ padding: spacing.lg, marginTop: spacing.md }}>
            <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Alterar Senha (opcional)</Text>
            <View style={{ gap: spacing.xs, marginTop: spacing.xs }}>
              <AppInput label="Nova Senha" placeholder="Deixe em branco para manter" value={newPassword} onChangeText={setNewPassword} isPassword autoCapitalize="none" leftIcon="lock" />
              <AppInput label="Confirmar Nova Senha" placeholder="Repita a nova senha" value={confirmPassword} onChangeText={setConfirmPassword} isPassword autoCapitalize="none" leftIcon="check" />
            </View>
          </AppCard>

          <View style={{ marginTop: spacing.md }}>
            <AppButton title={isSaving ? 'Salvando...' : 'Salvar Alterações'} loading={isSaving} onPress={() => void handleSaveProfile()} tone="accent" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <KeyboardDoneAccessory />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700', color: '#FFFFFF' },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  avatarCenter: { alignItems: 'center', marginBottom: spacing.md },
  avatarSubtitle: { fontSize: typography.fontSize.xs, marginTop: spacing.xs },
  cardTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginBottom: spacing.xs },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.sm },
});

export default ProfileEditScreen;

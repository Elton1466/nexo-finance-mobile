import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { borderRadius, spacing, typography } from '../../theme';
import { AppButton } from '../../components/AppButton';
import { AppCard } from '../../components/AppCard';
import { AppInput } from '../../components/AppInput';
import { KeyboardDoneAccessory } from '../../components/KeyboardDoneAccessory';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  formatDateInputMask,
  formatPhoneInputMask,
  isRequired,
  isValidBRDate,
  isValidBRPhone,
  validateEmailField,
  validatePasswordField,
} from '../../utils';
import type { AuthStackScreenProps } from '../../types/navigation';

type Props = AuthStackScreenProps<'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  const { colors: themeColors, isDark } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [nameError, setNameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [birthDateError, setBirthDateError] = useState<string | undefined>();
  const [phoneError, setPhoneError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | undefined>();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    setGeneralError(null);
    const nErr = !isRequired(name) ? 'Informe seu nome.' : name.trim().length < 2 ? 'Mínimo de 2 caracteres.' : undefined;
    const eErr = validateEmailField(email);
    const bErr = !isRequired(birthDate) ? 'Informe a data de nascimento.' : !isValidBRDate(birthDate) ? 'Data inválida (DD/MM/AAAA).' : undefined;
    const phErr = !isRequired(phone) ? 'Informe seu telefone.' : !isValidBRPhone(phone) ? 'Telefone com DDD inválido.' : undefined;
    const pErr = validatePasswordField(password, 6);
    const cErr = !isRequired(confirmPassword) ? 'Confirme a senha.' : confirmPassword.trim() !== password.trim() ? 'As senhas não coincidem.' : undefined;

    setNameError(nErr);
    setEmailError(eErr);
    setBirthDateError(bErr);
    setPhoneError(phErr);
    setPasswordError(pErr);
    setConfirmPasswordError(cErr);

    if (nErr || eErr || bErr || phErr || pErr || cErr) return;

    setIsSubmitting(true);
    try {
      const result = await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        birthDate: birthDate.trim(),
        phone: phone.trim(),
      });
      if (!result.success) setGeneralError(result.error ?? 'Erro ao criar conta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header com Voltar */}
        <View style={[styles.headerBar, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={[styles.backBtn, { backgroundColor: themeColors.surfaceSubtle }]}>
            <Feather name="arrow-left" size={18} color={themeColors.textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: themeColors.textPrimary }]}>Criar Conta</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppCard style={styles.formCard}>
            <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Seja bem-vindo ao Nexo</Text>
            <Text style={[styles.leadText, { color: themeColors.textSecondary }]}>
              Preencha os dados abaixo para iniciar sua gestão financeira inteligente.
            </Text>

            {generalError ? (
              <View style={[styles.errorBanner, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.18)' : themeColors.expenseBg }]}>
                <Feather name="alert-circle" size={16} color={themeColors.expense} />
                <Text style={[styles.errorBannerText, { color: themeColors.expense }]}>{generalError}</Text>
              </View>
            ) : null}

            <View style={{ gap: spacing.xs, marginTop: spacing.xs }}>
              <AppInput label="Nome Completo" placeholder="Seu nome" value={name} onChangeText={(t) => { setName(t); setNameError(undefined); }} leftIcon="user" errorMessage={nameError} />
              <AppInput label="E-mail" placeholder="seu@email.com" value={email} onChangeText={(t) => { setEmail(t); setEmailError(undefined); }} keyboardType="email-address" autoCapitalize="none" leftIcon="mail" errorMessage={emailError} />
              <AppInput label="Data de Nascimento" placeholder="DD/MM/AAAA" value={birthDate} onChangeText={(t) => { setBirthDate(formatDateInputMask(t)); setBirthDateError(undefined); }} keyboardType="numeric" maxLength={10} leftIcon="calendar" errorMessage={birthDateError} />
              <AppInput label="Telefone / Celular" placeholder="(11) 98765-4321" value={phone} onChangeText={(t) => { setPhone(formatPhoneInputMask(t)); setPhoneError(undefined); }} keyboardType="phone-pad" maxLength={15} leftIcon="phone" errorMessage={phoneError} />
              <AppInput label="Senha" placeholder="Mínimo 6 caracteres" value={password} onChangeText={(t) => { setPassword(t); setPasswordError(undefined); }} isPassword autoCapitalize="none" leftIcon="lock" errorMessage={passwordError} />
              <AppInput label="Confirmar Senha" placeholder="Repita a senha" value={confirmPassword} onChangeText={(t) => { setConfirmPassword(t); setConfirmPasswordError(undefined); }} isPassword autoCapitalize="none" leftIcon="check" errorMessage={confirmPasswordError} />

              <View style={{ marginTop: spacing.sm }}>
                <AppButton title={isSubmitting ? 'Cadastrando...' : 'Criar Conta'} loading={isSubmitting} onPress={() => void handleRegister()} tone="accent" />
              </View>
            </View>
          </AppCard>

          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: themeColors.textSecondary }]}>Já tem uma conta? </Text>
            <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
              <Text style={[styles.footerLink, { color: themeColors.accent }]}>Fazer login</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <KeyboardDoneAccessory />
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  headerBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  scrollContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  formCard: { padding: spacing.lg },
  cardTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginBottom: 4 },
  leadText: { fontSize: typography.fontSize.xs, marginBottom: spacing.md },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.sm },
  errorBannerText: { fontSize: 12, flex: 1 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.md },
  footerText: { fontSize: typography.fontSize.xs },
  footerLink: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
});

export default RegisterScreen;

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

  // Fluxo progressivo em 2 passos para reduzir atrito e abandono (CRO)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // Passo 1: Informações essenciais
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Passo 2: Informações de perfil (opcionais)
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');

  // Estados de erro
  const [nameError, setNameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | undefined>();
  const [birthDateError, setBirthDateError] = useState<string | undefined>();
  const [phoneError, setPhoneError] = useState<string | undefined>();
  const [generalError, setGeneralError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateStep1 = (): boolean => {
    setGeneralError(null);
    const nErr = !isRequired(name) ? 'Informe seu nome.' : name.trim().length < 2 ? 'Mínimo de 2 caracteres.' : undefined;
    const eErr = validateEmailField(email);
    const pErr = validatePasswordField(password, 6);
    const cErr = !isRequired(confirmPassword) ? 'Confirme a senha.' : confirmPassword.trim() !== password.trim() ? 'As senhas não coincidem.' : undefined;

    setNameError(nErr);
    setEmailError(eErr);
    setPasswordError(pErr);
    setConfirmPasswordError(cErr);

    return !(nErr || eErr || pErr || cErr);
  };

  const validateStep2 = (): boolean => {
    setGeneralError(null);
    let bErr: string | undefined;
    let phErr: string | undefined;

    if (birthDate.trim().length > 0 && !isValidBRDate(birthDate)) {
      bErr = 'Data inválida (DD/MM/AAAA).';
    }

    if (phone.trim().length > 0 && !isValidBRPhone(phone)) {
      phErr = 'Telefone com DDD inválido.';
    }

    setBirthDateError(bErr);
    setPhoneError(phErr);

    return !(bErr || phErr);
  };

  const handleAdvanceStep = () => {
    if (validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleRegister = async (skipOptional: boolean = false) => {
    if (!validateStep1()) {
      setCurrentStep(1);
      return;
    }

    if (!skipOptional && !validateStep2()) {
      return;
    }

    setIsSubmitting(true);
    setGeneralError(null);
    try {
      const result = await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        birthDate: skipOptional ? undefined : birthDate.trim() || undefined,
        phone: skipOptional ? undefined : phone.trim() || undefined,
      });

      if (!result.success) {
        setGeneralError(result.error ?? 'Erro ao criar conta.');
      }
    } catch {
      setGeneralError('Ocorreu um erro ao realizar o cadastro. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    } else {
      navigation.goBack();
    }
  };

  const firstName = name.trim().split(' ')[0] || 'você';

  return (
    <View style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header com Voltar e Indicador de Progresso */}
        <View style={[styles.headerBar, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={handleBack} hitSlop={8} style={[styles.backBtn, { backgroundColor: themeColors.surfaceSubtle }]}>
            <Feather name="arrow-left" size={18} color={themeColors.textPrimary} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: themeColors.textPrimary }]}>Criar Conta</Text>
            <Text style={[styles.headerStepText, { color: themeColors.textSecondary }]}>
              Passo {currentStep} de 2
            </Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        {/* Barra de Progresso Visual (Gamificação e Redução de Ansiedade) */}
        <View style={styles.progressBarRow}>
          <View style={[styles.progressTrack, { backgroundColor: themeColors.borderLight }]}>
            <View
              style={[
                styles.progressBarFill,
                {
                  backgroundColor: themeColors.accent,
                  width: currentStep === 1 ? '50%' : '100%',
                },
              ]}
            />
          </View>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppCard style={styles.formCard}>
            {/* Mensagem de Erro Geral */}
            {generalError ? (
              <View style={[styles.errorBanner, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.18)' : themeColors.expenseBg }]}>
                <Feather name="alert-circle" size={16} color={themeColors.expense} />
                <Text style={[styles.errorBannerText, { color: themeColors.expense }]}>{generalError}</Text>
              </View>
            ) : null}

            {/* ──────── PASSO 1: DADOS ESSENCIAIS (CRO) ──────── */}
            {currentStep === 1 && (
              <>
                <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Seja bem-vindo ao Nexo</Text>
                <Text style={[styles.leadText, { color: themeColors.textSecondary }]}>
                  Leva menos de 1 minuto para iniciar seu planejamento financeiro inteligente.
                </Text>

                <View style={{ gap: spacing.xs, marginTop: spacing.xs }}>
                  <AppInput
                    label="Nome Completo"
                    placeholder="Como prefere ser chamado"
                    value={name}
                    onChangeText={(t) => { setName(t); setNameError(undefined); setGeneralError(null); }}
                    leftIcon="user"
                    errorMessage={nameError}
                  />

                  <AppInput
                    label="E-mail"
                    placeholder="seu@email.com"
                    value={email}
                    onChangeText={(t) => { setEmail(t); setEmailError(undefined); setGeneralError(null); }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    leftIcon="mail"
                    errorMessage={emailError}
                  />

                  <AppInput
                    label="Senha"
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChangeText={(t) => { setPassword(t); setPasswordError(undefined); setGeneralError(null); }}
                    isPassword
                    autoCapitalize="none"
                    leftIcon="lock"
                    errorMessage={passwordError}
                  />

                  <AppInput
                    label="Confirmar Senha"
                    placeholder="Repita sua senha"
                    value={confirmPassword}
                    onChangeText={(t) => { setConfirmPassword(t); setConfirmPasswordError(undefined); setGeneralError(null); }}
                    isPassword
                    autoCapitalize="none"
                    leftIcon="check"
                    errorMessage={confirmPasswordError}
                  />

                  <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
                    <AppButton
                      title="Continuar (Passo 1 de 2) →"
                      onPress={handleAdvanceStep}
                      tone="accent"
                    />

                    {/* Atalho de Conclusão Imediata (Zero Friction para quem quer começar rápido) */}
                    <Pressable
                      onPress={() => void handleRegister(true)}
                      disabled={isSubmitting}
                      style={styles.directSubmitBtn}
                      hitSlop={8}
                    >
                      <Text style={[styles.directSubmitText, { color: themeColors.accent }]}>
                        Ou pular dados opcionais e criar conta direto
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </>
            )}

            {/* ──────── PASSO 2: PERSONALIZAÇÃO OPCIONAL (SEM ATRITO) ──────── */}
            {currentStep === 2 && (
              <>
                <View style={styles.step2HeaderRow}>
                  <View style={[styles.step2Badge, { backgroundColor: themeColors.brandTurquoiseLight }]}>
                    <Feather name="check" size={14} color={themeColors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>
                      Quase pronto, {firstName}!
                    </Text>
                    <Text style={[styles.leadText, { color: themeColors.textSecondary, marginBottom: 0 }]}>
                      Preencha os dados de recuperação ou pule para começar imediatamente.
                    </Text>
                  </View>
                </View>

                <View style={{ gap: spacing.xs, marginTop: spacing.md }}>
                  <AppInput
                    label="Data de Nascimento (Opcional)"
                    placeholder="DD/MM/AAAA"
                    value={birthDate}
                    onChangeText={(t) => { setBirthDate(formatDateInputMask(t)); setBirthDateError(undefined); }}
                    keyboardType="numeric"
                    maxLength={10}
                    leftIcon="calendar"
                    errorMessage={birthDateError}
                  />

                  <AppInput
                    label="Telefone / Celular (Opcional)"
                    placeholder="(11) 98765-4321"
                    value={phone}
                    onChangeText={(t) => { setPhone(formatPhoneInputMask(t)); setPhoneError(undefined); }}
                    keyboardType="phone-pad"
                    maxLength={15}
                    leftIcon="phone"
                    errorMessage={phoneError}
                  />

                  {/* CTA Principal de Alta Conversão */}
                  <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
                    <AppButton
                      title={isSubmitting ? 'Iniciando sua conta...' : 'Começar meu controle financeiro grátis'}
                      loading={isSubmitting}
                      onPress={() => void handleRegister(false)}
                      tone="accent"
                    />

                    {/* Botão de Pular */}
                    <Pressable
                      onPress={() => void handleRegister(true)}
                      disabled={isSubmitting}
                      style={[
                        styles.skipBtn,
                        { borderColor: themeColors.borderLight, backgroundColor: themeColors.surfaceSubtle },
                      ]}
                      hitSlop={8}
                    >
                      <Text style={[styles.skipBtnText, { color: themeColors.textSecondary }]}>
                        Pular e concluir cadastro agora
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </>
            )}
          </AppCard>

          {/* Link para Fazer Login */}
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
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { alignItems: 'center' },
  headerTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  headerStepText: { fontSize: 11, fontFamily: typography.fontFamily.medium, marginTop: 1 },
  progressBarRow: { paddingHorizontal: spacing.lg, marginBottom: spacing.xs },
  progressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 2 },
  scrollContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs },
  formCard: { padding: spacing.lg },
  cardTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginBottom: 4 },
  leadText: { fontSize: typography.fontSize.xs, marginBottom: spacing.md, lineHeight: 18 },
  step2HeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.xs },
  step2Badge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.sm },
  errorBannerText: { fontSize: 12, flex: 1 },
  directSubmitBtn: { alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  directSubmitText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, textAlign: 'center' },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    marginTop: 2,
    minHeight: 44,
  },
  skipBtnText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.md, marginBottom: spacing.sm },
  footerText: { fontSize: typography.fontSize.xs },
  footerLink: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
});

export default RegisterScreen;

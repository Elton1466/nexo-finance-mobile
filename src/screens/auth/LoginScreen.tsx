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
import { NexoLogo } from '../../components/NexoLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { validateEmailField, validatePasswordField } from '../../utils';
import type { AuthStackScreenProps } from '../../types/navigation';

type Props = AuthStackScreenProps<'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const { colors: themeColors, isDark } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setGeneralError(null);
    const emailErr = validateEmailField(email);
    const passErr = validatePasswordField(password);
    if (emailErr || passErr) {
      setEmailError(emailErr);
      setPasswordError(passErr);
      return;
    }
    setIsLoading(true);
    try {
      const result = await signIn(email.trim(), password);
      if (!result.success) {
        setGeneralError(result.error ?? 'Não foi possível entrar. Verifique suas credenciais.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('teste@email.com');
    setPassword('123456');
    setEmailError(undefined);
    setPasswordError(undefined);
    setGeneralError(null);
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Branding */}
          <View style={styles.brandSection}>
            <NexoLogo variant="full" width={180} height={50} />
            <Text style={[styles.brandTagline, { color: themeColors.textSecondary }]}>Controle Financeiro Pessoal</Text>
          </View>

          <AppCard style={styles.formCard}>
            <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Acesse sua conta</Text>
            <Text style={[styles.leadText, { color: themeColors.textSecondary }]}>
              Entre para acompanhar suas receitas, despesas e metas financeiras.
            </Text>

            {generalError ? (
              <View style={[styles.errorBanner, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.18)' : themeColors.expenseBg }]}>
                <Feather name="alert-circle" size={16} color={themeColors.expense} />
                <Text style={[styles.errorBannerText, { color: themeColors.expense }]}>{generalError}</Text>
              </View>
            ) : null}

            <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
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
                placeholder="••••••••"
                value={password}
                onChangeText={(t) => { setPassword(t); setPasswordError(undefined); setGeneralError(null); }}
                isPassword
                autoCapitalize="none"
                leftIcon="lock"
                errorMessage={passwordError}
              />

              <View style={styles.forgotPasswordRow}>
                <Pressable
                  onPress={() => navigation.navigate('ForgotPassword', { initialEmail: email.trim() || undefined })}
                  hitSlop={8}
                >
                  <Text style={[styles.forgotPasswordText, { color: themeColors.accent }]}>Esqueci minha senha</Text>
                </Pressable>
              </View>

              <AppButton
                title={isLoading ? 'Entrando...' : 'Entrar'}
                loading={isLoading}
                onPress={() => void handleLogin()}
                tone="accent"
              />

              {/* Botão de Preenchimento Rápido Conta Teste */}
              <Pressable onPress={handleFillDemo} style={[styles.demoBtn, { borderColor: themeColors.borderLight, backgroundColor: themeColors.surfaceSubtle }]}>
                <Feather name="zap" size={13} color={themeColors.accent} />
                <Text style={[styles.demoBtnText, { color: themeColors.textSecondary }]}>Preencher conta demo (teste@email.com)</Text>
              </Pressable>
            </View>
          </AppCard>

          {/* Cadastro Link */}
          <View style={styles.footerRow}>
            <Text style={[styles.footerText, { color: themeColors.textSecondary }]}>Ainda não tem conta? </Text>
            <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
              <Text style={[styles.footerLink, { color: themeColors.accent }]}>Cadastre-se grátis</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.lg, justifyContent: 'center' },
  brandSection: { alignItems: 'center', marginBottom: spacing.lg },
  brandTagline: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, marginTop: spacing.xs },
  formCard: { padding: spacing.lg },
  cardTitle: { fontSize: typography.fontSize.lg, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginBottom: 4 },
  leadText: { fontSize: typography.fontSize.xs, marginBottom: spacing.md },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.sm },
  errorBannerText: { fontSize: 12, flex: 1 },
  forgotPasswordRow: { alignItems: 'flex-end', marginBottom: spacing.xs },
  forgotPasswordText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  demoBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, borderRadius: borderRadius.sm, borderWidth: 1, marginTop: spacing.xs },
  demoBtnText: { fontSize: 11, fontFamily: typography.fontFamily.medium },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  footerText: { fontSize: typography.fontSize.xs },
  footerLink: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
});

export default LoginScreen;

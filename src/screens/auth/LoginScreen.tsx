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
import { DEMO_USER_CREDENTIALS, runDatabaseSeed } from '../../data/seed';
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
  const [isDemoLoading, setIsDemoLoading] = useState(false);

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

  const handleAccessDemo = async () => {
    const demoEmail = DEMO_USER_CREDENTIALS.email;
    const demoPassword = DEMO_USER_CREDENTIALS.password;
    setEmail(demoEmail);
    setPassword(demoPassword);
    setEmailError(undefined);
    setPasswordError(undefined);
    setGeneralError(null);
    setIsDemoLoading(true);
    try {
      await runDatabaseSeed();
      const result = await signIn(demoEmail, demoPassword);
      if (!result.success) {
        setGeneralError(result.error ?? 'Não foi possível acessar a conta de demonstração.');
      }
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Branding & Tagline de Alto Impacto */}
          <View style={styles.brandSection}>
            <NexoLogo variant="full" width={160} height={140} forceTheme={isDark ? 'dark' : 'light'} />
            <Text style={[styles.brandTagline, { color: themeColors.textPrimary }]}>
              Retome o controle da sua vida financeira em segundos.
            </Text>
          </View>

          {/* Destaque do Atalho de Demonstração (Padronizado com Superfície Escura) */}
          <AppCard style={styles.demoCard}>
            <View style={styles.demoCardHeader}>
              <View
                style={[
                  styles.demoBadge,
                  {
                    backgroundColor: isDark ? 'rgba(0, 159, 227, 0.20)' : themeColors.brandTurquoiseLight,
                  },
                ]}
              >
                <Feather name="zap" size={12} color={themeColors.accent} />
                <Text style={[styles.demoBadgeText, { color: themeColors.accent }]}>TESTE SEM COMPROMISSO</Text>
              </View>
            </View>

            <Text style={[styles.demoPromptText, { color: themeColors.textPrimary }]}>
              Quer conhecer o Nexo na prática agora?
            </Text>
            <Text style={[styles.demoSubText, { color: themeColors.textSecondary }]}>
              Acesse a conta de demonstração com saldo, gráficos e transações reais pré-carregadas.
            </Text>

            <Pressable
              onPress={() => void handleAccessDemo()}
              disabled={isLoading || isDemoLoading}
              style={({ pressed }) => [
                styles.demoActionBtn,
                { backgroundColor: themeColors.accent },
                pressed && { opacity: 0.85 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Acessar conta demo instantânea"
            >
              <Feather name={isDemoLoading ? 'loader' : 'play-circle'} size={16} color="#FFFFFF" />
              <Text style={styles.demoActionBtnText}>
                {isDemoLoading ? 'Acessando conta demo...' : 'Acessar Conta Demo Instantânea'}
              </Text>
            </Pressable>
          </AppCard>

          {/* Divisor Visual de Métodos de Entrada */}
          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: themeColors.borderLight }]} />
            <Text style={[styles.dividerText, { color: themeColors.textSecondary }]}>ou acesse com seu e-mail</Text>
            <View style={[styles.dividerLine, { backgroundColor: themeColors.borderLight }]} />
          </View>

          {/* Formulário de Acesso Principal */}
          <AppCard style={styles.formCard}>
            <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Acesse sua conta</Text>
            <Text style={[styles.leadText, { color: themeColors.textSecondary }]}>
              Entre para gerenciar suas receitas, despesas e metas financeiras.
            </Text>

            {generalError ? (
              <View style={[styles.errorBanner, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.18)' : themeColors.expenseBg }]}>
                <Feather name="alert-circle" size={16} color={themeColors.expense} />
                <Text style={[styles.errorBannerText, { color: themeColors.expense }]}>{generalError}</Text>
              </View>
            ) : null}

            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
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
                title={isLoading ? 'Entrando...' : 'Entrar na minha conta'}
                loading={isLoading}
                onPress={() => void handleLogin()}
                tone="accent"
              />

              {/* Micro-texto de Segurança e Privacidade */}
              <View style={styles.trustRow}>
                <Feather name="shield" size={12} color={themeColors.textSecondary} />
                <Text style={[styles.trustText, { color: themeColors.textSecondary }]}>
                  Conexão segura com criptografia ponta a ponta.
                </Text>
              </View>
            </View>
          </AppCard>

          {/* Cadastro Link (CRO) */}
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
  brandSection: { alignItems: 'center', marginBottom: spacing.md },
  brandTagline: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    textAlign: 'center',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    lineHeight: 20,
  },
  demoCard: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  demoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
  },
  demoBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  demoPromptText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    marginBottom: 2,
  },
  demoSubText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  demoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    minHeight: 44,
  },
  demoActionBtnText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
  },
  formCard: { padding: spacing.lg },
  cardTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700', marginBottom: 4 },
  leadText: { fontSize: typography.fontSize.xs, marginBottom: spacing.md },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.sm },
  errorBannerText: { fontSize: 12, flex: 1 },
  forgotPasswordRow: { alignItems: 'flex-end', marginBottom: spacing.xs },
  forgotPasswordText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.xs,
  },
  trustText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
  },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.md, marginBottom: spacing.sm },
  footerText: { fontSize: typography.fontSize.xs },
  footerLink: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
});

export default LoginScreen;

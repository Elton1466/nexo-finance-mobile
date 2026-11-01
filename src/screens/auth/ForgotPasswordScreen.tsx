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
import { isRequired, validateEmailField, validatePasswordField } from '../../utils';
import type { AuthStackScreenProps } from '../../types/navigation';

type Props = AuthStackScreenProps<'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { resetPassword } = useAuth();
  const { colors: themeColors, isDark } = useTheme();

  const [email, setEmail] = useState(route.params?.initialEmail ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [emailError, setEmailError] = useState<string | undefined>();
  const [newPasswordError, setNewPasswordError] = useState<string | undefined>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | undefined>();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    setGeneralError(null);
    const eErr = validateEmailField(email);
    const pErr = validatePasswordField(newPassword, 6);
    const cErr = !isRequired(confirmPassword) ? 'Confirme a nova senha.' : confirmPassword.trim() !== newPassword.trim() ? 'As senhas não coincidem.' : undefined;

    setEmailError(eErr);
    setNewPasswordError(pErr);
    setConfirmPasswordError(cErr);
    if (eErr || pErr || cErr) return;

    setIsSubmitting(true);
    try {
      const result = await resetPassword(email, newPassword);
      if (!result.success) {
        setGeneralError(result.error ?? 'Não foi possível redefinir a senha para este e-mail.');
        return;
      }
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.headerBar, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={[styles.backBtn, { backgroundColor: themeColors.surfaceSubtle }]}>
            <Feather name="arrow-left" size={18} color={themeColors.textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: themeColors.textPrimary }]}>Recuperar Senha</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppCard style={styles.formCard}>
            {submitted ? (
              <View style={{ alignItems: 'center', paddingVertical: spacing.md, gap: spacing.sm }}>
                <View style={[styles.successIconCircle, { backgroundColor: themeColors.incomeBg }]}>
                  <Feather name="check" size={28} color={themeColors.income} />
                </View>
                <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Senha redefinida!</Text>
                <Text style={[styles.leadText, { textAlign: 'center', color: themeColors.textSecondary }]}>
                  Sua nova senha foi atualizada com sucesso no banco de dados local.
                </Text>
                <View style={{ width: '100%', marginTop: spacing.sm }}>
                  <AppButton title="Fazer Login" onPress={() => navigation.navigate('Login')} tone="accent" />
                </View>
              </View>
            ) : (
              <>
                <Text style={[styles.cardTitle, { color: themeColors.textPrimary }]}>Redefinição de Senha</Text>
                <Text style={[styles.leadText, { color: themeColors.textSecondary }]}>
                  Informe seu e-mail cadastrado e a nova senha para atualizar seu acesso.
                </Text>

                {generalError ? (
                  <View style={[styles.errorBanner, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.18)' : themeColors.expenseBg }]}>
                    <Feather name="alert-circle" size={16} color={themeColors.expense} />
                    <Text style={[styles.errorBannerText, { color: themeColors.expense }]}>{generalError}</Text>
                  </View>
                ) : null}

                <View style={{ gap: spacing.xs, marginTop: spacing.xs }}>
                  <AppInput label="E-mail" placeholder="seu@email.com" value={email} onChangeText={(t) => { setEmail(t); setEmailError(undefined); }} keyboardType="email-address" autoCapitalize="none" leftIcon="mail" errorMessage={emailError} />
                  <AppInput label="Nova Senha" placeholder="Mínimo 6 caracteres" value={newPassword} onChangeText={(t) => { setNewPassword(t); setNewPasswordError(undefined); }} isPassword autoCapitalize="none" leftIcon="lock" errorMessage={newPasswordError} />
                  <AppInput label="Confirmar Nova Senha" placeholder="Repita a nova senha" value={confirmPassword} onChangeText={(t) => { setConfirmPassword(t); setConfirmPasswordError(undefined); }} isPassword autoCapitalize="none" leftIcon="check" errorMessage={confirmPasswordError} />

                  <View style={{ marginTop: spacing.sm }}>
                    <AppButton title={isSubmitting ? 'Atualizando...' : 'Atualizar Senha'} loading={isSubmitting} onPress={() => void handleSubmit()} tone="accent" />
                  </View>
                </View>
              </>
            )}
          </AppCard>

          <View style={styles.footerRow}>
            <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
              <Text style={[styles.footerLink, { color: themeColors.accent }]}>← Voltar para o login</Text>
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
  successIconCircle: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.sm },
  errorBannerText: { fontSize: 12, flex: 1 },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.md },
  footerLink: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
});

export default ForgotPasswordScreen;

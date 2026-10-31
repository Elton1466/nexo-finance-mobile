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
import {
  borderRadius,
  colors,
  headerTitleShadow,
  MIN_TOUCH_TARGET,
  spacing,
  typography,
} from '../../theme';
import { AppCard } from '../../components/AppCard';
import { AppButton } from '../../components/AppButton';
import { AppInput } from '../../components/AppInput';
import { KeyboardDoneAccessory } from '../../components/KeyboardDoneAccessory';
import { UserInitialsAvatar } from '../../components/UserInitialsAvatar';
import { formatCurrencyInput, numberToCurrencyInput, parseCurrencyInput } from '../../utils/currency';
import { formatPhoneInputMask, isValidBRPhone, isValidEmail } from '../../utils/validators';
import { formatDateInputMask, isValidBRDate } from '../../utils/date';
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

  const [name, setName] = useState<string>(user?.name ?? 'Carlos Roberto');
  const [email, setEmail] = useState<string>(user?.email ?? 'carlos.roberto@email.com');
  const [birthDate, setBirthDate] = useState<string>(user?.birthDate ?? '');
  const [phone, setPhone] = useState<string>(user?.phone ?? '');
  const [monthlyLimit, setMonthlyLimit] = useState<string>(
    user?.monthlyGlobalLimit
      ? numberToCurrencyInput(user.monthlyGlobalLimit)
      : '3.000,00',
  );
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      setName((prev) => (prev ? prev : user.name));
      setEmail((prev) => (prev ? prev : user.email));
      setBirthDate((prev) => (prev ? prev : (user.birthDate ?? '')));
      setPhone((prev) => (prev ? prev : (user.phone ?? '')));
      if (user.monthlyGlobalLimit != null) {
        setMonthlyLimit((prev) =>
          prev ? prev : numberToCurrencyInput(user.monthlyGlobalLimit),
        );
      }
    }
  }, [user]);

  const handleSaveProfile = async (): Promise<boolean> => {
    setErrorMessage(null);
    setSuccessBanner(false);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanBirthDate = birthDate.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      setErrorMessage('Informe seu nome completo (mínimo 2 caracteres).');
      return false;
    }

    if (!isValidEmail(cleanEmail)) {
      setErrorMessage('Informe um endereço de e-mail válido.');
      return false;
    }

    if (cleanBirthDate.length > 0 && !isValidBRDate(cleanBirthDate)) {
      setErrorMessage(
        'Informe uma data de nascimento válida no formato DD/MM/AAAA.',
      );
      return false;
    }

    if (cleanPhone.length > 0 && !isValidBRPhone(cleanPhone)) {
      setErrorMessage(
        'Informe um telefone válido com DDD (ex: (11) 98765-4321).',
      );
      return false;
    }

    const parsedLimit = parseCurrencyInput(monthlyLimit);
    if (parsedLimit <= 0) {
      setErrorMessage(
        'Informe um limite máximo de gastos mensais válido maior que R$ 0,00.',
      );
      return false;
    }

    if (newPassword.trim().length > 0) {
      if (newPassword.trim().length < 6) {
        setErrorMessage('A nova senha deve ter no mínimo 6 caracteres.');
        return false;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage('A confirmação de senha não coincide com a nova senha.');
        return false;
      }
    }

    setIsSaving(true);
    try {
      const profileResult = await updateUserProfile({
        name: cleanName,
        email: cleanEmail,
        birthDate: cleanBirthDate || null,
        phone: cleanPhone || null,
      });

      if (!profileResult.success) {
        setErrorMessage(
          profileResult.error ?? 'Não foi possível atualizar os dados.',
        );
        return false;
      }

      const limitResult = await updateMonthlyLimit(parsedLimit);
      if (!limitResult.success) {
        setErrorMessage(
          limitResult.error ?? 'Não foi possível atualizar o limite mensal.',
        );
        return false;
      }

      if (newPassword.trim().length >= 6) {
        const passResult = await resetPassword(cleanEmail, newPassword.trim());
        if (!passResult.success) {
          setErrorMessage(
            passResult.error ?? 'Erro ao atualizar a senha no banco de dados.',
          );
          return false;
        }
        setNewPassword('');
        setConfirmPassword('');
      }

      setSuccessBanner(true);
      triggerSuccessFeedback('Dados cadastrais atualizados com sucesso!');
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screenRoot, { backgroundColor: themeColors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: Math.max(insets.bottom, 16) + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Cabeçalho Ciano Compacto (Heurística 3 e 8) ── */}
        <View
          style={[
            styles.header,
            {
              backgroundColor: themeColors.headerBg,
              paddingTop: Math.max(insets.top, 20) + 12,
            },
          ]}
        >
          <View style={styles.headerTopRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Voltar para as configurações"
              style={styles.backBtn}
            >
              <Feather name="arrow-left" size={20} color="#FFFFFF" />
            </Pressable>
            <View style={styles.headerTitleCol}>
              <Text style={styles.headerTitle}>Editar Perfil</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* Avatar e Resumo */}
          <View style={styles.avatarSection}>
            <UserInitialsAvatar
              name={name || user?.name || 'U'}
              size={80}
            />
            <Text
              style={[styles.avatarNameText, { color: themeColors.textPrimary }]}
            >
              {name || user?.name}
            </Text>
            <Text
              style={[
                styles.avatarEmailText,
                { color: themeColors.textSecondary },
              ]}
            >
              {email || user?.email}
            </Text>
          </View>

          {/* Banner de Erro */}
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Feather name="alert-circle" size={18} color="#EF4444" />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Banner de Sucesso */}
          {successBanner ? (
            <View style={styles.successBanner}>
              <Feather name="check-circle" size={18} color="#10B981" />
              <Text style={styles.successBannerText}>
                Perfil atualizado com sucesso!
              </Text>
            </View>
          ) : null}

          {/* Card 1: Dados Pessoais */}
          <AppCard style={styles.sectionCard}>
            <Text
              style={[
                styles.sectionCardTitle,
                { color: themeColors.textPrimary },
              ]}
            >
              Identificação & Contato
            </Text>

            <View style={styles.formRow}>
              <AppInput
                label="Nome completo *"
                placeholder="Seu nome"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                leftIcon="user"
                accessibilityLabel="Campo de edição de nome completo"
              />
            </View>

            <View style={styles.formRow}>
              <AppInput
                label="E-mail *"
                placeholder="seu.email@exemplo.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="mail"
                accessibilityLabel="Campo de edição de endereço de e-mail"
              />
            </View>

            <View style={styles.twoColsRow}>
              <View style={styles.col}>
                <AppInput
                  label="Nascimento"
                  placeholder="DD/MM/AAAA"
                  value={birthDate}
                  onChangeText={(val) => setBirthDate(formatDateInputMask(val))}
                  keyboardType="numeric"
                  maxLength={10}
                  leftIcon="calendar"
                  accessibilityLabel="Campo de data de nascimento"
                />
              </View>

              <View style={styles.col}>
                <AppInput
                  label="Telefone celular"
                  placeholder="(11) 98765-4321"
                  value={phone}
                  onChangeText={(val) => setPhone(formatPhoneInputMask(val))}
                  keyboardType="phone-pad"
                  maxLength={15}
                  leftIcon="phone"
                  accessibilityLabel="Campo de número de telefone"
                />
              </View>
            </View>
          </AppCard>

          {/* Card 2: Metas e Limites Orçamentários */}
          <AppCard style={styles.sectionCard}>
            <Text
              style={[
                styles.sectionCardTitle,
                { color: themeColors.textPrimary },
              ]}
            >
              Planejamento Financeiro
            </Text>
            <Text
              style={[
                styles.sectionCardSubtitle,
                { color: themeColors.textSecondary },
              ]}
            >
              Define o teto de gastos mensal utilizado para calcular sua saúde
              financeira e os alertas de consumo.
            </Text>

            <View style={styles.formRow}>
              <AppInput
                label="Teto mensal de gastos (R$) *"
                placeholder="0,00"
                value={monthlyLimit}
                onChangeText={(val) =>
                  setMonthlyLimit(formatCurrencyInput(val))
                }
                keyboardType="numeric"
                leftIcon="dollar-sign"
                accessibilityLabel="Campo de limite mensal global"
              />
            </View>
          </AppCard>

          {/* Card 3: Alteração de Senha */}
          <AppCard style={styles.sectionCard}>
            <Text
              style={[
                styles.sectionCardTitle,
                { color: themeColors.textPrimary },
              ]}
            >
              Segurança da Conta
            </Text>
            <Text
              style={[
                styles.sectionCardSubtitle,
                { color: themeColors.textSecondary },
              ]}
            >
              Preencha os campos abaixo apenas se desejar redefinir sua senha de
              acesso local.
            </Text>

            <View style={styles.formRow}>
              <AppInput
                label="Nova senha (mínimo 6 caracteres)"
                placeholder="••••••••"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                leftIcon="lock"
                accessibilityLabel="Campo para digitar nova senha"
              />
            </View>

            <View style={styles.formRow}>
              <AppInput
                label="Confirmar nova senha"
                placeholder="••••••••"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                leftIcon="check-circle"
                accessibilityLabel="Campo de confirmação da nova senha"
              />
            </View>
          </AppCard>

          {/* Botão de Gravação de Perfil */}
          <View style={styles.actionBtnContainer}>
            <AppButton
              title="Salvar Alterações"
              tone="accent"
              loading={isSaving}
              onPress={handleSaveProfile}
              accessibilityLabel="Salvar dados do perfil"
            />
          </View>
        </View>
      </ScrollView>
      <KeyboardDoneAccessory />
    </KeyboardAvoidingView>
  );
};

export default ProfileEditScreen;

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 48,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: borderRadius.xxl,
    borderBottomRightRadius: borderRadius.xxl,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    paddingHorizontal: spacing.xs,
  },
  headerTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
    ...headerTitleShadow,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  avatarSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  avatarNameText: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing.xs,
  },
  avatarEmailText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    gap: spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs + 1,
    color: '#EF4444',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    gap: spacing.sm,
  },
  successBannerText: {
    flex: 1,
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs + 1,
    color: '#10B981',
  },
  sectionCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  sectionCardTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
  },
  sectionCardSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    lineHeight: 18,
    marginBottom: spacing.xs,
  },
  formRow: {
    width: '100%',
  },
  twoColsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
  },
  col: {
    flex: 1,
  },
  actionBtnContainer: {
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
});

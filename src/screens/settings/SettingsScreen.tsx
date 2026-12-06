import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppCard } from '../../components/AppCard';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { NexoLogo } from '../../components/NexoLogo';
import { SectionHeader } from '../../components/SectionHeader';
import { UserInitialsAvatar } from '../../components/UserInitialsAvatar';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import { borderRadius, spacing, typography } from '../../theme';
import type { RootStackScreenProps } from '../../types/navigation';

type Props = RootStackScreenProps<'Settings'>;
type PendingDialogAction = 'restore' | 'logout' | 'delete' | null;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user, signOut, deleteAccount } = useAuth();
  const { themeMode, setThemeMode, colors: themeColors, isDark } = useTheme();
  const { restoreDemoData, triggerSuccessFeedback } = useFinance();

  const [isRestoring, setIsRestoring] = useState(false);
  const [isSubmittingDialog, setIsSubmittingDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingDialogAction>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRestoreDemo = () => {
    setErrorMessage(null);
    setPendingAction('restore');
  };

  const handleLogout = () => {
    setErrorMessage(null);
    setPendingAction('logout');
  };

  const handleDeleteAccount = () => {
    setErrorMessage(null);
    setPendingAction('delete');
  };

  const handleConfirmDialog = async () => {
    if (!pendingAction) return;
    setIsSubmittingDialog(true);
    setErrorMessage(null);

    try {
      if (pendingAction === 'restore') {
        setIsRestoring(true);
        await restoreDemoData();
        triggerSuccessFeedback('Dados demonstrativos restaurados!');
      } else if (pendingAction === 'logout') {
        await signOut();
      } else if (pendingAction === 'delete') {
        await deleteAccount(user?.passwordHash ?? '');
        triggerSuccessFeedback('Conta excluída com sucesso.');
      }
      setPendingAction(null);
    } catch {
      setErrorMessage(
        pendingAction === 'restore'
          ? 'Não foi possível restaurar os dados demonstrativos.'
          : pendingAction === 'delete'
            ? 'Não foi possível excluir a conta local.'
            : 'Não foi possível encerrar a sessão.',
      );
      setPendingAction(null);
    } finally {
      setIsRestoring(false);
      setIsSubmittingDialog(false);
    }
  };

  const dialogConfig =
    pendingAction === 'restore'
      ? {
          title: 'Restaurar Dados Demonstrativos',
          description: 'Deseja repovoar a base SQLite com dados de demonstração (transações, orçamentos e metas)?',
          confirmLabel: 'Restaurar',
          iconName: 'refresh-cw' as const,
          variant: 'primary' as const,
        }
      : pendingAction === 'logout'
        ? {
            title: 'Sair da Conta',
            description: 'Deseja encerrar sua sessão neste dispositivo?',
            confirmLabel: 'Sair',
            iconName: 'log-out' as const,
            variant: 'danger' as const,
          }
        : {
            title: 'Excluir Conta Local',
            description:
              'ATENÇÃO: Esta ação removerá definitivamente todos os seus lançamentos, metas e orçamentos deste dispositivo.',
            confirmLabel: 'Confirmar Exclusão',
            iconName: 'trash-2' as const,
            variant: 'danger' as const,
          };

  return (
    <View style={[styles.root, { backgroundColor: themeColors.background }]}>
      <View style={[styles.headerBar, { paddingTop: insets.top + 10, backgroundColor: themeColors.headerBg }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Configurações</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Cartão de Perfil do Usuário */}
        <AppCard>
          <Pressable
            onPress={() => navigation.navigate('ProfileEdit')}
            style={({ pressed }) => [
              styles.profileCard,
              pressed && { opacity: 0.8 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Editar Perfil"
          >
            <UserInitialsAvatar
              name={user?.name ?? 'Usuário'}
              avatarUri={user?.avatarUri}
              size={52}
            />
            <View style={styles.profileInfo}>
              <Text
                style={[styles.profileName, { color: themeColors.textPrimary }]}
                numberOfLines={1}
              >
                {user?.name ?? 'Usuário'}
              </Text>
              <Text
                style={[styles.profileEmail, { color: themeColors.textSecondary }]}
                numberOfLines={1}
              >
                {user?.email ?? 'Sem e-mail cadastrado'}
              </Text>
            </View>
            <View
              style={[
                styles.editBadge,
                {
                  backgroundColor: themeColors.surfaceSubtle,
                  borderColor: themeColors.borderLight,
                },
              ]}
            >
              <Feather name="edit-2" size={13} color={themeColors.accent} />
              <Text style={[styles.editBadgeText, { color: themeColors.accent }]}>
                Editar
              </Text>
            </View>
          </Pressable>
        </AppCard>

        {/* Aparência */}
        <AppCard style={{ marginTop: spacing.md }}>
          <SectionHeader title="Aparência do Aplicativo" subtitle="Tema visual do sistema" icon="moon" />
          <View style={styles.themeRow}>
            {(
              [
                { id: 'system', label: 'Automático', icon: 'smartphone' },
                { id: 'light', label: 'Claro', icon: 'sun' },
                { id: 'dark', label: 'Escuro', icon: 'moon' },
              ] as const
            ).map((t) => {
              const active = themeMode === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => setThemeMode(t.id)}
                  style={[styles.themePill, { backgroundColor: themeColors.surfaceSubtle, borderColor: themeColors.borderLight }, active && { backgroundColor: themeColors.primary, borderColor: themeColors.primary }]}
                >
                  <Feather name={t.icon} size={14} color={active ? '#FFF' : themeColors.textSecondary} />
                  <Text style={[styles.themePillText, { color: active ? '#FFF' : themeColors.textPrimary }, active && { fontWeight: '700' }]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </AppCard>

        {/* Conta & Perfil */}
        <AppCard style={{ marginTop: spacing.md }}>
          <SectionHeader title="Conta e Segurança" subtitle="Gerencie seus dados e acesso" icon="shield" />
          <Pressable
            onPress={() => navigation.navigate('ProfileEdit')}
            style={[styles.menuRow, { borderBottomColor: themeColors.borderLight }]}
            accessibilityRole="button"
            accessibilityLabel="Editar Perfil e Senha"
            hitSlop={8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Feather name="user" size={16} color={themeColors.textPrimary} />
              <Text style={[styles.menuText, { color: themeColors.textPrimary }]}>Editar Perfil e Senha</Text>
            </View>
            <Feather name="chevron-right" size={16} color={themeColors.textSecondary} />
          </Pressable>

          <Pressable onPress={handleRestoreDemo} disabled={isRestoring} style={[styles.menuRow, { borderBottomColor: themeColors.borderLight }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Feather name="refresh-cw" size={16} color={themeColors.accent} />
              <Text style={[styles.menuText, { color: themeColors.accent }]}>{isRestoring ? 'Restaurando...' : 'Restaurar Dados Demo'}</Text>
            </View>
            <Feather name="chevron-right" size={16} color={themeColors.accent} />
          </Pressable>
        </AppCard>

        {/* Zona Crítica */}
        <AppCard style={{ marginTop: spacing.md }}>
          <Pressable onPress={handleLogout} style={[styles.menuRow, { borderBottomColor: themeColors.borderLight }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Feather name="log-out" size={16} color={themeColors.textPrimary} />
              <Text style={[styles.menuText, { color: themeColors.textPrimary }]}>Encerrar Sessão</Text>
            </View>
            <Feather name="chevron-right" size={16} color={themeColors.textSecondary} />
          </Pressable>

          <Pressable onPress={handleDeleteAccount} style={[styles.menuRow, { borderBottomWidth: 0 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Feather name="trash-2" size={16} color={themeColors.expense} />
              <Text style={[styles.menuText, { color: themeColors.expense, fontWeight: '700' }]}>Excluir Conta Local</Text>
            </View>
            <Feather name="chevron-right" size={16} color={themeColors.expense} />
          </Pressable>
        </AppCard>

        {/* Marca & Versão */}
        <View style={styles.aboutBox}>
          <NexoLogo variant="icon" size={32} />
          <Text style={[styles.aboutTitle, { color: themeColors.textPrimary }]}>Nexo Gestão Financeira</Text>
          <Text style={{ fontSize: 11, color: themeColors.textSecondary }}>Versão 1.0.0 • SQLite Offline-First</Text>
        </View>

        {errorMessage ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.errorBanner,
              { backgroundColor: themeColors.expenseBg, borderColor: themeColors.expense },
            ]}
          >
            <Feather name="alert-circle" size={16} color={themeColors.expense} />
            <Text style={[styles.errorText, { color: themeColors.expense }]}>{errorMessage}</Text>
          </View>
        ) : null}
      </ScrollView>

      <ConfirmDialog
        visible={pendingAction !== null}
        title={dialogConfig.title}
        description={dialogConfig.description}
        confirmLabel={dialogConfig.confirmLabel}
        iconName={dialogConfig.iconName}
        variant={dialogConfig.variant}
        loading={isSubmittingDialog}
        onConfirm={() => void handleConfirmDialog()}
        onCancel={() => setPendingAction(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700', color: '#FFFFFF' },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
  },
  profileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  profileName: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: '700',
  },
  profileEmail: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    marginTop: 2,
  },
  editBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  editBadgeText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
    fontWeight: '600',
  },
  themeRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
  themePill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, borderRadius: borderRadius.sm, borderWidth: 1 },
  themePillText: { fontSize: 11, fontFamily: typography.fontFamily.medium },
  menuRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.md, borderBottomWidth: 1 },
  menuText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  aboutBox: { alignItems: 'center', marginTop: spacing.xl, gap: 4 },
  aboutTitle: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  errorBanner: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  errorText: { flex: 1, fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
});

export default SettingsScreen;

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppCard } from '../../components/AppCard';
import { NexoLogo } from '../../components/NexoLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  borderRadius,
  colors,
  headerTitleShadow,
  MIN_TOUCH_TARGET,
  spacing,
  typography,
} from '../../theme';
import type { RootStackScreenProps } from '../../types/navigation';

type Props = RootStackScreenProps<'Settings'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { user, signOut, deleteAccount } = useAuth();
  const { themeMode, setThemeMode, colors: themeColors, isDark } = useTheme();
  const { restoreDemoData, triggerSuccessFeedback } = useFinance();

  const [isRestoring, setIsRestoring] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleRestoreDemo = () => {
    Alert.alert(
      'Restaurar Dados Demonstrativos',
      'Deseja repovoar a base SQLite com dados realistas de demonstração (transações, orçamentos e metas)?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          onPress: async () => {
            try {
              setIsRestoring(true);
              await restoreDemoData();
            } catch (err) {
              Alert.alert('Erro', 'Não foi possível restaurar os dados de demonstração.');
            } finally {
              setIsRestoring(false);
            }
          },
        },
      ],
    );
  };

  const handleLogout = () => {
    Alert.alert('Sair da Conta', 'Deseja realmente encerrar sua sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Excluir Conta Local',
      'ATENÇÃO: Esta ação é definitiva e removerá todos os seus lançamentos, metas e orçamentos do banco de dados SQLite deste dispositivo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar Exclusão',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              await deleteAccount(user?.passwordHash ?? '');
              triggerSuccessFeedback('Conta excluída com sucesso.');
            } catch (err) {
              Alert.alert('Erro', 'Não foi possível excluir a conta.');
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.screenRoot, { backgroundColor: themeColors.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: Math.max(insets.bottom, 16) + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Cabeçalho ── */}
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
              accessibilityLabel="Voltar"
              style={styles.backBtn}
            >
              <Feather name="arrow-left" size={20} color="#FFFFFF" />
            </Pressable>
            <View style={styles.headerTitleCol}>
              <Text style={styles.headerTitle}>Configurações</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* ── Grupo: Perfil do Usuário ── */}
          <Text style={[styles.groupHeading, { color: themeColors.textSecondary }]}>
            CONTA & PERFIL
          </Text>
          <AppCard style={styles.menuCard}>
            <Pressable
              onPress={() => navigation.navigate('ProfileEdit')}
              accessibilityRole="button"
              accessibilityLabel="Editar Perfil"
              style={styles.menuRow}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: isDark ? 'rgba(0,159,227,0.2)' : themeColors.brandTurquoiseLight },
                ]}
              >
                <Feather name="user" size={18} color={themeColors.accent} />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: themeColors.textPrimary }]}>
                  {user?.name || 'Usuário Nexo'}
                </Text>
                <Text style={[styles.menuSubtitle, { color: themeColors.textSecondary }]}>
                  {user?.email || 'Editar dados pessoais'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={themeColors.textSecondary} />
            </Pressable>
          </AppCard>

          {/* ── Grupo: Aparência e Tema ── */}
          <Text style={[styles.groupHeading, { color: themeColors.textSecondary }]}>
            APARÊNCIA
          </Text>
          <AppCard style={styles.menuCard}>
            <View style={styles.themeOptionsGrid}>
              {(
                [
                  { key: 'system', label: 'Padrão do Sistema', icon: 'smartphone' },
                  { key: 'light', label: 'Tema Claro', icon: 'sun' },
                  { key: 'dark', label: 'Tema Escuro', icon: 'moon' },
                ] as const
              ).map((opt) => {
                const isSelected = themeMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => void setThemeMode(opt.key)}
                    accessibilityRole="button"
                    accessibilityLabel={opt.label}
                    style={[
                      styles.themeOptionPill,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? 'rgba(0,159,227,0.2)'
                            : themeColors.brandTurquoiseLight
                          : themeColors.surfaceSubtle,
                        borderColor: isSelected ? themeColors.accent : 'transparent',
                      },
                    ]}
                  >
                    <Feather
                      name={opt.icon}
                      size={18}
                      color={isSelected ? themeColors.accent : themeColors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.themeOptionText,
                        {
                          color: isSelected ? themeColors.accent : themeColors.textPrimary,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Feather name="check" size={16} color={themeColors.accent} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </AppCard>

          {/* ── Grupo: Banco de Dados & Demonstração ── */}
          <Text style={[styles.groupHeading, { color: themeColors.textSecondary }]}>
            DADOS & DEMONSTRAÇÃO
          </Text>
          <AppCard style={styles.menuCard}>
            <Pressable
              onPress={handleRestoreDemo}
              disabled={isRestoring}
              accessibilityRole="button"
              accessibilityLabel="Restaurar dados de demonstração"
              style={styles.menuRow}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : 'rgba(16,185,129,0.1)' },
                ]}
              >
                {isRestoring ? (
                  <ActivityIndicator size="small" color="#10B981" />
                ) : (
                  <Feather name="refresh-cw" size={18} color="#10B981" />
                )}
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: themeColors.textPrimary }]}>
                  Restaurar Dados Demo
                </Text>
                <Text style={[styles.menuSubtitle, { color: themeColors.textSecondary }]}>
                  Repovoa SQLite com meses de histórico
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={themeColors.textSecondary} />
            </Pressable>
          </AppCard>

          {/* ── Grupo: Sessão e Segurança ── */}
          <Text style={[styles.groupHeading, { color: themeColors.textSecondary }]}>
            CONTA & SESSÃO
          </Text>
          <AppCard style={styles.menuCard}>
            <Pressable
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Sair da Conta"
              style={styles.menuRow}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: isDark ? 'rgba(239,68,68,0.15)' : 'rgba(239,68,68,0.1)' },
                ]}
              >
                <Feather name="log-out" size={18} color={themeColors.expense} />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: themeColors.expense }]}>
                  Sair da Conta
                </Text>
                <Text style={[styles.menuSubtitle, { color: themeColors.textSecondary }]}>
                  Encerra a sessão ativa no aparelho
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={themeColors.textSecondary} />
            </Pressable>

            <View style={[styles.divider, { backgroundColor: themeColors.border }]} />

            <Pressable
              onPress={handleDeleteAccount}
              disabled={isDeleting}
              accessibilityRole="button"
              accessibilityLabel="Excluir Conta e Dados"
              style={styles.menuRow}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: isDark ? 'rgba(239,68,68,0.2)' : 'rgba(239,68,68,0.12)' },
                ]}
              >
                {isDeleting ? (
                  <ActivityIndicator size="small" color={themeColors.expense} />
                ) : (
                  <Feather name="trash-2" size={18} color={themeColors.expense} />
                )}
              </View>
              <View style={styles.menuTextCol}>
                <Text style={[styles.menuTitle, { color: themeColors.expense }]}>
                  Excluir Conta e Dados Locais
                </Text>
                <Text style={[styles.menuSubtitle, { color: themeColors.textSecondary }]}>
                  Remove todos os registros do SQLite
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={themeColors.textSecondary} />
            </Pressable>
          </AppCard>

          {/* ── Grupo: Sobre o Projeto ── */}
          <AppCard style={styles.aboutCard}>
            <NexoLogo variant="full" width={160} height={36} forceTheme={isDark ? 'dark' : 'light'} />
            <Text style={[styles.aboutVersion, { color: themeColors.textSecondary }]}>
              Versão 1.0.0 — Projeto SPODEDM
            </Text>
            <Text style={[styles.aboutAcademicText, { color: themeColors.textSecondary }]}>
              Desenvolvimento para Dispositivos Móveis{'\n'}
              IFSP — Profº João Temochko{'\n'}
              React Native • Expo SDK 54+ • SQLite
            </Text>
          </AppCard>
        </View>
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;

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
  groupHeading: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 0.8,
    marginTop: spacing.xs,
    marginLeft: 4,
  },
  menuCard: {
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: spacing.xs,
    gap: spacing.md,
    minHeight: 52,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontFamily: typography.fontFamily.semibold,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  menuSubtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginLeft: 48,
  },
  themeOptionsGrid: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  themeOptionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    gap: spacing.sm,
    minHeight: 44,
  },
  themeOptionText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs + 1,
    flex: 1,
  },
  aboutCard: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  aboutVersion: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    marginTop: 4,
  },
  aboutAcademicText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.xs,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: spacing.xs,
  },
});

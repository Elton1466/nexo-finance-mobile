import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, MIN_TOUCH_TARGET, spacing, typography } from '../../theme';
import { GlobalHeader } from '../../components/GlobalHeader';
import { AppCard } from '../../components/AppCard';
import { ProgressBar } from '../../components/ProgressBar';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { KeyboardDoneAccessory } from '../../components/KeyboardDoneAccessory';
import { GoalModal } from '../../components/GoalModal';
import { BudgetModal } from '../../components/BudgetModal';
import { DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import { formatCurrency, numberToCurrencyInput, parseCurrencyInput } from '../../utils/currency';
import type { MainTabScreenProps } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import type { CategoryExpenseSummary, CategoryId, FinancialGoal } from '../../models';
import { GoalCardItem } from './GoalCardItem';
import { BudgetCategoryCard } from './BudgetCategoryCard';
import { BudgetAlertDialog } from './BudgetAlertDialog';
import { GlobalLimitModal } from './GlobalLimitModal';

type Props = MainTabScreenProps<'Planning'>;

export const PlanningScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user, updateMonthlyLimit } = useAuth();
  const {
    goals,
    transactions,
    monthlyExpenses,
    expensesByCategory,
  } = useFinance();

  // Estados dos modais de domínio
  const [goalModalVisible, setGoalModalVisible] = useState<boolean>(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);

  const [budgetModalVisible, setBudgetModalVisible] = useState<boolean>(false);
  const [selectedBudgetCategory, setSelectedBudgetCategory] =
    useState<CategoryId | null>(null);

  const [alertCategorySummary, setAlertCategorySummary] =
    useState<CategoryExpenseSummary | null>(null);

  const [globalLimitModalVisible, setGlobalLimitModalVisible] =
    useState<boolean>(false);
  const [globalLimitInput, setGlobalLimitInput] = useState<string>('');
  const [globalLimitError, setGlobalLimitError] = useState<string | null>(null);
  const [savingGlobalLimit, setSavingGlobalLimit] = useState<boolean>(false);

  const globalMonthlyTarget =
    user?.monthlyGlobalLimit ?? DEFAULT_MONTHLY_GLOBAL_LIMIT;
  const globalRealPercentage =
    globalMonthlyTarget > 0
      ? (monthlyExpenses / globalMonthlyTarget) * 100
      : 0;
  const globalVisualBarPercent = Math.min(Math.max(globalRealPercentage, 0), 100);
  const isGlobalOverLimit = monthlyExpenses > globalMonthlyTarget;

  // Categorias com orçamento definido ou gasto registrado
  const budgetedCategories = useMemo(() => {
    const order: CategoryId[] = [
      'alimentacao',
      'transporte',
      'compras',
      'casa',
      'lazer',
      'saude',
      'viagem',
      'educacao',
    ];
    return order
      .map((catId) => expensesByCategory[catId])
      .filter(
        (item): item is CategoryExpenseSummary =>
          Boolean(item) && (item.limit > 0 || item.spent > 0),
      );
  }, [expensesByCategory]);

  // Transações recorrentes reais
  const recurringExpenses = useMemo(
    () =>
      transactions.filter((tx) => tx.isRecurring && tx.type === 'expense'),
    [transactions],
  );
  const totalRecurringAmount = useMemo(
    () => recurringExpenses.reduce((acc, item) => acc + item.amount, 0),
    [recurringExpenses],
  );

  const handleOpenCreateGoal = () => {
    setEditingGoal(null);
    setGoalModalVisible(true);
  };

  const handleOpenEditGoal = (goal: FinancialGoal) => {
    setEditingGoal(goal);
    setGoalModalVisible(true);
  };

  const handleOpenBudgetModal = (categoryId?: CategoryId) => {
    setSelectedBudgetCategory(categoryId ?? null);
    setBudgetModalVisible(true);
  };

  const handleOpenGlobalLimitModal = () => {
    setGlobalLimitError(null);
    setGlobalLimitInput(numberToCurrencyInput(globalMonthlyTarget));
    setGlobalLimitModalVisible(true);
  };

  const handleSaveGlobalLimit = async () => {
    const parsed = parseCurrencyInput(globalLimitInput);
    if (parsed <= 0) {
      setGlobalLimitError('Informe um teto mensal maior que zero.');
      return;
    }
    try {
      setSavingGlobalLimit(true);
      setGlobalLimitError(null);
      await updateMonthlyLimit(parsed);
      setGlobalLimitModalVisible(false);
    } catch {
      setGlobalLimitError('Falha ao salvar limite. Tente novamente.');
    } finally {
      setSavingGlobalLimit(false);
    }
  };

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Header Global com Card de Orçamento Global ── */}
        <GlobalHeader
          variant="internal"
          title="Planejamento"
          avatarUri={user?.avatarUri}
          onPressSettings={() => navigation.navigate('Settings')}
          onPressProfile={() => navigation.navigate('ProfileEdit')}
        >
          {/* Card Resumo do Orçamento Global Integrado ao Cabeçalho */}
          <View style={styles.headerBudgetBox}>
            <View style={styles.headerBudgetTopRow}>
              <Text style={styles.headerBudgetTitle}>
                Limite Mensal Geral
              </Text>
              <View
                style={[
                  styles.headerUsageBadge,
                  isGlobalOverLimit && styles.headerUsageBadgeOver,
                ]}
              >
                <Text
                  style={[
                    styles.headerUsageBadgeText,
                    isGlobalOverLimit && styles.headerUsageBadgeTextOver,
                  ]}
                >
                  {Math.round(globalRealPercentage)}% usado
                </Text>
              </View>
            </View>

            <View style={styles.headerBudgetValuesRow}>
              <Text style={styles.headerBudgetSpent}>
                {formatCurrency(monthlyExpenses)}
              </Text>
              <Text style={styles.headerBudgetTarget}>
                {' '}
                / {formatCurrency(globalMonthlyTarget)}
              </Text>
            </View>

            <View style={styles.headerProgressBarWrap}>
              <ProgressBar
                current={globalVisualBarPercent}
                target={100}
                mode="budget"
                barColor={isGlobalOverLimit ? '#EF4444' : '#009FE3'}
                height={8}
                showPercentageLabel={false}
              />
            </View>

            <View style={styles.headerActionRow}>
              <Pressable
                onPress={handleOpenGlobalLimitModal}
                accessibilityRole="button"
                accessibilityLabel="Editar teto mensal de gastos"
                style={styles.headerEditBtn}
              >
                <Feather name="edit-2" size={12} color="#FFFFFF" />
                <Text style={styles.headerEditBtnText}>Definir limite</Text>
              </Pressable>

              <Text style={styles.headerRemainingText}>
                {isGlobalOverLimit
                  ? `Estourado em ${formatCurrency(
                      monthlyExpenses - globalMonthlyTarget,
                    )}`
                  : `Disponível: ${formatCurrency(
                      globalMonthlyTarget - monthlyExpenses,
                    )}`}
              </Text>
            </View>
          </View>
        </GlobalHeader>

        <View style={styles.body}>
          {/* ── Seção 1: Metas Financeiras ── */}
          <AppCard>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleGroup}>
                <View
                  style={[
                    styles.sectionIconCircle,
                    {
                      backgroundColor: isDark
                        ? 'rgba(0, 159, 227, 0.2)'
                        : colors.brandTurquoiseLight,
                    },
                  ]}
                >
                  <Feather
                    name="target"
                    size={16}
                    color={isDark ? colors.accent : colors.headerBg}
                  />
                </View>
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Metas Financeiras ({goals.length})
                </Text>
              </View>

              <Pressable
                onPress={handleOpenCreateGoal}
                accessibilityRole="button"
                accessibilityLabel="Criar nova meta financeira"
                style={({ pressed }) => [
                  styles.addPillButton,
                  {
                    backgroundColor: isDark
                      ? 'rgba(0, 159, 227, 0.2)'
                      : colors.primaryLight,
                  },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text
                  style={[
                    styles.addPillButtonText,
                    { color: isDark ? colors.accent : colors.primary },
                  ]}
                >
                  + Nova meta
                </Text>
              </Pressable>
            </View>

            {goals.length > 0 ? (
              <View style={styles.goalsList}>
                {goals.map((g, index) => (
                  <Animated.View
                    key={g.id}
                    entering={FadeInDown.duration(300).delay(index * 40)}
                  >
                    <GoalCardItem
                      goal={g}
                      onPress={() => handleOpenEditGoal(g)}
                      colors={colors}
                      isDark={isDark}
                    />
                  </Animated.View>
                ))}
              </View>
            ) : (
              <EmptyState
                iconName="target"
                title="Nenhuma meta criada"
                description="Defina metas para reserva de emergência, viagens ou compras e acompanhe seu progresso."
              />
            )}
          </AppCard>

          {/* ── Seção 2: Orçamentos por Categoria ── */}
          <AppCard>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleGroup}>
                <View
                  style={[
                    styles.sectionIconCircle,
                    {
                      backgroundColor: isDark
                        ? 'rgba(0, 159, 227, 0.2)'
                        : colors.brandTurquoiseLight,
                    },
                  ]}
                >
                  <Feather
                    name="pie-chart"
                    size={16}
                    color={isDark ? colors.accent : colors.headerBg}
                  />
                </View>
                <Text
                  style={[styles.sectionTitle, { color: colors.textPrimary }]}
                >
                  Orçamento por Categoria
                </Text>
              </View>

              <Pressable
                onPress={() => handleOpenBudgetModal()}
                accessibilityRole="button"
                accessibilityLabel="Ajustar limites de categorias"
                style={({ pressed }) => [
                  styles.addPillButton,
                  {
                    backgroundColor: isDark
                      ? 'rgba(0, 159, 227, 0.2)'
                      : colors.primaryLight,
                  },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text
                  style={[
                    styles.addPillButtonText,
                    { color: isDark ? colors.accent : colors.primary },
                  ]}
                >
                  Ajustar limites
                </Text>
              </Pressable>
            </View>

            <View style={styles.budgetCategoriesList}>
              {budgetedCategories.map((item, idx) => (
                <BudgetCategoryCard
                  key={item.categoryId}
                  item={item}
                  isLast={idx === budgetedCategories.length - 1}
                  onPress={() => handleOpenBudgetModal(item.categoryId)}
                  onAlertPress={() => setAlertCategorySummary(item)}
                  colors={colors}
                />
              ))}
            </View>
          </AppCard>

          {/* ── Seção 3: Compromissos e Contas Recorrentes (Fixas) ── */}
          <AppCard>
            <SectionHeader
              title={`Gastos Fixos e Assinaturas (${recurringExpenses.length})`}
              subtitle="Lançamentos automáticos cadastrados como recorrentes"
              icon="repeat"
              iconBgColor={
                isDark
                  ? 'rgba(0, 159, 227, 0.2)'
                  : colors.brandTurquoiseLight
              }
              iconColor={isDark ? colors.accent : colors.headerBg}
            />

            {recurringExpenses.length > 0 ? (
              <View style={styles.recurringList}>
                {recurringExpenses.map((rec) => {
                  const meta = getCategoryById(rec.categoryId);
                  return (
                    <View
                      key={rec.id}
                      style={[
                        styles.recurringItem,
                        { backgroundColor: colors.surfaceSubtle },
                      ]}
                    >
                      <View style={styles.recurringItemLeft}>
                        <View
                          style={[
                            styles.catSmallIconCircle,
                            { backgroundColor: meta.bgColor },
                          ]}
                        >
                          <Feather
                            name={meta.iconName}
                            size={14}
                            color={meta.color}
                          />
                        </View>
                        <View>
                          <Text
                            style={[
                              styles.recurringItemTitle,
                              { color: colors.textPrimary },
                            ]}
                          >
                            {rec.title}
                          </Text>
                          <Text
                            style={[
                              styles.recurringItemSub,
                              { color: colors.textSecondary },
                            ]}
                          >
                            {meta.label} • Mensal
                          </Text>
                        </View>
                      </View>

                      <Text
                        style={[
                          styles.recurringItemAmount,
                          { color: colors.expense },
                        ]}
                      >
                        {formatCurrency(rec.amount)}
                      </Text>
                    </View>
                  );
                })}

                <View
                  style={[
                    styles.recurringFooterRow,
                    { borderTopColor: colors.borderLight },
                  ]}
                >
                  <Text
                    style={[
                      styles.recurringFooterLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Comprometimento fixo mensal:
                  </Text>
                  <Text style={styles.recurringFooterTotal}>
                    {formatCurrency(totalRecurringAmount)}
                  </Text>
                </View>
              </View>
            ) : (
              <EmptyState
                iconName="repeat"
                title="Nenhum gasto fixo cadastrado"
                description="Marque lançamentos frequentes como 'Lançamento recorrente' para acompanhá-los aqui."
              />
            )}
          </AppCard>
        </View>
      </ScrollView>

      {/* ── Modais de Domínio ── */}
      <GoalModal
        visible={goalModalVisible}
        editingGoal={editingGoal}
        onClose={() => setGoalModalVisible(false)}
      />

      <BudgetModal
        visible={budgetModalVisible}
        onClose={() => setBudgetModalVisible(false)}
        initialCategoryId={selectedBudgetCategory}
      />

      <BudgetAlertDialog
        summary={alertCategorySummary}
        onClose={() => setAlertCategorySummary(null)}
        onAdjustLimit={(cat) => handleOpenBudgetModal(cat)}
        colors={colors}
      />

      <GlobalLimitModal
        visible={globalLimitModalVisible}
        onClose={() => setGlobalLimitModalVisible(false)}
        value={globalLimitInput}
        onChangeValue={setGlobalLimitInput}
        error={globalLimitError}
        loading={savingGlobalLimit}
        onSave={handleSaveGlobalLimit}
        colors={colors}
      />

      <KeyboardDoneAccessory />
    </View>
  );
};

const styles = StyleSheet.create({
  screenRoot: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  headerBudgetBox: {
    marginTop: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  headerBudgetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  headerBudgetTitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  headerUsageBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  headerUsageBadgeOver: {
    backgroundColor: '#EF4444',
  },
  headerUsageBadgeText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  headerUsageBadgeTextOver: {
    color: '#FFFFFF',
  },
  headerBudgetValuesRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.sm,
  },
  headerBudgetSpent: {
    fontSize: typography.fontSize.xxl,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  headerBudgetTarget: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerProgressBarWrap: {
    marginBottom: spacing.sm,
  },
  headerActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  headerEditBtnText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
    color: '#FFFFFF',
  },
  headerRemainingText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  addPillButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    minHeight: MIN_TOUCH_TARGET - 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPillButtonText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  goalsList: {
    gap: spacing.sm,
  },
  budgetCategoriesList: {
    gap: 0,
  },
  recurringList: {
    gap: spacing.sm,
  },
  recurringItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  recurringItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  catSmallIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recurringItemTitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  recurringItemSub: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
    marginTop: 1,
  },
  recurringItemAmount: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  recurringFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
  recurringFooterLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  recurringFooterTotal: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    color: '#EF4444',
  },
});

export default PlanningScreen;

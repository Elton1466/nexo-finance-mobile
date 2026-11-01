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
import {
  borderRadius,
  colors,
  MIN_TOUCH_TARGET,
  spacing,
  typography,
} from '../../theme';
import {
  AppCard,
  BudgetModal,
  EmptyState,
  GlobalHeader,
  GoalModal,
  KeyboardDoneAccessory,
  ProgressBar,
  SectionHeader,
} from '../../components';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  formatCurrency,
  numberToCurrencyInput,
  parseCurrencyInput,
} from '../../utils';
import { DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryExpenseSummary, CategoryId, FinancialGoal } from '../../models';
import {
  BudgetAlertDialog,
  BudgetCategoryCard,
  GlobalLimitModal,
  GoalCardItem,
} from './planning';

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

  const [goalModalVisible, setGoalModalVisible] = useState<boolean>(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);

  const [budgetModalVisible, setBudgetModalVisible] = useState<boolean>(false);
  const [selectedBudgetCategory, setSelectedBudgetCategory] = useState<CategoryId | null>(null);

  const [alertCategorySummary, setAlertCategorySummary] = useState<CategoryExpenseSummary | null>(null);

  const [globalLimitModalVisible, setGlobalLimitModalVisible] = useState<boolean>(false);
  const [globalLimitInput, setGlobalLimitInput] = useState<string>('');
  const [globalLimitError, setGlobalLimitError] = useState<string | null>(null);
  const [savingGlobalLimit, setSavingGlobalLimit] = useState<boolean>(false);

  const monthlyGlobalLimit = user?.monthlyGlobalLimit ?? DEFAULT_MONTHLY_GLOBAL_LIMIT;
  const spentPercentage = monthlyGlobalLimit > 0 ? (monthlyExpenses / monthlyGlobalLimit) * 100 : 0;
  const isOverBudget = monthlyExpenses > monthlyGlobalLimit;
  const remainingBudget = Math.max(0, monthlyGlobalLimit - monthlyExpenses);

  const categoryExpenseList = useMemo(() => {
    return Object.values(expensesByCategory).filter(
      (item) => item.limit > 0 || item.spent > 0,
    );
  }, [expensesByCategory]);

  const activeGoals = useMemo(() => {
    return [...goals].sort((a, b) => {
      const aDone = a.currentAmount >= a.targetAmount ? 1 : 0;
      const bDone = b.currentAmount >= b.targetAmount ? 1 : 0;
      return aDone - bDone;
    });
  }, [goals]);

  const recurringExpenses = useMemo(() => {
    return transactions.filter((tx) => tx.type === 'expense' && tx.isRecurring);
  }, [transactions]);

  const totalRecurringAmount = useMemo(() => {
    return recurringExpenses.reduce((acc, tx) => acc + tx.amount, 0);
  }, [recurringExpenses]);

  const handleOpenBudgetModal = (categoryId: CategoryId) => {
    setSelectedBudgetCategory(categoryId);
    setBudgetModalVisible(true);
  };

  const handleOpenGlobalLimitModal = () => {
    setGlobalLimitInput(numberToCurrencyInput(monthlyGlobalLimit));
    setGlobalLimitError(null);
    setGlobalLimitModalVisible(true);
  };

  const handleSaveGlobalLimit = async () => {
    const parsed = parseCurrencyInput(globalLimitInput);
    if (parsed <= 0) {
      setGlobalLimitError('Informe um valor de meta maior que zero.');
      return;
    }
    setSavingGlobalLimit(true);
    try {
      await updateMonthlyLimit(parsed);
      setGlobalLimitModalVisible(false);
    } catch {
      setGlobalLimitError('Não foi possível salvar. Tente novamente.');
    } finally {
      setSavingGlobalLimit(false);
    }
  };

  const handleCreateGoal = () => {
    setEditingGoal(null);
    setGoalModalVisible(true);
  };

  const handleEditGoal = (goal: FinancialGoal) => {
    setEditingGoal(goal);
    setGoalModalVisible(true);
  };

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <GlobalHeader
          variant="internal"
          title="Planejamento"
          avatarUri={user?.avatarUri}
          onPressSettings={() => navigation.navigate('Settings')}
          onPressProfile={() => navigation.navigate('ProfileEdit')}
        >
          <View style={styles.headerBudgetBox}>
            <View style={styles.headerBudgetTopRow}>
              <Text style={styles.headerBudgetTitle}>Gasto Acumulado / Teto Planejado</Text>
              <View style={[styles.headerUsageBadge, isOverBudget && styles.headerUsageBadgeOver]}>
                <Text style={[styles.headerUsageBadgeText, isOverBudget && styles.headerUsageBadgeTextOver]}>
                  {Math.round(spentPercentage)}%
                </Text>
              </View>
            </View>

            <View style={styles.headerBudgetValuesRow}>
              <Text style={styles.headerBudgetSpent}>
                {formatCurrency(monthlyExpenses)}
              </Text>
              <Text style={styles.headerBudgetTarget}>
                {' '}de {formatCurrency(monthlyGlobalLimit)}
              </Text>
            </View>

            <View style={styles.headerProgressBarWrap}>
              <ProgressBar
                current={monthlyExpenses}
                target={monthlyGlobalLimit}
                mode="budget"
                height={10}
                barColor={isOverBudget ? '#EF4444' : '#10B981'}
                showPercentageLabel={false}
              />
            </View>

            <View style={styles.headerActionRow}>
              <Pressable
                onPress={handleOpenGlobalLimitModal}
                accessibilityRole="button"
                accessibilityLabel="Alterar meta global"
                style={styles.headerEditBtn}
              >
                <Feather name="edit-3" size={12} color="#FFFFFF" />
                <Text style={styles.headerEditBtnText}>Definir limite</Text>
              </Pressable>

              <Text style={styles.headerRemainingText}>
                {isOverBudget
                  ? `Excedeu ${formatCurrency(monthlyExpenses - monthlyGlobalLimit)}`
                  : `Restam ${formatCurrency(remainingBudget)} para o mês`}
              </Text>
            </View>
          </View>
        </GlobalHeader>

        <View style={styles.body}>
          {/* Seção 1: Metas Financeiras */}
          <AppCard>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleGroup}>
                <View style={[styles.sectionIconCircle, { backgroundColor: isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight }]}>
                  <Feather name="target" size={16} color={isDark ? colors.accent : colors.headerBg} />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Metas de Poupança ({activeGoals.length})
                </Text>
              </View>
              <Pressable
                onPress={handleCreateGoal}
                accessibilityRole="button"
                accessibilityLabel="Criar nova meta financeira"
                style={[styles.addPillButton, { backgroundColor: colors.accent }]}
              >
                <Text style={[styles.addPillButtonText, { color: colors.textInverse }]}>
                  + Nova Meta
                </Text>
              </Pressable>
            </View>

            {activeGoals.length > 0 ? (
              <View style={styles.goalsList}>
                {activeGoals.map((goal) => (
                  <GoalCardItem
                    key={goal.id}
                    goal={goal}
                    onPress={() => handleEditGoal(goal)}
                    colors={colors}
                    isDark={isDark}
                  />
                ))}
              </View>
            ) : (
              <EmptyState
                iconName="target"
                title="Nenhuma meta criada"
                description="Defina metas de curto e longo prazo para construir seu patrimônio."
                actionLabel="Criar primeira meta"
                onActionPress={handleCreateGoal}
              />
            )}
          </AppCard>

          {/* Seção 2: Tetos por Categoria */}
          <AppCard>
            <SectionHeader
              title="Orçamento por Categoria"
              subtitle="Toque em uma categoria para ajustar seu teto de gastos"
              icon="sliders"
              iconBgColor={isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight}
              iconColor={isDark ? colors.accent : colors.headerBg}
            />

            <View style={styles.budgetCategoriesList}>
              {categoryExpenseList.map((catSummary, index) => (
                <BudgetCategoryCard
                  key={catSummary.categoryId}
                  item={catSummary}
                  isLast={index === categoryExpenseList.length - 1}
                  onPress={() => handleOpenBudgetModal(catSummary.categoryId)}
                  onAlertPress={() => setAlertCategorySummary(catSummary)}
                  colors={colors}
                />
              ))}
            </View>
          </AppCard>

          {/* Seção 3: Gastos Recorrentes Fixos */}
          <AppCard>
            <SectionHeader
              title="Contas Fixas e Assinaturas"
              subtitle="Lançamentos recorrentes monitorados no mês"
              icon="repeat"
              iconBgColor={isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight}
              iconColor={isDark ? colors.accent : colors.headerBg}
            />

            {recurringExpenses.length > 0 ? (
              <View style={styles.recurringList}>
                {recurringExpenses.map((rec) => {
                  const meta = getCategoryById(rec.categoryId);
                  return (
                    <View
                      key={rec.id}
                      style={[styles.recurringItem, { backgroundColor: colors.surfaceSubtle }]}
                    >
                      <View style={styles.recurringItemLeft}>
                        <View style={[styles.catSmallIconCircle, { backgroundColor: meta.bgColor }]}>
                          <Feather name={meta.iconName} size={14} color={meta.color} />
                        </View>
                        <View>
                          <Text style={[styles.recurringItemTitle, { color: colors.textPrimary }]}>
                            {rec.title}
                          </Text>
                          <Text style={[styles.recurringItemSub, { color: colors.textSecondary }]}>
                            {meta.label} • Mensal
                          </Text>
                        </View>
                      </View>

                      <Text style={[styles.recurringItemAmount, { color: colors.expense }]}>
                        {formatCurrency(rec.amount)}
                      </Text>
                    </View>
                  );
                })}

                <View style={[styles.recurringFooterRow, { borderTopColor: colors.borderLight }]}>
                  <Text style={[styles.recurringFooterLabel, { color: colors.textSecondary }]}>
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

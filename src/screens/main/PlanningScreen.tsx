import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, spacing, typography } from '../../theme';
import { AppButton } from '../../components/AppButton';
import { AppCard } from '../../components/AppCard';
import { AppInput } from '../../components/AppInput';
import { BudgetModal } from '../../components/BudgetModal';
import { CategoryBadge } from '../../components/CategoryBadge';
import { EmptyState } from '../../components/EmptyState';
import { GlobalHeader } from '../../components/GlobalHeader';
import { GoalModal, getGoalPresetByIcon } from '../../components/GoalModal';
import { KeyboardDoneAccessory } from '../../components/KeyboardDoneAccessory';
import { ProgressBar } from '../../components/ProgressBar';
import { SectionHeader } from '../../components/SectionHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import {
  formatCurrency,
  formatDateShort,
  numberToCurrencyInput,
  parseCurrencyInput,
} from '../../utils';
import { DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import type { MainTabScreenProps } from '../../types/navigation';
import type { CategoryExpenseSummary, CategoryId, FinancialGoal } from '../../models';

type Props = MainTabScreenProps<'Planning'>;

export const PlanningScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user, updateMonthlyLimit } = useAuth();
  const { goals, transactions, monthlyExpenses, expensesByCategory } = useFinance();

  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);
  const [budgetModalVisible, setBudgetModalVisible] = useState(false);
  const [selectedBudgetCategory, setSelectedBudgetCategory] = useState<CategoryId | null>(null);
  const [alertCategorySummary, setAlertCategorySummary] = useState<CategoryExpenseSummary | null>(null);

  const [globalLimitModalVisible, setGlobalLimitModalVisible] = useState(false);
  const [globalLimitInput, setGlobalLimitInput] = useState('');
  const [globalLimitError, setGlobalLimitError] = useState<string | null>(null);
  const [savingGlobalLimit, setSavingGlobalLimit] = useState(false);

  const monthlyGlobalLimit = user?.monthlyGlobalLimit ?? DEFAULT_MONTHLY_GLOBAL_LIMIT;
  const spentPercentage = monthlyGlobalLimit > 0 ? (monthlyExpenses / monthlyGlobalLimit) * 100 : 0;
  const isOverBudget = monthlyExpenses > monthlyGlobalLimit;
  const remainingBudget = Math.max(0, monthlyGlobalLimit - monthlyExpenses);

  const categoryExpenseList = useMemo(() => {
    return Object.values(expensesByCategory).filter((item) => item.limit > 0 || item.spent > 0);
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

  return (
    <View style={[styles.screenRoot, { backgroundColor: colors.background }]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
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
              <View style={[styles.headerUsageBadge, isOverBudget && { backgroundColor: '#EF4444' }]}>
                <Text style={styles.headerUsageBadgeText}>{Math.round(spentPercentage)}%</Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: spacing.sm }}>
              <Text style={styles.headerBudgetSpent}>{formatCurrency(monthlyExpenses)}</Text>
              <Text style={styles.headerBudgetTarget}> de {formatCurrency(monthlyGlobalLimit)}</Text>
            </View>

            <View style={{ marginBottom: spacing.sm }}>
              <ProgressBar
                current={monthlyExpenses}
                target={monthlyGlobalLimit}
                mode="budget"
                height={10}
                barColor={isOverBudget ? '#EF4444' : '#10B981'}
                showPercentageLabel={false}
              />
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Pressable onPress={handleOpenGlobalLimitModal} style={styles.headerEditBtn}>
                <Feather name="edit-3" size={12} color="#FFFFFF" />
                <Text style={styles.headerEditBtnText}>Definir limite</Text>
              </Pressable>
              <Text style={styles.headerRemainingText}>
                {isOverBudget ? `Excedeu ${formatCurrency(monthlyExpenses - monthlyGlobalLimit)}` : `Restam ${formatCurrency(remainingBudget)}`}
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
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Metas de Poupança ({activeGoals.length})</Text>
              </View>
              <Pressable
                onPress={() => { setEditingGoal(null); setGoalModalVisible(true); }}
                style={[styles.addPillBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={[styles.addPillBtnText, { color: colors.textInverse }]}>+ Nova Meta</Text>
              </Pressable>
            </View>

            {activeGoals.length > 0 ? (
              <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
                {activeGoals.map((goal) => {
                  const preset = getGoalPresetByIcon(goal.icon);
                  const isDone = goal.currentAmount >= goal.targetAmount;
                  const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
                  return (
                    <Pressable
                      key={goal.id}
                      onPress={() => { setEditingGoal(goal); setGoalModalVisible(true); }}
                      style={({ pressed }) => [
                        styles.goalCard,
                        { backgroundColor: colors.surfaceSubtle, borderColor: isDone ? colors.income : colors.borderLight },
                        pressed && { opacity: 0.8 },
                      ]}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                          <View style={[styles.goalIconCircle, { backgroundColor: preset.bgColor }]}>
                            <Feather name={preset.iconName} size={16} color={preset.color} />
                          </View>
                          <View>
                            <Text style={[styles.goalTitle, { color: colors.textPrimary }]} numberOfLines={1}>{goal.title}</Text>
                            {goal.deadline ? <Text style={[styles.goalDate, { color: colors.textSecondary }]}>Até {formatDateShort(goal.deadline)}</Text> : null}
                          </View>
                        </View>
                        <View style={[styles.goalPctBadge, { backgroundColor: isDone ? colors.income : colors.primaryLight }]}>
                          <Text style={[styles.goalPctText, { color: isDone ? '#FFF' : colors.primary }]}>{pct}%</Text>
                        </View>
                      </View>

                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                        <Text style={[styles.goalCurrentAmt, { color: colors.textPrimary }]}>{formatCurrency(goal.currentAmount)}</Text>
                        <Text style={[styles.goalTargetAmt, { color: colors.textSecondary }]}>Meta: {formatCurrency(goal.targetAmount)}</Text>
                      </View>

                      <ProgressBar current={goal.currentAmount} target={goal.targetAmount} mode="goal" height={8} barColor={isDone ? colors.income : colors.primary} />
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <EmptyState
                iconName="target"
                title="Nenhuma meta criada"
                description="Defina metas financeiras para acompanhar seu progresso."
                actionLabel="Criar primeira meta"
                onActionPress={() => { setEditingGoal(null); setGoalModalVisible(true); }}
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
            <View style={{ marginTop: spacing.sm }}>
              {categoryExpenseList.map((catSummary, index) => {
                const meta = getCategoryById(catSummary.categoryId);
                const hasBudget = catSummary.limit > 0;
                const ratio = hasBudget ? (catSummary.spent / catSummary.limit) * 100 : 0;
                const isOver = hasBudget && catSummary.spent > catSummary.limit;
                const isWarning = hasBudget && !isOver && ratio >= 80;
                const isLast = index === categoryExpenseList.length - 1;

                return (
                  <View
                    key={catSummary.categoryId}
                    style={[styles.budgetRow, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.borderLight }]}
                  >
                    <Pressable
                      onPress={() => { setSelectedBudgetCategory(catSummary.categoryId); setBudgetModalVisible(true); }}
                      style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
                    >
                      <CategoryBadge categoryId={catSummary.categoryId} variant="icon" size="md" />
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Text style={[styles.budgetCatTitle, { color: colors.textPrimary }]}>{meta.label}</Text>
                          {isOver && (
                            <Pressable onPress={() => setAlertCategorySummary(catSummary)} hitSlop={6}>
                              <Feather name="alert-triangle" size={14} color={colors.expense} />
                            </Pressable>
                          )}
                          {isWarning && (
                            <Pressable onPress={() => setAlertCategorySummary(catSummary)} hitSlop={6}>
                              <Feather name="alert-circle" size={14} color={colors.warning} />
                            </Pressable>
                          )}
                        </View>
                        <Text style={[styles.budgetSpentText, { color: isOver ? colors.expense : colors.textSecondary }]}>
                          {formatCurrency(catSummary.spent)} {hasBudget ? `/ ${formatCurrency(catSummary.limit)}` : '(sem teto)'}
                        </Text>
                      </View>
                    </Pressable>

                    <Pressable
                      onPress={() => { setSelectedBudgetCategory(catSummary.categoryId); setBudgetModalVisible(true); }}
                      style={[styles.budgetPill, { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight }]}
                    >
                      <Text style={[styles.budgetPillText, { color: hasBudget ? (isOver ? colors.expense : colors.textPrimary) : colors.textPlaceholder }]}>
                        {hasBudget ? `${Math.round(ratio)}%` : 'Definir'}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </AppCard>

          {/* Seção 3: Contas Fixas e Assinaturas */}
          <AppCard>
            <SectionHeader
              title="Contas Fixas e Assinaturas"
              subtitle="Lançamentos recorrentes monitorados no mês"
              icon="repeat"
              iconBgColor={isDark ? 'rgba(0, 159, 227, 0.2)' : colors.brandTurquoiseLight}
              iconColor={isDark ? colors.accent : colors.headerBg}
            />

            {recurringExpenses.length > 0 ? (
              <View style={{ marginTop: spacing.sm }}>
                {recurringExpenses.map((rec) => {
                  const meta = getCategoryById(rec.categoryId);
                  return (
                    <View key={rec.id} style={[styles.recItem, { backgroundColor: colors.surfaceSubtle }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                        <CategoryBadge categoryId={rec.categoryId} variant="icon" size="sm" />
                        <View>
                          <Text style={[styles.recTitle, { color: colors.textPrimary }]}>{rec.title}</Text>
                          <Text style={[styles.recSub, { color: colors.textSecondary }]}>{meta.label} • Mensal</Text>
                        </View>
                      </View>
                      <Text style={[styles.recAmount, { color: colors.expense }]}>{formatCurrency(rec.amount)}</Text>
                    </View>
                  );
                })}
                <View style={[styles.recFooter, { borderTopColor: colors.borderLight }]}>
                  <Text style={[styles.recFooterLabel, { color: colors.textSecondary }]}>Total fixo mensal:</Text>
                  <Text style={[styles.recFooterTotal, { color: colors.expense }]}>{formatCurrency(totalRecurringAmount)}</Text>
                </View>
              </View>
            ) : (
              <EmptyState iconName="repeat" title="Nenhum gasto fixo cadastrado" description="Cadastre gastos fixos para acompanhar o total aqui." />
            )}
          </AppCard>
        </View>
      </ScrollView>

      {/* Modais */}
      <GoalModal visible={goalModalVisible} editingGoal={editingGoal} onClose={() => setGoalModalVisible(false)} />
      <BudgetModal visible={budgetModalVisible} onClose={() => setBudgetModalVisible(false)} initialCategoryId={selectedBudgetCategory} />

      {/* Dialog Alerta de Categoria */}
      <Modal visible={!!alertCategorySummary} transparent animationType="fade" onRequestClose={() => setAlertCategorySummary(null)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.alertModalBox, { backgroundColor: colors.surface }]}>
            <Feather name="alert-triangle" size={32} color={colors.warning} style={{ alignSelf: 'center', marginBottom: spacing.sm }} />
            <Text style={[styles.alertModalTitle, { color: colors.textPrimary }]}>Atenção ao Orçamento</Text>
            <Text style={[styles.alertModalText, { color: colors.textSecondary }]}>
              {alertCategorySummary && (
                `Você já gastou ${formatCurrency(alertCategorySummary.spent)} da categoria ${getCategoryById(alertCategorySummary.categoryId).label} de um limite de ${formatCurrency(alertCategorySummary.limit)}.`
              )}
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
              <AppButton title="Fechar" variant="outline" onPress={() => setAlertCategorySummary(null)} style={{ flex: 1 }} />
              <AppButton
                title="Ajustar Teto"
                variant="primary"
                onPress={() => {
                  const cat = alertCategorySummary?.categoryId;
                  setAlertCategorySummary(null);
                  if (cat) {
                    setSelectedBudgetCategory(cat);
                    setBudgetModalVisible(true);
                  }
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Limite Global */}
      <Modal visible={globalLimitModalVisible} transparent animationType="fade" onRequestClose={() => setGlobalLimitModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.alertModalBox, { backgroundColor: colors.surface }]}>
            <Text style={[styles.alertModalTitle, { color: colors.textPrimary }]}>Teto Mensal Global</Text>
            <Text style={[styles.alertModalText, { color: colors.textSecondary }]}>
              Defina o valor máximo que você planeja gastar no mês em todas as categorias.
            </Text>
            <AppInput
              label="Valor Limite (R$)"
              value={globalLimitInput}
              onChangeText={setGlobalLimitInput}
              keyboardType="numeric"
              placeholder="R$ 0,00"
              errorMessage={globalLimitError || undefined}
            />
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
              <AppButton title="Cancelar" variant="outline" onPress={() => setGlobalLimitModalVisible(false)} style={{ flex: 1 }} />
              <AppButton title="Salvar" variant="primary" loading={savingGlobalLimit} onPress={handleSaveGlobalLimit} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      <KeyboardDoneAccessory />
    </View>
  );
};

const styles = StyleSheet.create({
  screenRoot: { flex: 1 },
  body: { paddingHorizontal: spacing.md, paddingTop: spacing.md, gap: spacing.md },
  headerBudgetBox: { marginTop: spacing.md, backgroundColor: 'rgba(255, 255, 255, 0.12)', borderRadius: borderRadius.lg, padding: spacing.md },
  headerBudgetTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  headerBudgetTitle: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium, color: 'rgba(255, 255, 255, 0.85)' },
  headerUsageBadge: { backgroundColor: 'rgba(255, 255, 255, 0.2)', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: borderRadius.full },
  headerUsageBadgeText: { fontSize: 11, fontFamily: typography.fontFamily.bold, color: '#FFFFFF', fontWeight: '700' },
  headerBudgetSpent: { fontSize: typography.fontSize.xxl, fontFamily: typography.fontFamily.bold, color: '#FFFFFF', fontWeight: '700' },
  headerBudgetTarget: { fontSize: typography.fontSize.sm, color: 'rgba(255, 255, 255, 0.8)' },
  headerEditBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255, 255, 255, 0.18)', paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: borderRadius.sm },
  headerEditBtnText: { fontSize: 11, color: '#FFFFFF', fontFamily: typography.fontFamily.medium },
  headerRemainingText: { fontSize: 11, color: 'rgba(255, 255, 255, 0.85)' },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  sectionTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionIconCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  addPillBtn: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: borderRadius.full },
  addPillBtnText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  goalCard: { borderWidth: 1, borderRadius: borderRadius.md, padding: spacing.md },
  goalIconCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  goalTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  goalDate: { fontSize: 11 },
  goalPctBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: borderRadius.full },
  goalPctText: { fontSize: 11, fontWeight: '700' },
  goalCurrentAmt: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  goalTargetAmt: { fontSize: typography.fontSize.xs },
  budgetRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
  budgetCatTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.medium },
  budgetSpentText: { fontSize: typography.fontSize.xs },
  budgetPill: { borderWidth: 1, borderRadius: borderRadius.sm, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  budgetPillText: { fontSize: typography.fontSize.xs, fontWeight: '700' },
  recItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.sm, borderRadius: borderRadius.sm, marginBottom: spacing.xs },
  recTitle: { fontSize: typography.fontSize.sm, fontFamily: typography.fontFamily.medium },
  recSub: { fontSize: 11 },
  recAmount: { fontSize: typography.fontSize.sm, fontWeight: '700' },
  recFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, paddingTop: spacing.sm, marginTop: spacing.xs },
  recFooterLabel: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
  recFooterTotal: { fontSize: typography.fontSize.sm, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  alertModalBox: { width: '100%', maxWidth: 360, borderRadius: borderRadius.lg, padding: spacing.lg },
  alertModalTitle: { fontSize: typography.fontSize.md, fontFamily: typography.fontFamily.bold, textAlign: 'center', marginBottom: spacing.xs },
  alertModalText: { fontSize: typography.fontSize.sm, textAlign: 'center', marginBottom: spacing.md },
});

export default PlanningScreen;

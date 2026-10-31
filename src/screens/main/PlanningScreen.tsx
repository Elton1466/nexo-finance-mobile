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
import { borderRadius, MIN_TOUCH_TARGET, spacing, typography, type ThemeColors } from '../../theme';
import { GlobalHeader } from '../../components/GlobalHeader';
import { AppButton } from '../../components/AppButton';
import { AppCard } from '../../components/AppCard';
import { AppInput } from '../../components/AppInput';
import { ProgressBar } from '../../components/ProgressBar';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { KeyboardDoneAccessory } from '../../components/KeyboardDoneAccessory';
import { GoalModal, getGoalPresetByIcon } from '../../components/GoalModal';
import { BudgetModal } from '../../components/BudgetModal';
import { DEFAULT_MONTHLY_GLOBAL_LIMIT, getCategoryById } from '../../constants';
import { formatCurrency, formatCurrencyInput, numberToCurrencyInput, parseCurrencyInput } from '../../utils/currency';
import { isoToBRDate } from '../../utils/date';
import type { MainTabScreenProps } from '../../types/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useFinance } from '../../contexts/FinanceContext';
import { useTheme } from '../../contexts/ThemeContext';
import type { CategoryExpenseSummary, CategoryId, FinancialGoal } from '../../models';

/* ══════════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTE 1: Item de Meta Financeira
   ══════════════════════════════════════════════════════════════════════════════ */
interface GoalCardItemProps {
  goal: FinancialGoal;
  onPress: () => void;
  colors: ThemeColors;
  isDark: boolean;
}

const GoalCardItem: React.FC<GoalCardItemProps> = ({
  goal,
  onPress,
  colors,
  isDark,
}) => {
  const preset = getGoalPresetByIcon(goal.icon);
  const realPct = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const isCompleted = realPct >= 100;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Meta ${goal.title}, acumulado ${formatCurrency(goal.currentAmount)} de ${formatCurrency(goal.targetAmount)}, ${Math.round(realPct)}% concluído. Toque para editar, aportar ou excluir.`}
      style={({ pressed }) => [
        styles.goalCard,
        {
          backgroundColor: isDark ? '#1E293B' : colors.surfaceSubtle,
          borderColor: isDark ? colors.border : colors.borderLight,
        },
        pressed && {
          backgroundColor: isDark ? '#243248' : colors.borderLight,
          opacity: 0.9,
        },
      ]}
    >
      <View style={styles.goalCardRow}>
        <View
          style={[
            styles.goalIconCircle,
            { backgroundColor: isDark ? `${goal.color || preset.color}25` : preset.bgColor },
          ]}
        >
          <Feather name={preset.iconName} size={18} color={goal.color || preset.color} />
        </View>

        <View style={styles.goalContentCol}>
          <View style={styles.goalTopRow}>
            <Text
              style={[styles.goalTitle, { color: isDark ? '#F8FAFC' : colors.textPrimary }]}
              numberOfLines={1}
            >
              {goal.title}
            </Text>
            <View
              style={[
                styles.goalPctPill,
                {
                  backgroundColor: isCompleted
                    ? colors.incomeBg
                    : isDark
                    ? `${goal.color || preset.color}25`
                    : preset.bgColor,
                },
              ]}
            >
              <Text
                style={[
                  styles.goalPctText,
                  { color: isCompleted ? colors.income : goal.color || preset.color },
                ]}
              >
                {Math.round(realPct)}%
              </Text>
            </View>
          </View>

          <ProgressBar
            current={goal.currentAmount}
            target={goal.targetAmount}
            mode="goal"
            barColor={isCompleted ? colors.income : goal.color || preset.color}
            showPercentageLabel={false}
            height={8}
            style={styles.goalProgressBar}
          />

          <View style={styles.goalAmountsRow}>
            <Text style={[styles.goalCurrentText, { color: isDark ? '#CBD5E1' : colors.textSecondary }]}>
              <Text style={[styles.goalSavedStrong, { color: goal.color || preset.color }]}>
                {formatCurrency(goal.currentAmount)}
              </Text>{' '}
              / {formatCurrency(goal.targetAmount)}
            </Text>

            {isCompleted ? (
              <Text style={[styles.goalCompletedText, { color: colors.income }]}>
                Concluída!
              </Text>
            ) : (
              <Text style={[styles.goalRemainingText, { color: isDark ? '#CBD5E1' : colors.textSecondary }]}>
                Faltam {formatCurrency(remaining)}
              </Text>
            )}
          </View>

          {goal.deadline ? (
            <Text style={[styles.goalDeadlineText, { color: isDark ? '#94A3B8' : colors.textMuted }]}>
              Prazo: {isoToBRDate(goal.deadline)}
            </Text>
          ) : null}
        </View>

        <Feather
          name="chevron-right"
          size={16}
          color={isDark ? '#94A3B8' : colors.textSecondary}
          style={styles.goalChevron}
        />
      </View>
    </Pressable>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTE 2: Card de Orçamento por Categoria
   ══════════════════════════════════════════════════════════════════════════════ */
interface BudgetCategoryCardProps {
  item: CategoryExpenseSummary;
  isLast?: boolean;
  onPress: () => void;
  onAlertPress: () => void;
  colors: ThemeColors;
}

const BudgetCategoryCard: React.FC<BudgetCategoryCardProps> = ({
  item,
  isLast = false,
  onPress,
  onAlertPress,
  colors,
}) => {
  const catMeta = getCategoryById(item.categoryId);
  const realPct = item.percentageOfLimit;
  const isOver = item.spent > item.limit && item.limit > 0;
  const isWarning = realPct >= 80 && !isOver;
  const showAlertIcon = isOver || isWarning;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Orçamento de ${catMeta.label}: gasto ${formatCurrency(item.spent)} de ${formatCurrency(item.limit)}, ${Math.round(realPct)}% utilizado. Toque para editar limite.`}
      style={({ pressed }) => [
        styles.budgetCategoryRow,
        !isLast && [styles.budgetCategoryBorder, { borderBottomColor: colors.borderLight }],
        pressed && styles.budgetCategoryPressed,
      ]}
    >
      <View style={styles.budgetCategoryTop}>
        <View style={styles.budgetCategoryLeft}>
          <View style={[styles.catSmallIconCircle, { backgroundColor: catMeta.bgColor }]}>
            <Feather name={catMeta.iconName} size={15} color={catMeta.color} />
          </View>
          <Text style={[styles.budgetCategoryLabel, { color: colors.textPrimary }]}>
            {catMeta.label}
          </Text>
        </View>

        <View style={styles.budgetCategoryRight}>
          {showAlertIcon ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onAlertPress();
              }}
              accessibilityRole="button"
              accessibilityLabel={`Alerta de orçamento em ${catMeta.label}: ${Math.round(realPct)}% atingido. Toque para ver orientação.`}
              hitSlop={10}
              style={[
                styles.warningInteractiveBadge,
                { backgroundColor: isOver ? colors.expenseBg : colors.warningBg },
              ]}
            >
              <Feather
                name="alert-circle"
                size={15}
                color={isOver ? colors.expense : colors.warningDark}
              />
            </Pressable>
          ) : null}

          <Text
            style={[
              styles.budgetCategorySpentText,
              { color: colors.textPrimary },
              isOver && { color: colors.expense },
              isWarning && { color: colors.warningDark },
            ]}
          >
            {formatCurrency(item.spent)}{' '}
            <Text style={[styles.budgetCategoryLimitText, { color: colors.textSecondary }]}>
              / {formatCurrency(item.limit)}
            </Text>
          </Text>
        </View>
      </View>

      <ProgressBar
        current={item.spent}
        target={item.limit}
        mode="budget"
        barColor={catMeta.color}
        height={8}
      />
    </Pressable>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTE 3: Alerta Preventivo de Limite de Orçamento
   ══════════════════════════════════════════════════════════════════════════════ */
interface BudgetAlertDialogProps {
  summary: CategoryExpenseSummary | null;
  onClose: () => void;
  onAdjustLimit: (categoryId: CategoryId) => void;
  colors: ThemeColors;
}

const BudgetAlertDialog: React.FC<BudgetAlertDialogProps> = ({
  summary,
  onClose,
  onAdjustLimit,
  colors,
}) => {
  if (!summary) return null;

  return (
    <Modal visible={Boolean(summary)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.alertBackdrop}>
        <View style={[styles.alertDialog, { backgroundColor: colors.surface }]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar diagnóstico de orçamento"
            style={[styles.alertCloseBtn, { backgroundColor: colors.surfaceSubtle }]}
          >
            <Feather name="x" size={18} color={colors.textSecondary} />
          </Pressable>

          <View
            style={[
              styles.alertIconCircle,
              { backgroundColor: summary.isOverLimit ? colors.expenseBg : colors.warningBg },
            ]}
          >
            <Feather
              name="alert-triangle"
              size={28}
              color={summary.isOverLimit ? colors.expense : colors.warningDark}
            />
          </View>

          <Text style={[styles.alertTitle, { color: colors.textPrimary }]}>
            {summary.isOverLimit
              ? `Limite de ${summary.label} ultrapassado`
              : `Acompanhamento de ${summary.label}`}
          </Text>

          <Text style={[styles.alertMessage, { color: colors.textSecondary }]}>
            Você utilizou{' '}
            <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
              {Math.round(summary.percentageOfLimit ?? 0)}%
            </Text>{' '}
            do orçamento definido para a categoria{' '}
            <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
              {summary.label}
            </Text>{' '}
            neste mês.
          </Text>

          <View style={[styles.alertSummaryBox, { backgroundColor: colors.surfaceSubtle }]}>
            <Text style={[styles.alertSummaryLine, { color: colors.textSecondary }]}>
              Gasto acumulado:{' '}
              <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
                {formatCurrency(summary.spent)}
              </Text>
            </Text>
            <Text style={[styles.alertSummaryLine, { color: colors.textSecondary }]}>
              Limite mensal:{' '}
              <Text style={[styles.alertBold, { color: colors.textPrimary }]}>
                {formatCurrency(summary.limit)}
              </Text>
            </Text>
            <Text style={[styles.alertSummaryLine, { color: colors.textSecondary }]}>
              {summary.isOverLimit ? 'Excedente:' : 'Restante disponível:'}{' '}
              <Text
                style={[
                  styles.alertBold,
                  { color: summary.isOverLimit ? colors.expense : colors.income },
                ]}
              >
                {formatCurrency(Math.abs(summary.limit - summary.spent))}
              </Text>
            </Text>
          </View>

          <View style={styles.alertButtonsRow}>
            <View style={styles.alertBtnCol}>
              <AppButton title="Fechar" variant="outline" onPress={onClose} />
            </View>
            <View style={styles.alertBtnCol}>
              <AppButton
                title="Ajustar limite"
                tone="accent"
                onPress={() => onAdjustLimit(summary.categoryId)}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   SUBCOMPONENTE 4: Modal de Limite Global Mensal
   ══════════════════════════════════════════════════════════════════════════════ */
interface GlobalLimitModalProps {
  visible: boolean;
  onClose: () => void;
  value: string;
  onChangeValue: (val: string) => void;
  error?: string | null;
  loading: boolean;
  onSave: () => Promise<void>;
  colors: ThemeColors;
}

const GlobalLimitModal: React.FC<GlobalLimitModalProps> = ({
  visible,
  onClose,
  value,
  onChangeValue,
  error,
  loading,
  onSave,
  colors,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.alertBackdrop}>
        <View style={[styles.alertDialog, { backgroundColor: colors.surface }]}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar edição de meta mensal"
            style={[styles.alertCloseBtn, { backgroundColor: colors.surfaceSubtle }]}
          >
            <Feather name="x" size={18} color={colors.textSecondary} />
          </Pressable>

          <Text style={[styles.alertTitle, { color: colors.textPrimary }]}>
            Editar Meta Mensal Global
          </Text>
          <Text style={[styles.alertMessage, { color: colors.textSecondary }]}>
            Defina o teto total de gastos planejados para o mês.
          </Text>

          <View style={styles.globalLimitInputWrap}>
            <AppInput
              label="Meta mensal (R$)"
              placeholder="0,00"
              value={value}
              onChangeText={(txt) => onChangeValue(formatCurrencyInput(txt))}
              keyboardType="numeric"
              prefixText="R$"
              errorMessage={error ?? undefined}
            />
          </View>

          <View style={styles.alertButtonsRow}>
            <View style={styles.alertBtnCol}>
              <AppButton title="Cancelar" variant="outline" onPress={onClose} />
            </View>
            <View style={styles.alertBtnCol}>
              <AppButton
                title="Salvar"
                tone="accent"
                loading={loading}
                onPress={() => void onSave()}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

/* ══════════════════════════════════════════════════════════════════════════════
   TELA PRINCIPAL: PlanningScreen
   ══════════════════════════════════════════════════════════════════════════════ */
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

/* ══════════════════════════════════════════════════════════════════════════════
   ESTILOS CONSOLIDADOS
   ══════════════════════════════════════════════════════════════════════════════ */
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
  // Subcomponentes de Metas
  goalCard: {
    borderRadius: borderRadius.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  goalCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  goalIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalContentCol: {
    flex: 1,
  },
  goalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  goalTitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    flex: 1,
    marginRight: spacing.sm,
  },
  goalPctPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  goalPctText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  goalProgressBar: {
    marginBottom: spacing.xs,
  },
  goalAmountsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  goalCurrentText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  goalSavedStrong: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  goalCompletedText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  goalRemainingText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.regular,
  },
  goalDeadlineText: {
    fontSize: 10,
    fontFamily: typography.fontFamily.regular,
    marginTop: 4,
  },
  goalChevron: {
    alignSelf: 'center',
  },
  // Subcomponente de Orçamento por Categoria
  budgetCategoryRow: {
    paddingVertical: spacing.md,
  },
  budgetCategoryBorder: {
    borderBottomWidth: 1,
  },
  budgetCategoryPressed: {
    opacity: 0.8,
  },
  budgetCategoryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  budgetCategoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  budgetCategoryLabel: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  budgetCategoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  warningInteractiveBadge: {
    padding: 3,
    borderRadius: borderRadius.full,
  },
  budgetCategorySpentText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  budgetCategoryLimitText: {
    fontFamily: typography.fontFamily.regular,
  },
  // Diálogos e Modais de Alerta
  alertBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  alertDialog: {
    width: '100%',
    maxWidth: 440,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  alertCloseBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  alertTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  alertMessage: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  alertSummaryBox: {
    width: '100%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: 6,
    marginBottom: spacing.lg,
  },
  alertSummaryLine: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  alertBold: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  alertButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
  },
  alertBtnCol: {
    flex: 1,
  },
  globalLimitInputWrap: {
    width: '100%',
    marginBottom: spacing.md,
  },
});

export default PlanningScreen;

import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  borderRadius,
  spacing,
  typography,
} from '../../../theme';
import { AppCard, KEYBOARD_DISMISS_ACCESSORY_ID } from '../../../components';
import { formatDateInputMask } from '../../../utils';
import { CATEGORIES } from '../../../constants';
import {
  FilterBarProps,
  MonthFilter,
  PERIOD_FILTER_ITEMS,
  TYPE_FILTER_ITEMS,
  TypeFilter,
} from './transactions.types';

export const TransactionsFilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  setSearchQuery,
  typeFilter,
  setTypeFilter,
  monthFilter,
  setMonthFilter,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate,
  selectedCategory,
  setSelectedCategory,
  colors,
  isDark,
}) => {
  return (
    <AppCard>
      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
          ]}
        >
          <Feather name="search" size={18} color={colors.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar por descrição ou título..."
            placeholderTextColor={colors.textPlaceholder}
            style={[styles.searchInput, { color: colors.textPrimary }]}
            inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
            accessibilityLabel="Campo de busca de lançamentos"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              hitSlop={8}
            >
              <Feather name="x-circle" size={18} color={colors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Pílulas de Tipo */}
      <View style={styles.typeFilterRow}>
        {TYPE_FILTER_ITEMS.map((item) => {
          const isActive = typeFilter === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setTypeFilter(item.id as TypeFilter)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filtrar por ${item.label}`}
              style={[
                styles.typeFilterPill,
                { backgroundColor: colors.surfaceSubtle },
                isActive && [
                  styles.typeFilterPillActive,
                  {
                    backgroundColor:
                      item.id === 'income'
                        ? colors.income
                        : item.id === 'expense'
                        ? colors.accent
                        : item.id === 'recurring'
                        ? colors.warning
                        : colors.primary,
                  },
                ],
              ]}
            >
              <Text
                style={[
                  styles.typeFilterPillText,
                  { color: colors.textSecondary },
                  isActive && [
                    styles.typeFilterPillTextActive,
                    (item.id === 'expense' || item.id === 'recurring') && { color: '#081F4D' },
                  ],
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Pílulas de Período */}
      <View style={styles.periodRow}>
        {PERIOD_FILTER_ITEMS.map((m) => {
          const isActive = monthFilter === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => setMonthFilter(m.id as MonthFilter)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filtro de período: ${m.label}`}
              style={[
                styles.periodChip,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                isActive && [
                  styles.periodChipActive,
                  {
                    backgroundColor: isDark ? 'rgba(0, 159, 227, 0.25)' : colors.accentLight,
                    borderColor: colors.accent,
                  },
                ],
              ]}
            >
              <Text
                style={[
                  styles.periodChipText,
                  { color: colors.textSecondary },
                  isActive && [styles.periodChipTextActive, { color: isDark ? colors.accent : colors.primary }],
                ]}
              >
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Campos de Data Personalizada */}
      {monthFilter === 'custom' ? (
        <View
          style={[
            styles.customDateContainer,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
          ]}
        >
          <View style={styles.customDateCol}>
            <Text style={[styles.customDateLabel, { color: colors.textSecondary }]}>
              De (DD/MM/AAAA)
            </Text>
            <TextInput
              value={customStartDate}
              onChangeText={(t) => setCustomStartDate(formatDateInputMask(t))}
              placeholder="01/01/2026"
              placeholderTextColor={colors.textPlaceholder}
              keyboardType="numeric"
              maxLength={10}
              style={[
                styles.customDateInput,
                { backgroundColor: colors.surface, borderColor: colors.borderLight, color: colors.textPrimary },
              ]}
              inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
              accessibilityLabel="Data inicial do filtro"
            />
          </View>

          <View style={styles.customDateCol}>
            <Text style={[styles.customDateLabel, { color: colors.textSecondary }]}>
              Até (DD/MM/AAAA)
            </Text>
            <TextInput
              value={customEndDate}
              onChangeText={(t) => setCustomEndDate(formatDateInputMask(t))}
              placeholder="31/01/2026"
              placeholderTextColor={colors.textPlaceholder}
              keyboardType="numeric"
              maxLength={10}
              style={[
                styles.customDateInput,
                { backgroundColor: colors.surface, borderColor: colors.borderLight, color: colors.textPrimary },
              ]}
              inputAccessoryViewID={KEYBOARD_DISMISS_ACCESSORY_ID}
              accessibilityLabel="Data final do filtro"
            />
          </View>

          {(customStartDate.length > 0 || customEndDate.length > 0) && (
            <Pressable
              onPress={() => {
                setCustomStartDate('');
                setCustomEndDate('');
              }}
              accessibilityRole="button"
              accessibilityLabel="Limpar datas personalizadas"
              style={styles.clearCustomDatesBtn}
            >
              <Feather name="x" size={14} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>
      ) : null}

      {/* Categorias */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryChipsRow}
      >
        <Pressable
          onPress={() => setSelectedCategory('all')}
          accessibilityRole="button"
          accessibilityState={{ selected: selectedCategory === 'all' }}
          accessibilityLabel="Todas as categorias"
          style={[
            styles.categoryFilterChip,
            { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
            selectedCategory === 'all' && [
              styles.categoryFilterChipActive,
              { backgroundColor: colors.primary, borderColor: colors.primary },
            ],
          ]}
        >
          <Text
            style={[
              styles.categoryFilterChipText,
              { color: colors.textSecondary },
              selectedCategory === 'all' && styles.categoryFilterChipTextActive,
            ]}
          >
            Todas
          </Text>
        </Pressable>

        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Categoria ${cat.label}`}
              style={[
                styles.categoryFilterChip,
                { backgroundColor: colors.surfaceSubtle, borderColor: colors.borderLight },
                isActive && [
                  styles.categoryFilterChipActive,
                  {
                    backgroundColor: cat.id === 'receita' ? colors.income : cat.color,
                    borderColor: cat.id === 'receita' ? colors.income : cat.color,
                  },
                ],
              ]}
            >
              <Feather name={cat.iconName} size={13} color={isActive ? '#FFFFFF' : cat.color} />
              <Text
                style={[
                  styles.categoryFilterChipText,
                  { color: colors.textSecondary },
                  isActive && styles.categoryFilterChipTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  searchRow: {
    marginBottom: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  searchInput: {
    flex: 1,
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    paddingVertical: spacing.sm,
  },
  typeFilterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  typeFilterPill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeFilterPillActive: {},
  typeFilterPillText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  typeFilterPillTextActive: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  periodRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  periodChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodChipActive: {},
  periodChipText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    fontWeight: typography.fontWeight.medium,
  },
  periodChipTextActive: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
  customDateContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  customDateCol: {
    flex: 1,
  },
  customDateLabel: {
    fontSize: 10,
    fontFamily: typography.fontFamily.regular,
    marginBottom: 2,
  },
  customDateInput: {
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  clearCustomDatesBtn: {
    padding: 6,
    alignSelf: 'flex-end',
  },
  categoryChipsRow: {
    gap: spacing.xs,
  },
  categoryFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  categoryFilterChipActive: {},
  categoryFilterChipText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
  },
  categoryFilterChipTextActive: {
    color: '#FFFFFF',
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
  },
});

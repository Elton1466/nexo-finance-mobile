import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ThemeColors } from '../theme';
import { formatCurrency } from '../utils/currency';
import type { CategoryId, TransactionType } from '../models';
import { styles } from './TransactionModal.styles';

export interface QuickFrequentPreset {
  id: string;
  title: string;
  amount: number;
  categoryId: CategoryId;
  type: TransactionType;
}

export interface TransactionFrequentShortcutsProps {
  shortcuts: readonly QuickFrequentPreset[];
  onApplyShortcut: (shortcut: QuickFrequentPreset) => void;
  colors: ThemeColors;
  isDark: boolean;
}

export const TransactionFrequentShortcuts: React.FC<TransactionFrequentShortcutsProps> = ({
  shortcuts,
  onApplyShortcut,
  colors,
  isDark,
}) => {
  return (
    <View style={styles.sectionBlock}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
        Preenchimento Rápido (Frequentes)
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.frequentRow}
      >
        {shortcuts.map((shortcut) => (
          <Pressable
            key={shortcut.id}
            onPress={() => onApplyShortcut(shortcut)}
            accessibilityRole="button"
            accessibilityLabel={`Preencher ${shortcut.title} ${formatCurrency(
              shortcut.amount,
            )}`}
            style={({ pressed }) => [
              styles.frequentChip,
              {
                backgroundColor: isDark
                  ? 'rgba(0, 159, 227, 0.2)'
                  : colors.accentLight,
                borderColor: isDark ? colors.accent : colors.accent,
              },
              pressed && { opacity: 0.75 },
            ]}
          >
            <Feather
              name="zap"
              size={12}
              color={isDark ? colors.accent : colors.primary}
            />
            <Text
              style={[
                styles.frequentChipText,
                { color: isDark ? colors.accent : colors.primary },
              ]}
            >
              {shortcut.title} • {formatCurrency(shortcut.amount)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

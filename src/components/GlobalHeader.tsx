import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { headerTitleShadow, spacing, typography } from '../theme';
import { NexoLogo } from './NexoLogo';
import { UserInitialsAvatar } from './UserInitialsAvatar';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import type { RootStackParamList } from '../types/navigation';

export interface GlobalHeaderProps {
  title: string;
  subtitle?: string;
  variant?: 'dashboard' | 'internal';
  showActions?: boolean;
  onPressSettings?: () => void;
  onPressProfile?: () => void;
  userName?: string;
  userEmail?: string;
  avatarUri?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function GlobalHeader({
  title,
  subtitle,
  variant = 'dashboard',
  showActions = true,
  onPressSettings,
  userName,
  userEmail,
  avatarUri,
  children,
  style,
}: GlobalHeaderProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const { colors: themeColors } = useTheme();

  const paddingTop = Math.max(insets.top, 20) + 12;
  const displayName = userName ?? user?.name ?? 'Usuário';

  const handleNavigateToSettings = () => {
    if (onPressSettings) {
      onPressSettings();
    } else {
      navigation.navigate('Settings');
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: themeColors.headerBg,
          paddingTop,
          paddingBottom: children ? spacing.xl : variant === 'dashboard' ? 56 : spacing.xl,
        },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <Pressable
          onPress={handleNavigateToSettings}
          accessibilityRole="button"
          accessibilityLabel="Ir para Configurações"
          style={({ pressed }) => [styles.brandGroup, pressed && { opacity: 0.85 }]}
          hitSlop={8}
        >
          <NexoLogo size={28} variant="icon" forceTheme="dark" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, headerTitleShadow]} numberOfLines={1}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
        </Pressable>

        {showActions && (
          <Pressable
            onPress={handleNavigateToSettings}
            accessibilityRole="button"
            accessibilityLabel="Ir para Configurações"
            style={({ pressed }) => [styles.avatarBtn, pressed && { opacity: 0.8 }]}
            hitSlop={8}
          >
            <UserInitialsAvatar name={displayName} avatarUri={avatarUri ?? user?.avatarUri} size={36} />
          </Pressable>
        )}
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, minHeight: 48 },
  title: { fontSize: typography.fontSize.lg, fontFamily: typography.fontFamily.bold, fontWeight: '700', color: '#FFFFFF' },
  subtitle: { fontSize: typography.fontSize.xs, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
  avatarBtn: { padding: 2, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});

export default GlobalHeader;

import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { borderRadius, headerTitleShadow, spacing, typography } from '../theme';
import { NexoLogo } from './NexoLogo';
import { UserInitialsAvatar } from './UserInitialsAvatar';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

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
  onPressProfile,
  userName,
  userEmail,
  avatarUri,
  children,
  style,
}: GlobalHeaderProps): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { colors: themeColors } = useTheme();
  const [menuVisible, setMenuVisible] = useState(false);

  const paddingTop = Math.max(insets.top, 20) + 12;
  const displayName = userName ?? user?.name ?? 'Usuário';
  const displayEmail = userEmail ?? user?.email ?? '';

  return (
    <>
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
          <View style={styles.brandGroup}>
            <NexoLogo size={28} variant="icon" forceTheme="dark" />
            <View>
              <Text style={[styles.title, headerTitleShadow]} numberOfLines={1}>{title}</Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </View>
          </View>

          {showActions && (
            <Pressable
              onPress={() => setMenuVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="Menu de perfil do usuário"
              style={({ pressed }) => [styles.avatarBtn, pressed && { opacity: 0.8 }]}
            >
              <UserInitialsAvatar name={displayName} avatarUri={avatarUri ?? user?.avatarUri} size={36} />
            </Pressable>
          )}
        </View>

        {children}
      </View>

      {/* Menu Rápido de Perfil */}
      <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
        <Pressable style={styles.menuBackdrop} onPress={() => setMenuVisible(false)}>
          <View style={[styles.menuBox, { backgroundColor: themeColors.surface, borderColor: themeColors.borderLight }]}>
            <View style={styles.userInfoRow}>
              <UserInitialsAvatar name={displayName} avatarUri={avatarUri ?? user?.avatarUri} size={42} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.menuUserName, { color: themeColors.textPrimary }]} numberOfLines={1}>{displayName}</Text>
                <Text style={[styles.menuUserEmail, { color: themeColors.textSecondary }]} numberOfLines={1}>{displayEmail}</Text>
              </View>
            </View>

            <View style={[styles.menuDivider, { backgroundColor: themeColors.borderLight }]} />

            <Pressable
              onPress={() => { setMenuVisible(false); onPressProfile?.(); }}
              style={({ pressed }) => [styles.menuItem, pressed && { backgroundColor: themeColors.surfaceSubtle }]}
            >
              <Feather name="user" size={16} color={themeColors.textPrimary} />
              <Text style={[styles.menuItemText, { color: themeColors.textPrimary }]}>Editar Perfil</Text>
            </Pressable>

            <Pressable
              onPress={() => { setMenuVisible(false); onPressSettings?.(); }}
              style={({ pressed }) => [styles.menuItem, pressed && { backgroundColor: themeColors.surfaceSubtle }]}
            >
              <Feather name="settings" size={16} color={themeColors.textPrimary} />
              <Text style={[styles.menuItemText, { color: themeColors.textPrimary }]}>Configurações</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  title: { fontSize: typography.fontSize.lg, fontFamily: typography.fontFamily.bold, fontWeight: '700', color: '#FFFFFF' },
  subtitle: { fontSize: typography.fontSize.xs, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
  avatarBtn: { padding: 2 },
  menuBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-start', alignItems: 'flex-end', paddingRight: spacing.lg, paddingTop: 60 },
  menuBox: { width: 250, borderRadius: borderRadius.lg, borderWidth: 1, padding: spacing.sm, elevation: 6 },
  userInfoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.xs },
  menuUserName: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.bold, fontWeight: '700' },
  menuUserEmail: { fontSize: 10 },
  menuDivider: { height: 1, marginVertical: spacing.xs },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 10, paddingHorizontal: spacing.sm, borderRadius: borderRadius.sm },
  menuItemText: { fontSize: typography.fontSize.xs, fontFamily: typography.fontFamily.medium },
});

export default GlobalHeader;

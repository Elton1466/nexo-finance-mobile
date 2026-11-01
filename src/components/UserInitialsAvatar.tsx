import React from 'react';
import {
  Image,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';

export function getUserInitials(name?: string | null): string {
  if (!name || typeof name !== 'string') {
    return 'US';
  }

  const cleanName = name.trim().replace(/\s+/g, ' ');
  if (!cleanName) {
    return 'US';
  }

  const parts = cleanName.split(' ');
  if (parts.length >= 2) {
    const firstInitial = parts[0].charAt(0).toUpperCase();
    const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
    return `${firstInitial}${lastInitial}`;
  }

  if (parts[0].length >= 2) {
    return parts[0].substring(0, 2).toUpperCase();
  }

  return parts[0].charAt(0).toUpperCase();
}

export type UserInitialsAvatarTone = 'header' | 'light' | 'brand';

export interface UserInitialsAvatarProps {
  name?: string | null;
  avatarUri?: string | null;
  size?: number;
  tone?: UserInitialsAvatarTone;
  backgroundColor?: string;
  textColor?: string;
  borderWidth?: number;
  borderColor?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const UserInitialsAvatar: React.FC<UserInitialsAvatarProps> = ({
  name,
  avatarUri,
  size = 44,
  tone = 'header',
  backgroundColor,
  textColor,
  borderWidth,
  borderColor,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const initials = getUserInitials(name);
  const fontSize = Math.max(12, Math.round(size * 0.4));

  const resolvedBgColor = (() => {
    if (backgroundColor) return backgroundColor;
    if (tone === 'header') return colors.accent;
    if (tone === 'brand') return colors.primary;
    return colors.primaryLight;
  })();

  const resolvedBorderColor = (() => {
    if (borderColor) return borderColor;
    if (tone === 'header') return '#FFFFFF';
    if (tone === 'brand') return colors.accent;
    return colors.border;
  })();

  const resolvedTextColor = (() => {
    if (textColor) return textColor;
    if (tone === 'header' || tone === 'brand') return '#FFFFFF';
    return colors.primary;
  })();

  const resolvedBorderWidth = borderWidth ?? 1.5;

  if (avatarUri) {
    return (
      <View
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel ?? `Foto de perfil de ${name || 'usuário'}`}
        style={[
          avatarStyles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: resolvedBorderColor,
            borderWidth: resolvedBorderWidth,
            overflow: 'hidden',
          },
          style,
        ]}
      >
        <Image
          source={{ uri: avatarUri }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={
        accessibilityLabel ?? `Avatar com as iniciais ${initials} de ${name || 'usuário'}`
      }
      style={[
        avatarStyles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: resolvedBgColor,
          borderColor: resolvedBorderColor,
          borderWidth: resolvedBorderWidth,
        },
        style,
      ]}
    >
      <Text
        style={[
          avatarStyles.text,
          {
            fontSize,
            lineHeight: Math.round(fontSize * 1.2),
            color: resolvedTextColor,
          },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {initials}
      </Text>
    </View>
  );
};

const avatarStyles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
});

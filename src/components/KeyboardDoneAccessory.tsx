import React from 'react';
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { typography } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import { KEYBOARD_DISMISS_ACCESSORY_ID } from './AppInput';

export { KEYBOARD_DISMISS_ACCESSORY_ID };

export interface KeyboardDoneAccessoryProps {
  nativeID?: string;
  label?: string;
  onPress?: () => void;
}

export const KeyboardDoneAccessory: React.FC<KeyboardDoneAccessoryProps> = ({
  nativeID = KEYBOARD_DISMISS_ACCESSORY_ID,
  label = 'Concluído',
  onPress,
}) => {
  const { isDark } = useTheme();

  if (Platform.OS !== 'ios') {
    return null;
  }

  const handleDismiss = () => {
    if (onPress) {
      onPress();
    } else {
      Keyboard.dismiss();
    }
  };

  return (
    <InputAccessoryView nativeID={nativeID}>
      <View
        style={[
          accessoryStyles.accessoryBar,
          {
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            borderTopColor: isDark ? '#334155' : '#E2E8F0',
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleDismiss}
          style={accessoryStyles.doneButton}
          accessibilityRole="button"
          accessibilityLabel="Concluir e fechar teclado"
          hitSlop={{ top: 8, bottom: 8, left: 16, right: 16 }}
        >
          <Text style={accessoryStyles.doneButtonText}>{label}</Text>
        </TouchableOpacity>
      </View>
    </InputAccessoryView>
  );
};

const accessoryStyles = StyleSheet.create({
  accessoryBar: {
    height: 44,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  doneButton: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    fontFamily: typography.fontFamily.bold,
    fontWeight: typography.fontWeight.bold,
    fontSize: 16,
    color: '#18A4E0',
  },
});

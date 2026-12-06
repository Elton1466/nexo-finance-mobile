import React from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import {
  useFonts,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from '@expo-google-fonts/montserrat';
import {
  Roboto_400Regular,
  Roboto_500Medium,
} from '@expo-google-fonts/roboto';
import { DATABASE_NAME, initializeDatabase } from './src/data/database';
import { runSeedIfNeeded } from './src/data/seed';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { AuthProvider } from './src/contexts/AuthContext';
import { FinanceProvider } from './src/contexts/FinanceContext';
import { AppNavigator } from './src/navigation';
import { colors, spacing, typography } from './src/theme';
import { OfflineBanner } from './src/components/OfflineBanner';
import { KeyboardDoneAccessory } from './src/components/KeyboardDoneAccessory';

async function onInitDatabase(db: SQLiteDatabase): Promise<void> {
  await initializeDatabase(db);
  await runSeedIfNeeded();
}

function AppContent(): React.JSX.Element {
  const { colors: themeColors } = useTheme();

  const content = (
    <>
      <StatusBar style="light" />
      <OfflineBanner />
      <AuthProvider>
        <FinanceProvider>
          <AppNavigator />
          <KeyboardDoneAccessory />
        </FinanceProvider>
      </AuthProvider>
    </>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.webBackdrop, { backgroundColor: themeColors.background }]}>
        <View style={[styles.webShell, { borderColor: themeColors.borderLight }]}>
          {content}
        </View>
      </View>
    );
  }

  return content;
}

export default function App(): React.JSX.Element {
  const [fontsLoaded] = useFonts({
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Roboto_400Regular,
    Roboto_500Medium,
  });

  if (!fontsLoaded) {
    return (
      <SafeAreaProvider>
        <View style={styles.bootContainer}>
          <StatusBar style="dark" />
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.bootText}>Inicializando nexo...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={onInitDatabase}>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bootContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  bootText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  webBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webShell: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
});

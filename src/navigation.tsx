import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import type {
  AuthStackParamList,
  MainTabsParamList,
  RootStackParamList,
} from './types/navigation';
import { useAuth } from './contexts/AuthContext';
import { useFinance } from './contexts/FinanceContext';
import { useTheme } from './contexts/ThemeContext';
import { colors, spacing, typography } from './theme';

import { CustomBottomTab } from './components/CustomBottomTab';
import { TransactionModal } from './components/TransactionModal';
import { SuccessFeedback } from './components/SuccessFeedback';

import { LoginScreen } from './screens/auth/LoginScreen';
import { RegisterScreen } from './screens/auth/RegisterScreen';
import { ForgotPasswordScreen } from './screens/auth/ForgotPasswordScreen';

import { DashboardScreen } from './screens/main/DashboardScreen';
import { PlanningScreen } from './screens/main/PlanningScreen';
import { ReportsScreen } from './screens/main/ReportsScreen';
import { TransactionsScreen } from './screens/main/TransactionsScreen';

import { SettingsScreen } from './screens/settings/SettingsScreen';
import { ProfileEditScreen } from './screens/settings/ProfileEditScreen';

// --- Pilha de Autenticação ---
const AuthNav = createNativeStackNavigator<AuthStackParamList>();

export const AuthStack: React.FC = () => {
  return (
    <AuthNav.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <AuthNav.Screen name="Login" component={LoginScreen} />
      <AuthNav.Screen name="Register" component={RegisterScreen} />
      <AuthNav.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthNav.Navigator>
  );
};

// --- Abas Principais ---
const TabNav = createBottomTabNavigator<MainTabsParamList>();

export const MainTabs: React.FC = () => {
  return (
    <TabNav.Navigator
      initialRouteName="Dashboard"
      tabBar={(props) => <CustomBottomTab {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <TabNav.Screen name="Dashboard" component={DashboardScreen} />
      <TabNav.Screen name="Planning" component={PlanningScreen} />
      <TabNav.Screen name="Reports" component={ReportsScreen} />
      <TabNav.Screen name="Transactions" component={TransactionsScreen} />
    </TabNav.Navigator>
  );
};

// --- Pilha Raiz (App Navigator) ---
const RootStack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { isDark, colors: themeColors } = useTheme();
  const { user, isLoading } = useAuth();
  const {
    showSuccessFeedback,
    successFeedbackMessage,
    setShowSuccessFeedback,
  } = useFinance();

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        background: themeColors.background,
        card: themeColors.surface,
        text: themeColors.textPrimary,
        border: themeColors.border,
        primary: themeColors.accent,
      },
    };
  }, [isDark, themeColors]);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: themeColors.surface }]}>
        <ActivityIndicator size="large" color={themeColors.headerBg} />
        <Text style={[styles.loadingText, { color: themeColors.textSecondary }]}>Carregando suas finanças...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {user ? (
        <>
          <RootStack.Navigator
            initialRouteName="MainTabs"
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          >
            <RootStack.Screen name="MainTabs" component={MainTabs} />
            <RootStack.Screen name="Settings" component={SettingsScreen} />
            <RootStack.Screen
              name="ProfileEdit"
              component={ProfileEditScreen}
            />
          </RootStack.Navigator>

          <TransactionModal />
          <SuccessFeedback
            visible={showSuccessFeedback}
            message={successFeedbackMessage}
            onDismiss={() => setShowSuccessFeedback(false)}
          />
        </>
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  loadingText: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
});

export default AppNavigator;

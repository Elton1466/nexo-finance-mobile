import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';

/**
 * Connectivity hook that tracks network availability in real time.
 */
export function useOnline(): boolean {
  const [online, setOnline] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const isReachable = state.isInternetReachable !== false;
      const isConnected = !!state.isConnected;
      setOnline(isConnected && isReachable);
    });

    return unsubscribe;
  }, []);

  return online;
}

/**
 * Non-blocking offline banner informing users that local SQLite persistence
 * remains fully available without an active internet connection.
 */
export const OfflineBanner: React.FC = () => {
  const isOnline = useOnline();

  if (isOnline) {
    return null;
  }

  return (
    <View style={styles.bannerContainer} accessibilityRole="alert">
      <Feather name="wifi-off" size={16} color="#FFFFFF" style={styles.icon} />
      <Text style={styles.bannerText}>
        Modo offline ativo: você continua gerenciando seus dados locais no SQLite.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    backgroundColor: '#D97706',
    paddingVertical: 6,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  icon: {
    marginRight: 8,
  },
  bannerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
});

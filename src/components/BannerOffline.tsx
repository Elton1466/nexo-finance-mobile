import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useOnline } from '../utils/useOnline';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Banner informativo de desconexão.
 * Implementa as boas práticas de interface da Aula 8:
 * - Avisa de forma discreta sem bloquear a tela;
 * - Informa que os dados locais continuam acessíveis (Offline-first);
 * - Evita mensagens técnicas ou bloqueios.
 */
export const BannerOffline: React.FC = () => {
  const isOnline = useOnline();
  const { colors } = useTheme();

  if (isOnline) {
    return null;
  }

  return (
    <View style={styles.bannerContainer}>
      <Feather name="wifi-off" size={16} color="#FFFFFF" style={styles.icon} />
      <Text style={styles.bannerText}>
        Modo offline ativo: você continua gerenciando seus dados locais no SQLite.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerContainer: {
    backgroundColor: '#D97706', // Âmbar discreto de aviso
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

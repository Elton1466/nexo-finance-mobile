import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

/**
 * Hook de conectividade que observa o status da rede em tempo real.
 * Baseado no conceito de "Conectividade Não Persistente" (Aula 8 - Prof. João Temochko).
 */
export function useOnline(): boolean {
  const [online, setOnline] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      // null (ainda checando alcance da internet) é tratado como conectado
      const isReachable = state.isInternetReachable !== false;
      const isConnected = !!state.isConnected;
      setOnline(isConnected && isReachable);
    });

    return unsubscribe;
  }, []);

  return online;
}

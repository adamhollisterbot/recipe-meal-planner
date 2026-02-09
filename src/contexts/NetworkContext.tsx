import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

interface NetworkContextValue {
  isOnline: boolean;
  isWifi: boolean;
  connectionType: string | null;
}

const NetworkContext = createContext<NetworkContextValue>({
  isOnline: true,
  isWifi: false,
  connectionType: null,
});

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<NetworkContextValue>({
    isOnline: true,
    isWifi: false,
    connectionType: null,
  });

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((netState: NetInfoState) => {
      setState({
        isOnline: netState.isConnected ?? false,
        isWifi: netState.type === 'wifi',
        connectionType: netState.type,
      });
    });

    return unsubscribe;
  }, []);

  return (
    <NetworkContext.Provider value={state}>
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  return useContext(NetworkContext);
}

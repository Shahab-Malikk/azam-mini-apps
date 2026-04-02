'use client';

import { createContext, useContext, useEffect, useState, useMemo, useCallback, ReactNode } from 'react';
import { AzamBridge, type UserInfo, type Balance } from '@/lib/azam-bridge';
import { MockBridge } from '@/lib/mock-bridge';

type BridgeAPI = typeof AzamBridge;

type BridgeContextValue = {
  bridge: BridgeAPI;
  userInfo: UserInfo | null;
  balance: Balance | null;
  refreshBalance: () => Promise<void>;
  isReady: boolean;
  isMock: boolean;
};

const BridgeContext = createContext<BridgeContextValue | null>(null);

export function useBridge() {
  const ctx = useContext(BridgeContext);
  if (!ctx) throw new Error('useBridge must be used within BridgeProvider');
  return ctx;
}

export function BridgeProvider({ children }: { children: ReactNode }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isMock, setIsMock] = useState(false);

  const bridge = useMemo<BridgeAPI>(() => {
    if (process.env.NEXT_PUBLIC_MOCK_BRIDGE === 'true') {
      return MockBridge as unknown as BridgeAPI;
    }
    return AzamBridge;
  }, []);

  const refreshBalance = useCallback(async () => {
    try {
      const b = await bridge.getBalance();
      setBalance(b);
    } catch {
      // Balance refresh failed silently
    }
  }, [bridge]);

  useEffect(() => {
    const useMock = process.env.NEXT_PUBLIC_MOCK_BRIDGE === 'true';
    setIsMock(useMock);

    let cancelled = false;
    async function init() {
      try {
        const [info, bal] = await Promise.all([
          bridge.getUserInfo(),
          bridge.getBalance(),
        ]);
        if (!cancelled) {
          setUserInfo(info);
          setBalance(bal);
          setIsReady(true);
        }
      } catch {
        if (!cancelled) {
          // If live bridge timed out, fall back to mock
          setIsMock(true);
          try {
            const [info, bal] = await Promise.all([
              MockBridge.getUserInfo(),
              MockBridge.getBalance(),
            ]);
            if (!cancelled) {
              setUserInfo(info);
              setBalance(bal);
              setIsReady(true);
            }
          } catch {
            if (!cancelled) setIsReady(true);
          }
        }
      }
    }

    init();
    return () => { cancelled = true; };
  }, [bridge]);

  const value = useMemo<BridgeContextValue>(
    () => ({ bridge, userInfo, balance, refreshBalance, isReady, isMock }),
    [bridge, userInfo, balance, refreshBalance, isReady, isMock]
  );

  return <BridgeContext.Provider value={value}>{children}</BridgeContext.Provider>;
}

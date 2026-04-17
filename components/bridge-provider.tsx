'use client';

import { createContext, useContext, useEffect, useState, useMemo, useCallback, ReactNode } from 'react';
import { AzamBridge, resetBridgePromise, type UserInfo, type Balance } from '@/lib/azam-bridge';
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

function pickInitialBridge(): BridgeAPI {
  if (process.env.NEXT_PUBLIC_MOCK_BRIDGE === 'true') {
    return MockBridge as unknown as BridgeAPI;
  }
  return AzamBridge;
}

export function BridgeProvider({ children }: { children: ReactNode }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isMock, setIsMock] = useState(process.env.NEXT_PUBLIC_MOCK_BRIDGE === 'true');

  // bridge is stateful — switches to MockBridge if the real bridge times out
  const [bridge, setBridge] = useState<BridgeAPI>(pickInitialBridge);

  const refreshBalance = useCallback(async (activeBridge: BridgeAPI) => {
    try {
      const b = await activeBridge.getBalance();
      setBalance(b);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (process.env.NEXT_PUBLIC_MOCK_BRIDGE === 'true') {
        // Already mocked — just fetch initial data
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
        return;
      }

      // Try real bridge first
      try {
        const [info, bal] = await Promise.all([
          AzamBridge.getUserInfo(),
          AzamBridge.getBalance(),
        ]);
        if (!cancelled) {
          setUserInfo(info);
          setBalance(bal);
          setIsReady(true);
          // bridge is already AzamBridge — no change needed
        }
      } catch {
        if (cancelled) return;

        // Real bridge timed out / unavailable → fall back to MockBridge for everything
        resetBridgePromise(); // clear the rejected singleton
        setIsMock(true);
        setBridge(MockBridge as unknown as BridgeAPI); // ← key fix: switch all future calls too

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

    init();
    return () => { cancelled = true; };
  }, []); // run once on mount

  // Expose refreshBalance bound to current bridge
  const refresh = useCallback(() => refreshBalance(bridge), [bridge, refreshBalance]);

  const value = useMemo<BridgeContextValue>(
    () => ({ bridge, userInfo, balance, refreshBalance: refresh, isReady, isMock }),
    [bridge, userInfo, balance, refresh, isReady, isMock]
  );

  return <BridgeContext.Provider value={value}>{children}</BridgeContext.Provider>;
}

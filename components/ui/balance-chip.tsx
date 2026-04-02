'use client';

import { useBridge } from '@/components/bridge-provider';
import { formatTZS } from '@/lib/utils';
import LoadingSpinner from './loading-spinner';

export default function BalanceChip() {
  const { balance, refreshBalance, isReady } = useBridge();

  return (
    <button
      onClick={refreshBalance}
      className="flex items-center gap-2 rounded-full border border-[#00A7BC]/40 bg-[#00A7BC]/10 px-4 py-2 text-sm font-semibold text-[#00A7BC] active:scale-95 transition-transform"
      aria-label="Refresh balance"
    >
      {!isReady || !balance ? (
        <LoadingSpinner size={14} className="text-[#00A7BC]" />
      ) : (
        <>
          <span>{formatTZS(balance.amount)}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M1 4v6h6M23 20v-6h-6" />
            <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15" />
          </svg>
        </>
      )}
    </button>
  );
}

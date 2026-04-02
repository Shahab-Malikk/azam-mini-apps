'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useBridge } from '@/components/bridge-provider';
import ScratchCanvas from '@/components/scratch-canvas';
import Button from '@/components/ui/button';
import BalanceChip from '@/components/ui/balance-chip';
import PrizeBanner from '@/components/prize-banner';
import {
  SCRATCH_PRIZES,
  SCRATCH_ENTRY_FEE,
  pickWeightedPrize,
  seededRNG,
  makeSeed,
} from '@/lib/prize-engine';
import { formatTZS } from '@/lib/utils';

type Phase = 'entry' | 'paying' | 'scratching' | 'revealed' | 'claiming' | 'done';

export default function ScratchCardPage() {
  const { bridge, userInfo, refreshBalance } = useBridge();
  const [phase, setPhase] = useState<Phase>('entry');
  const [prize, setPrize] = useState(() =>
    pickWeightedPrize(SCRATCH_PRIZES, seededRNG(Date.now()))
  );
  const [error, setError] = useState<string | null>(null);

  const handleBuy = async () => {
    setError(null);
    setPhase('paying');
    try {
      const result = await bridge.requestPayment({
        amount: SCRATCH_ENTRY_FEE,
        description: 'Scratch Card entry',
      });
      if (!result.success) {
        setError('Payment failed. Please try again.');
        setPhase('entry');
        return;
      }
      // Determine prize after payment (use txnId as extra entropy)
      const seed = makeSeed(userInfo?.phoneNumber ?? 'guest');
      setPrize(pickWeightedPrize(SCRATCH_PRIZES, seededRNG(seed)));
      await refreshBalance();
      setPhase('scratching');
    } catch {
      setError('Something went wrong. Please try again.');
      setPhase('entry');
    }
  };

  const handleReveal = useCallback(() => {
    setPhase('revealed');
  }, []);

  const handleClaim = async () => {
    if (prize.type === 'none') {
      setPhase('done');
      return;
    }
    setPhase('claiming');
    try {
      if (prize.type === 'cash') {
        await bridge.awardCash({ amount: prize.value, description: 'Scratch Card prize' });
        await bridge.showToast({ message: `🎉 ${formatTZS(prize.value)} added to your wallet!` });
      } else {
        await bridge.awardPoints({ points: prize.value, reason: 'Scratch Card prize' });
        await bridge.showToast({ message: `🎉 ${prize.value} AzamPoints credited!` });
      }
      await bridge.vibrate();
      await refreshBalance();
    } catch { /* ignore */ }
    setPhase('done');
  };

  const handlePlayAgain = () => {
    setPrize(pickWeightedPrize(SCRATCH_PRIZES, seededRNG(Date.now())));
    setPhase('entry');
    setError(null);
  };

  return (
    <main
      className="flex min-h-dvh flex-col"
      style={{ background: 'radial-gradient(ellipse at top, #1A5030 0%, #0A3020 100%)' }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 pt-6 pb-2">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white active:scale-90 transition-transform">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="font-display text-base font-bold text-white">Scratch Card</span>
        </div>
        <BalanceChip />
      </header>

      <div className="flex flex-1 flex-col px-4 pt-4 pb-8">
        <AnimatePresence mode="wait">

          {/* ── Entry / pay gate ────────────────────────────── */}
          {(phase === 'entry' || phase === 'paying') && (
            <motion.div
              key="entry"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-1 flex-col items-center justify-center gap-6"
            >
              {/* Preview card */}
              <div
                className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border-4"
                style={{
                  background: 'linear-gradient(135deg, #C8A84B 0%, #E8C86B 40%, #C8A84B 60%, #A88030 100%)',
                  borderColor: '#A88030',
                }}
              >
                <div className="flex flex-col items-center gap-2">
                  <span className="text-5xl">🃏</span>
                  <span className="font-display text-xl font-bold text-[#3A2000]">Gold Rush</span>
                  <span className="text-sm text-[#5A3A00]/70">Scratch to reveal your prize</span>
                </div>
                {/* Shimmer */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.3) 50%, transparent 60%)',
                    backgroundSize: '200% 100%',
                  }}
                />
              </div>

              {/* Prize info */}
              <div className="w-full rounded-2xl bg-black/20 p-4 border border-white/10">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">Possible Prizes</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {SCRATCH_PRIZES.filter(p => p.type !== 'none').map((p) => (
                    <div key={p.label} className="flex items-center gap-2">
                      <span className="text-[#C8A84B]">•</span>
                      <span className="text-white/70">{p.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-400 text-center">{error}</p>
              )}

              <div className="w-full">
                <Button
                  variant="gold"
                  onClick={handleBuy}
                  loading={phase === 'paying'}
                  className="glow-gold"
                >
                  Buy Card — {formatTZS(SCRATCH_ENTRY_FEE)}
                </Button>
              </div>
            </motion.div>
          )}

          {/* ── Scratching ──────────────────────────────────── */}
          {phase === 'scratching' && (
            <motion.div
              key="scratching"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col items-center justify-center gap-6"
            >
              <div className="text-center">
                <p className="font-display text-xl font-bold text-white">Your Card is Ready!</p>
                <p className="mt-1 text-sm text-white/50">Scratch to reveal your prize</p>
              </div>

              <ScratchCanvas prize={prize} onReveal={handleReveal} />

              <p className="text-xs text-white/30 text-center">
                Scratch 70% to auto-reveal
              </p>
            </motion.div>
          )}

          {/* ── Revealed ────────────────────────────────────── */}
          {phase === 'revealed' && (
            <AnimatePresence>
              <PrizeBanner
                prize={prize}
                onClaim={handleClaim}
                onPlayAgain={handlePlayAgain}
              />
            </AnimatePresence>
          )}

          {/* ── Claiming ────────────────────────────────────── */}
          {phase === 'claiming' && (
            <motion.div
              key="claiming"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-1 flex-col items-center justify-center gap-4"
            >
              <div className="text-6xl animate-spin">⭐</div>
              <p className="text-white/70">Crediting your prize…</p>
            </motion.div>
          )}

          {/* ── Done ────────────────────────────────────────── */}
          {phase === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
            >
              <div className="text-7xl">{prize.type !== 'none' ? '🎉' : '😔'}</div>
              <h2 className="font-display text-2xl font-bold text-white">
                {prize.type !== 'none' ? 'Prize Credited!' : 'Better luck next time!'}
              </h2>
              <div className="flex w-full flex-col gap-3">
                <Button variant="gold" onClick={handlePlayAgain} className="glow-gold">
                  Try Another Card
                </Button>
                <Link href="/" className="btn-ghost flex items-center justify-center rounded-2xl px-6 py-4 font-semibold text-white/80">
                  Back to Games
                </Link>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </main>
  );
}

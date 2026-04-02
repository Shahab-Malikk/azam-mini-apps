'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useBridge } from '@/components/bridge-provider';
import SpinWheel, { type SpinWheelHandle } from '@/components/spin-wheel';
import Button from '@/components/ui/button';
import BalanceChip from '@/components/ui/balance-chip';
import PrizeBanner from '@/components/prize-banner';
import {
  SPIN_PRIZES,
  SPIN_ENTRY_FEE,
  pickWeightedPrize,
  seededRNG,
  makeSeed,
  type Prize,
} from '@/lib/prize-engine';
import { formatTZS } from '@/lib/utils';

type Phase = 'idle' | 'confirming' | 'paying' | 'spinning' | 'result' | 'awarding' | 'done';

export default function SpinWinPage() {
  const { bridge, userInfo, refreshBalance } = useBridge();
  const wheelRef = useRef<SpinWheelHandle>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [prize, setPrize] = useState<Prize | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSpin = useCallback(async () => {
    setError(null);
    setPhase('paying');

    try {
      const result = await bridge.requestPayment({
        amount: SPIN_ENTRY_FEE,
        description: 'Spin & Win entry fee',
      });

      if (!result.success) {
        setError('Payment failed. Please try again.');
        setPhase('idle');
        return;
      }

      await refreshBalance();

      // Pick prize
      const seed = makeSeed(userInfo?.phoneNumber ?? 'guest');
      const rng = seededRNG(seed);
      const selectedPrize = pickWeightedPrize(SPIN_PRIZES, rng);
      const idx = SPIN_PRIZES.indexOf(selectedPrize);

      setPrize(selectedPrize);
      setPhase('spinning');

      // Animate wheel
      await wheelRef.current?.spinTo(idx);
      await bridge.vibrate();
      setPhase('result');

    } catch {
      setError('Something went wrong. Please try again.');
      setPhase('idle');
    }
  }, [bridge, userInfo, refreshBalance]);

  const handleClaim = useCallback(async () => {
    if (!prize || prize.type === 'none') {
      setPhase('done');
      return;
    }
    setPhase('awarding');
    try {
      if (prize.type === 'cash') {
        await bridge.awardCash({ amount: prize.value, description: 'Spin & Win prize' });
        await bridge.showToast({ message: `🎰 You won ${formatTZS(prize.value)}!` });
      } else {
        await bridge.awardPoints({ points: prize.value, reason: 'Spin & Win' });
        await bridge.showToast({ message: `🎰 You won ${prize.value} AzamPoints!` });
      }
      await refreshBalance();
    } catch { /* ignore */ }
    setPhase('done');
  }, [prize, bridge, refreshBalance]);

  const handlePlayAgain = useCallback(() => {
    setPrize(null);
    setPhase('idle');
    setError(null);
  }, []);

  return (
    <main
      className="flex min-h-dvh flex-col"
      style={{ background: 'radial-gradient(ellipse at top, #3A0070 0%, #100020 100%)' }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 pt-6 pb-2">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white active:scale-90 transition-transform">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="font-display text-base font-bold text-white">Spin &amp; Win</span>
        </div>
        <BalanceChip />
      </header>

      <div className="flex flex-1 flex-col items-center px-4 pt-2 pb-8">

        {/* Neon title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 text-center"
        >
          <h1
            className="font-display text-3xl font-bold"
            style={{
              color: '#FFD700',
              textShadow: '0 0 20px rgba(255,215,0,0.6), 0 0 40px rgba(255,215,0,0.3)',
            }}
          >
            Vegas Night 🎰
          </h1>
          <p className="mt-1 text-sm text-white/50">
            Entry: {formatTZS(SPIN_ENTRY_FEE)} · Spin to win big
          </p>
        </motion.div>

        {/* Wheel */}
        <div className="relative mb-6 flex items-center justify-center">
          {/* Glow rings */}
          <div
            className="absolute rounded-full"
            style={{
              width: 340,
              height: 340,
              background: 'radial-gradient(ellipse, rgba(106,13,173,0.3) 0%, transparent 70%)',
            }}
          />
          <SpinWheel ref={wheelRef} prizes={SPIN_PRIZES} size={300} />
        </div>

        {/* Prize segments legend */}
        <div className="mb-6 flex gap-4 text-xs text-white/50">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-[#FFD700]" />
            <span>Cash</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-[#00E5FF]" />
            <span>Points</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-white/20" />
            <span>Try Again</span>
          </div>
        </div>

        {/* CTA */}
        <AnimatePresence mode="wait">
          {(phase === 'idle' || phase === 'paying') && (
            <motion.div
              key="cta"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full"
            >
              {error && <p className="mb-3 text-center text-sm text-red-400">{error}</p>}
              <Button
                variant="gold"
                onClick={handleSpin}
                loading={phase === 'paying'}
                className="glow-gold text-lg font-bold"
              >
                🎰 Spin! — {formatTZS(SPIN_ENTRY_FEE)}
              </Button>
            </motion.div>
          )}

          {phase === 'spinning' && (
            <motion.div
              key="spinning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <p
                className="font-display text-lg font-bold animate-pulse"
                style={{ color: '#FFD700' }}
              >
                Spinning…
              </p>
            </motion.div>
          )}

          {phase === 'awarding' && (
            <motion.div
              key="awarding"
              className="text-center text-white/70"
            >
              Crediting your prize…
            </motion.div>
          )}
        </AnimatePresence>

        {/* Done state */}
        {phase === 'done' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex w-full flex-col gap-3 mt-4"
          >
            <Button variant="gold" onClick={handlePlayAgain} className="glow-gold">
              Spin Again — {formatTZS(SPIN_ENTRY_FEE)}
            </Button>
            <Link href="/" className="btn-ghost flex items-center justify-center rounded-2xl px-6 py-4 font-semibold text-white/80">
              Back to Games
            </Link>
          </motion.div>
        )}
      </div>

      {/* Prize result overlay */}
      <AnimatePresence>
        {phase === 'result' && prize && (
          <PrizeBanner
            prize={prize}
            onClaim={handleClaim}
            onPlayAgain={handlePlayAgain}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

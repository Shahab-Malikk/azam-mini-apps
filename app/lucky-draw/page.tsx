'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useBridge } from '@/components/bridge-provider';
import TicketCard from '@/components/ticket-card';
import Button from '@/components/ui/button';
import BalanceChip from '@/components/ui/balance-chip';
import {
  LUCKY_DRAW_PRIZES,
  TICKET_PRICE,
  MAX_TICKETS,
  generateTicketNumber,
  pickWeightedPrize,
  seededRNG,
} from '@/lib/prize-engine';
import { formatTZS, simpleHash } from '@/lib/utils';

type Phase = 'buy' | 'paying' | 'tickets' | 'checking' | 'result' | 'done';

// Get ms until next midnight Tanzania time (UTC+3)
function getMsUntilNextDraw(): number {
  const now = new Date();
  const tz = 'Africa/Dar_es_Salaam';
  const tzNow = new Date(now.toLocaleString('en-US', { timeZone: tz }));
  const nextMidnight = new Date(tzNow);
  nextMidnight.setHours(24, 0, 0, 0);
  return nextMidnight.getTime() - tzNow.getTime();
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getDrawDateString(): string {
  const now = new Date();
  return now.toLocaleDateString('en-TZ', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function LuckyDrawPage() {
  const { bridge, userInfo, refreshBalance } = useBridge();
  const [phase, setPhase] = useState<Phase>('buy');
  const [ticketCount, setTicketCount] = useState(1);
  const [tickets, setTickets] = useState<string[]>([]);
  const [countdown, setCountdown] = useState(getMsUntilNextDraw());
  const [error, setError] = useState<string | null>(null);
  const [winPrize, setWinPrize] = useState<(typeof LUCKY_DRAW_PRIZES)[0] | null>(null);

  // Countdown tick
  useEffect(() => {
    const timer = setInterval(() => setCountdown(getMsUntilNextDraw()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleBuyTickets = useCallback(async () => {
    setError(null);
    setPhase('paying');
    try {
      const result = await bridge.requestPayment({
        amount: ticketCount * TICKET_PRICE,
        description: `${ticketCount} Lucky Draw ticket${ticketCount > 1 ? 's' : ''}`,
      });
      if (!result.success) {
        setError('Payment failed. Please try again.');
        setPhase('buy');
        return;
      }
      // Generate tickets
      const phone = userInfo?.phoneNumber ?? 'guest';
      const now = Date.now();
      const generated = Array.from({ length: ticketCount }, (_, i) =>
        generateTicketNumber(phone, now, i)
      );
      setTickets(generated);
      await refreshBalance();
      setPhase('tickets');
    } catch {
      setError('Something went wrong. Please try again.');
      setPhase('buy');
    }
  }, [bridge, ticketCount, userInfo, refreshBalance]);

  const handleCheckResult = useCallback(() => {
    setPhase('checking');
    // Deterministic result: seed from today's date + phone hash
    const phone = userInfo?.phoneNumber ?? 'guest';
    const today = new Date().toISOString().slice(0, 10);
    const seed = simpleHash(today + phone) ^ tickets.length;
    const rng = seededRNG(seed);

    // Each ticket gets a chance; any win = overall win
    let best = LUCKY_DRAW_PRIZES[LUCKY_DRAW_PRIZES.length - 1]; // default 'No Prize'
    for (let i = 0; i < tickets.length; i++) {
      const result = pickWeightedPrize(LUCKY_DRAW_PRIZES, rng);
      if (result.type !== 'none' && (best.type === 'none' || result.value > best.value)) {
        best = result;
      }
    }

    setTimeout(() => {
      setWinPrize(best);
      setPhase('result');
    }, 2000);
  }, [tickets, userInfo]);

  const handleClaimResult = useCallback(async () => {
    if (!winPrize || winPrize.type === 'none') {
      setPhase('done');
      return;
    }
    try {
      if (winPrize.type === 'cash') {
        await bridge.awardCash({ amount: winPrize.value, description: 'Lucky Draw prize' });
        await bridge.showToast({ message: `🎟️ You won ${formatTZS(winPrize.value)}!` });
      } else {
        await bridge.awardPoints({ points: winPrize.value, reason: 'Lucky Draw' });
        await bridge.showToast({ message: `🎟️ You won ${winPrize.value} AzamPoints!` });
      }
      await bridge.vibrate();
      await refreshBalance();
    } catch { /* ignore */ }
    setPhase('done');
  }, [winPrize, bridge, refreshBalance]);

  const drawDate = getDrawDateString();
  const totalCost = ticketCount * TICKET_PRICE;

  return (
    <main
      className="flex min-h-dvh flex-col"
      style={{ background: 'radial-gradient(ellipse at top, #4A0000 0%, #1A0000 100%)' }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 pt-6 pb-2">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white active:scale-90 transition-transform">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="font-display text-base font-bold text-white">Lucky Draw</span>
        </div>
        <BalanceChip />
      </header>

      <div className="flex flex-1 flex-col px-4 pt-2 pb-8">
        <AnimatePresence mode="wait">

          {/* ── Buy tickets ─────────────────────────────────── */}
          {(phase === 'buy' || phase === 'paying') && (
            <motion.div
              key="buy"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-1 flex-col gap-5"
            >
              {/* Jackpot banner */}
              <div
                className="rounded-2xl p-5 text-center"
                style={{ background: 'linear-gradient(135deg, #4A0000, #8B0000)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Today&apos;s Jackpot</p>
                <p
                  className="font-display mt-1 text-4xl font-bold"
                  style={{ color: '#FFD700', textShadow: '0 0 20px rgba(255,215,0,0.5)' }}
                >
                  TZS 50,000
                </p>
                <p className="mt-1 text-xs text-white/50">Draw at midnight Tanzania time</p>
              </div>

              {/* Countdown */}
              <div className="text-center">
                <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Next draw in</p>
                <p
                  className="font-display text-3xl font-bold tabular-nums tracking-wider"
                  style={{ color: '#FFD700' }}
                >
                  {formatCountdown(countdown)}
                </p>
              </div>

              {/* Ticket count selector */}
              <div className="rounded-2xl bg-white/5 p-4 border border-white/10">
                <p className="text-sm font-semibold text-white/70 mb-4">How many tickets?</p>
                <div className="flex items-center justify-between gap-3">
                  {Array.from({ length: MAX_TICKETS }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => setTicketCount(n)}
                      className="flex flex-1 flex-col items-center justify-center rounded-xl py-3 transition-all font-bold"
                      style={{
                        background: ticketCount === n ? '#CC0000' : 'rgba(255,255,255,0.05)',
                        color: ticketCount === n ? '#FFF8E7' : 'rgba(255,255,255,0.5)',
                        border: ticketCount === n ? '2px solid #FFD700' : '2px solid transparent',
                      }}
                    >
                      <span className="text-lg">{n}</span>
                      <span className="text-[10px] mt-0.5">{ticketCount === n ? '✓' : ''}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-white/50">{ticketCount} ticket{ticketCount > 1 ? 's' : ''} × {formatTZS(TICKET_PRICE)}</span>
                  <span className="font-bold text-white">{formatTZS(totalCost)}</span>
                </div>
              </div>

              {/* Prizes table */}
              <div className="rounded-2xl bg-white/5 p-4 border border-white/10">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">Prize Table</p>
                <div className="flex flex-col gap-2">
                  {LUCKY_DRAW_PRIZES.filter(p => p.type !== 'none').map((p) => (
                    <div key={p.label} className="flex items-center justify-between">
                      <span className="text-sm text-white/70">{p.label}</span>
                      <span className="text-xs text-white/30">≈{Math.round(p.weight)}% chance</span>
                    </div>
                  ))}
                </div>
              </div>

              {error && <p className="text-sm text-red-400 text-center">{error}</p>}

              <Button
                variant="gold"
                onClick={handleBuyTickets}
                loading={phase === 'paying'}
                className="glow-gold"
              >
                🎟️ Buy {ticketCount} Ticket{ticketCount > 1 ? 's' : ''} — {formatTZS(totalCost)}
              </Button>
            </motion.div>
          )}

          {/* ── Tickets revealed ────────────────────────────── */}
          {phase === 'tickets' && (
            <motion.div
              key="tickets"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col gap-4"
            >
              <div className="text-center">
                <p className="font-display text-xl font-bold text-white">Your Tickets 🎟️</p>
                <p className="mt-1 text-sm text-white/50">Good luck in tonight&apos;s draw!</p>
              </div>

              <div className="flex flex-col gap-3">
                {tickets.map((t, i) => (
                  <motion.div
                    key={t}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                  >
                    <TicketCard ticketNumber={t} drawDate={drawDate} index={i} />
                  </motion.div>
                ))}
              </div>

              <div className="mt-2 rounded-xl bg-white/5 p-3 text-center border border-white/10">
                <p className="text-xs text-white/50">
                  Draw tonight at midnight Tanzania time (UTC+3)
                </p>
                <p
                  className="font-display text-xl font-bold tabular-nums mt-1"
                  style={{ color: '#FFD700' }}
                >
                  {formatCountdown(countdown)}
                </p>
              </div>

              <Button
                variant="danger"
                onClick={handleCheckResult}
                className="mt-2"
              >
                Check My Result Now
              </Button>
              <p className="text-center text-xs text-white/30">
                (Early preview — final results announced at draw time)
              </p>
            </motion.div>
          )}

          {/* ── Checking ────────────────────────────────────── */}
          {phase === 'checking' && (
            <motion.div
              key="checking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="text-6xl"
              >
                🎰
              </motion.div>
              <div>
                <p className="font-display text-xl font-bold text-white">Checking results…</p>
                <p className="mt-1 text-sm text-white/50">Drawing the lucky numbers</p>
              </div>
            </motion.div>
          )}

          {/* ── Result ──────────────────────────────────────── */}
          {phase === 'result' && winPrize && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
            >
              <div className="text-8xl">
                {winPrize.type !== 'none' ? '🏆' : '😔'}
              </div>
              <div>
                <p className="text-white/60 text-sm uppercase tracking-widest font-semibold">
                  {winPrize.type !== 'none' ? 'Winner!' : 'Not this time'}
                </p>
                {winPrize.type !== 'none' ? (
                  <p
                    className="font-display mt-2 text-4xl font-bold"
                    style={{ color: '#FFD700', textShadow: '0 0 20px rgba(255,215,0,0.5)' }}
                  >
                    {winPrize.type === 'cash' ? formatTZS(winPrize.value) : `${winPrize.value} Points`}
                  </p>
                ) : (
                  <p className="mt-2 text-xl text-white/60">Better luck next time!</p>
                )}
              </div>

              <div className="flex w-full flex-col gap-3">
                {winPrize.type !== 'none' && (
                  <Button variant="gold" onClick={handleClaimResult} className="glow-gold">
                    Claim Prize
                  </Button>
                )}
                <Button variant={winPrize.type !== 'none' ? 'ghost' : 'primary'} onClick={() => setPhase('buy')} style={winPrize.type === 'none' ? { background: '#CC0000' } : {}}>
                  Try Again
                </Button>
              </div>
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
              <div className="text-7xl">{winPrize?.type !== 'none' ? '🎉' : '🎟️'}</div>
              <h2 className="font-display text-2xl font-bold text-white">
                {winPrize?.type !== 'none' ? 'Prize Credited!' : 'Come back tomorrow!'}
              </h2>
              <div className="flex w-full flex-col gap-3">
                <Button variant="gold" onClick={() => { setPhase('buy'); setTickets([]); setWinPrize(null); }} className="glow-gold">
                  Buy More Tickets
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

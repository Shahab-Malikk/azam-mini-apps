'use client';

import { useBridge } from '@/components/bridge-provider';
import BalanceChip from '@/components/ui/balance-chip';
import GameCard from '@/components/game-card';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { SPIN_ENTRY_FEE, SCRATCH_ENTRY_FEE, TICKET_PRICE } from '@/lib/prize-engine';
import { formatTZS } from '@/lib/utils';

const GAMES = [
  {
    title: 'Spin & Win',
    subtitle: 'Spin the wheel, win big',
    emoji: '🎰',
    href: '/spin-win',
    gradient: 'linear-gradient(135deg, #3A0070 0%, #6A0DAD 50%, #100020 100%)',
    entryFee: SPIN_ENTRY_FEE,
    badge: 'Hot 🔥',
  },
  {
    title: 'Scratch Card',
    subtitle: 'Scratch to reveal your prize',
    emoji: '🃏',
    href: '/scratch-card',
    gradient: 'linear-gradient(135deg, #1A5030 0%, #0A3020 100%)',
    entryFee: SCRATCH_ENTRY_FEE,
  },
  {
    title: 'Quiz Trivia',
    subtitle: 'Answer & earn AzamPoints',
    emoji: '🧠',
    href: '/quiz',
    gradient: 'linear-gradient(135deg, #0A2040 0%, #020B18 100%)',
    isFree: true,
    badge: 'Free',
  },
  {
    title: 'Lucky Draw',
    subtitle: 'Buy tickets, win the jackpot',
    emoji: '🎟️',
    href: '/lucky-draw',
    gradient: 'linear-gradient(135deg, #4A0000 0%, #1A0000 100%)',
    entryFee: TICKET_PRICE,
  },
];

export default function HomePage() {
  const { userInfo, balance, isReady, isMock, bridge } = useBridge();

  const handleClose = () => bridge.closeMiniApp();

  return (
    <main
      className="flex min-h-dvh flex-col"
      style={{ background: 'radial-gradient(ellipse at top, #1A1040 0%, #0B0B1E 100%)' }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 pt-safe pb-2 pt-6">
        <div className="flex items-center gap-2">
          {/* AzamPesa wordmark */}
          <span className="font-display text-lg font-bold" style={{ color: '#00A7BC' }}>
            AzamPesa
          </span>
          <span className="rounded-full bg-[#7C4DFF]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#7C4DFF]">
            Games
          </span>
        </div>
        <div className="flex items-center gap-3">
          <BalanceChip />
          <button
            onClick={handleClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70 active:scale-90 transition-transform"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </header>

      {/* Greeting */}
      <div className="px-4 pt-4 pb-2">
        {!isReady ? (
          <div className="flex items-center gap-2 text-white/50">
            <LoadingSpinner size={16} className="text-white/50" />
            <span className="text-sm">Loading…</span>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-white">
              Hello, {userInfo?.firstName ?? 'there'} 👋
            </h1>
            <p className="mt-1 text-sm text-white/50">
              {balance ? `Wallet: ${formatTZS(balance.amount)}` : 'Pick a game and play!'}
            </p>
          </>
        )}
        {isMock && (
          <span className="mt-2 inline-block rounded-full bg-yellow-500/20 px-2 py-0.5 text-[10px] font-semibold text-yellow-400">
            DEV MODE
          </span>
        )}
      </div>

      {/* Section title */}
      <div className="px-4 pb-3 pt-4">
        <h2 className="font-display text-sm font-semibold uppercase tracking-widest text-white/40">
          Choose a Game
        </h2>
      </div>

      {/* 2×2 Game Grid */}
      <div className="grid grid-cols-2 gap-3 px-4 pb-8">
        {GAMES.map((game) => (
          <GameCard key={game.href} {...game} />
        ))}
      </div>

      {/* Star decorations */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: `${1 + (i % 3)}px`,
              height: `${1 + (i % 3)}px`,
              top: `${(i * 3.7) % 100}%`,
              left: `${(i * 3.3 + 10) % 100}%`,
              opacity: 0.1 + (i % 5) * 0.05,
            }}
          />
        ))}
      </div>
    </main>
  );
}

'use client';

import { motion } from 'framer-motion';
import Button from './ui/button';
import { formatTZS } from '@/lib/utils';
import type { Prize } from '@/lib/prize-engine';

type Props = {
  prize: Prize;
  onClaim: () => void;
  onPlayAgain?: () => void;
};

export default function PrizeBanner({ prize, onClaim, onPlayAgain }: Props) {
  const isWin = prize.type !== 'none';

  return (
    <motion.div
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '100%' }}
      transition={{ type: 'spring', damping: 20, stiffness: 200 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{
        background: isWin
          ? 'radial-gradient(ellipse at center, #2A1A00 0%, #0A0A00 100%)'
          : 'radial-gradient(ellipse at center, #1A1A2E 0%, #0B0B1E 100%)',
      }}
    >
      {/* Confetti dots — CSS only */}
      {isWin && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -20, x: `${(i * 5.26) % 100}vw`, opacity: 1 }}
              animate={{ y: '110vh', rotate: 720, opacity: 0 }}
              transition={{ duration: 2.5 + (i % 5) * 0.3, delay: i * 0.05, ease: 'easeIn' }}
              className="absolute h-3 w-3 rounded-sm"
              style={{
                background: ['#FFD700', '#FF4500', '#00A7BC', '#7C4DFF', '#FF69B4'][i % 5],
                left: `${(i * 5.26) % 100}%`,
              }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6 text-center">
        {/* Icon */}
        <div className="text-7xl">{isWin ? '🎉' : '😔'}</div>

        {/* Title */}
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-white/60">
            {isWin ? 'You Won!' : 'Better Luck Next Time'}
          </p>
          {isWin && (
            <p
              className="font-display mt-2 text-5xl font-bold"
              style={{ color: '#FFD700' }}
            >
              {prize.type === 'cash'
                ? formatTZS(prize.value)
                : `${prize.value.toLocaleString()} Points`}
            </p>
          )}
          {!isWin && (
            <p className="mt-2 text-lg text-white/60">Try your luck again!</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex w-full flex-col gap-3">
          {isWin && (
            <Button variant="gold" onClick={onClaim} className="glow-gold">
              Collect Prize
            </Button>
          )}
          {onPlayAgain && (
            <Button variant={isWin ? 'ghost' : 'primary'} onClick={onPlayAgain}>
              Play Again
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

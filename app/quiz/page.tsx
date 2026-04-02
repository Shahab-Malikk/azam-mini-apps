'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useBridge } from '@/components/bridge-provider';
import QuizQuestion from '@/components/quiz-question';
import Button from '@/components/ui/button';
import BalanceChip from '@/components/ui/balance-chip';
import { pickRandomQuestions, POINTS_PER_CORRECT, PERFECT_SCORE_BONUS } from '@/lib/quiz-data';

const TOTAL_QUESTIONS = 5;
const TIME_LIMIT = 15;

type Phase = 'intro' | 'playing' | 'awarding' | 'result';

export default function QuizPage() {
  const { bridge } = useBridge();
  const [phase, setPhase] = useState<Phase>('intro');
  const [questions] = useState(() => pickRandomQuestions(TOTAL_QUESTIONS));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [awarding, setAwarding] = useState(false);
  const [awarded, setAwarded] = useState(false);

  const handleAnswer = useCallback((correct: boolean) => {
    if (correct) {
      setScore((s) => s + POINTS_PER_CORRECT);
      setCorrectCount((c) => c + 1);
    }
    setCurrentIndex((i) => {
      if (i + 1 >= TOTAL_QUESTIONS) {
        setPhase('awarding');
        return i;
      }
      return i + 1;
    });
  }, []);

  const handleAward = async () => {
    const perfect = correctCount === TOTAL_QUESTIONS;
    const totalPoints = score + (perfect ? PERFECT_SCORE_BONUS : 0);
    if (totalPoints === 0) {
      setPhase('result');
      return;
    }
    setAwarding(true);
    try {
      await bridge.awardPoints({ points: totalPoints, reason: 'Quiz completion' });
      await bridge.showToast({ message: `You earned ${totalPoints} AzamPoints! 🎉` });
    } catch { /* ignore */ }
    setAwarding(false);
    setAwarded(true);
    setPhase('result');
  };

  const isPlaying = phase === 'playing';

  return (
    <main
      className="flex min-h-dvh flex-col"
      style={{ background: 'radial-gradient(ellipse at top, #0A2040 0%, #020B18 100%)' }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-4 pt-6 pb-2">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white active:scale-90 transition-transform">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Link>
          <span className="font-display text-base font-bold text-white">Quiz Trivia</span>
        </div>
        <BalanceChip />
      </header>

      <div className="flex flex-1 flex-col px-4 pt-4 pb-8">
        <AnimatePresence mode="wait">

          {/* ── Intro ──────────────────────────────────────── */}
          {phase === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
            >
              <div className="text-8xl">🧠</div>
              <div>
                <h1 className="font-display text-3xl font-bold text-white">The Arena</h1>
                <p className="mt-2 text-white/60">5 questions · 15 seconds each</p>
              </div>
              <div className="w-full rounded-2xl bg-[#0D2137] p-4 text-left border border-[#1E5799]/30">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                  <span className="text-sm text-white/60">Per correct answer</span>
                  <span className="font-bold text-[#00B4FF]">+100 Points</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                  <span className="text-sm text-white/60">Perfect score bonus</span>
                  <span className="font-bold text-[#FFD700]">+50 Points</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/60">Max possible</span>
                  <span className="font-bold text-white">550 Points</span>
                </div>
              </div>
              <span className="inline-block rounded-full bg-[#1A5C2A]/40 px-4 py-1.5 text-sm font-semibold text-green-400">
                FREE to play — No entry fee!
              </span>
              <Button variant="primary" onClick={() => setPhase('playing')} className="mt-2" style={{ background: '#1E5799' }}>
                Start Quiz
              </Button>
            </motion.div>
          )}

          {/* ── Playing ────────────────────────────────────── */}
          {isPlaying && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col"
            >
              {/* Score tracker */}
              <div className="mb-4 flex items-center justify-between rounded-xl bg-[#0D2137] px-4 py-2 border border-[#1E5799]/20">
                <span className="text-xs text-white/50">Score</span>
                <span className="font-display font-bold text-[#00B4FF]">{score} pts</span>
              </div>

              <QuizQuestion
                question={questions[currentIndex]}
                questionNumber={currentIndex + 1}
                totalQuestions={TOTAL_QUESTIONS}
                timeLimit={TIME_LIMIT}
                onAnswer={handleAnswer}
              />
            </motion.div>
          )}

          {/* ── Awarding ───────────────────────────────────── */}
          {phase === 'awarding' && (
            <motion.div
              key="awarding"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
            >
              <div className="text-7xl">{correctCount >= 4 ? '🏆' : correctCount >= 2 ? '🎯' : '📚'}</div>
              <div>
                <p className="text-white/60 text-sm uppercase tracking-widest font-semibold">Quiz Complete</p>
                <p className="font-display mt-2 text-5xl font-bold text-[#00B4FF]">
                  {correctCount}/{TOTAL_QUESTIONS}
                </p>
                <p className="mt-1 text-white/60">correct answers</p>
              </div>

              <div className="w-full rounded-2xl bg-[#0D2137] p-4 border border-[#1E5799]/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white/60">{correctCount} correct × 100</span>
                  <span className="font-semibold text-white">{score} pts</span>
                </div>
                {correctCount === TOTAL_QUESTIONS && (
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[#FFD700]">Perfect score bonus!</span>
                    <span className="font-semibold text-[#FFD700]">+{PERFECT_SCORE_BONUS} pts</span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <span className="font-semibold text-white">Total</span>
                  <span className="font-display text-xl font-bold text-[#00B4FF]">
                    {score + (correctCount === TOTAL_QUESTIONS ? PERFECT_SCORE_BONUS : 0)} pts
                  </span>
                </div>
              </div>

              <Button variant="primary" onClick={handleAward} loading={awarding} style={{ background: '#1E5799' }}>
                {score === 0 ? 'Finish' : 'Claim Points'}
              </Button>
            </motion.div>
          )}

          {/* ── Result ─────────────────────────────────────── */}
          {phase === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
            >
              <div className="text-7xl">{awarded ? '🎉' : '😔'}</div>
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {awarded ? 'Points Awarded!' : 'Better luck next time!'}
                </h2>
                {awarded && (
                  <p className="mt-2 text-[#00B4FF]">
                    +{score + (correctCount === TOTAL_QUESTIONS ? PERFECT_SCORE_BONUS : 0)} AzamPoints added to your account
                  </p>
                )}
              </div>
              <div className="flex w-full flex-col gap-3">
                <Button variant="primary" onClick={() => { setPhase('intro'); setScore(0); setCorrectCount(0); setCurrentIndex(0); setAwarded(false); }} style={{ background: '#1E5799' }}>
                  Play Again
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

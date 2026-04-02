'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Question } from '@/lib/quiz-data';

type Props = {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  timeLimit: number;
  onAnswer: (correct: boolean) => void;
};

export default function QuizQuestion({ question, questionNumber, totalQuestions, timeLimit, onAnswer }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const answered = selected !== null;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSelected(null);
    setTimeLeft(timeLimit);
  }, [question, timeLimit]);

  useEffect(() => {
    if (answered) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          // Time's up — count as wrong
          setTimeout(() => onAnswer(false), 400);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [question, answered, onAnswer]);

  const handleSelect = (index: number) => {
    if (answered) return;
    clearInterval(timerRef.current!);
    setSelected(index);
    const correct = index === question.correct;
    setTimeout(() => onAnswer(correct), 1500);
  };

  const timerPct = (timeLeft / timeLimit) * 100;
  const timerColor = timerPct > 50 ? '#FF8C00' : timerPct > 25 ? '#FF5500' : '#FF2200';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question.id}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: 0.25 }}
        className="flex w-full flex-col gap-5"
      >
        {/* Progress + timer */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-white/40">
            {questionNumber}/{totalQuestions}
          </span>
          <div className="relative flex-1 h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="absolute left-0 top-0 h-full rounded-full transition-colors"
              style={{
                width: `${timerPct}%`,
                background: timerColor,
                transition: 'width 1s linear, background 0.3s',
              }}
            />
          </div>
          <span
            className="w-6 text-right text-xs font-bold tabular-nums"
            style={{ color: timerColor }}
          >
            {timeLeft}s
          </span>
        </div>

        {/* Category chip */}
        <span className="self-start rounded-full bg-[#1E5799]/40 px-3 py-1 text-[11px] font-semibold text-[#00B4FF]">
          {question.category}
        </span>

        {/* Question */}
        <p className="font-display text-xl font-bold leading-snug text-white">
          {question.question}
        </p>

        {/* Options */}
        <div className="grid grid-cols-1 gap-3">
          {question.options.map((option, i) => {
            let bg = 'bg-[#0D2137] border border-[#1E5799]/40';
            if (answered) {
              if (i === question.correct) bg = 'bg-[#1A5C2A] border border-[#2A8C3A]';
              else if (i === selected) bg = 'bg-[#7A1515] border border-[#AA2525]';
              else bg = 'bg-[#0D2137]/50 border border-transparent opacity-50';
            }
            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={answered}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all active:scale-98',
                  bg,
                  !answered && 'active:bg-[#1E5799]/30'
                )}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white/60">
                  {['A', 'B', 'C', 'D'][i]}
                </span>
                <span className="text-sm font-medium text-white">{option}</span>
                {answered && i === question.correct && (
                  <span className="ml-auto text-lg">✓</span>
                )}
                {answered && i === selected && i !== question.correct && (
                  <span className="ml-auto text-lg">✗</span>
                )}
              </button>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

import React, { useEffect, useState } from 'react';
import { Atom, CheckCircle2, Clock, Flame, ShieldAlert, XCircle } from 'lucide-react';
import { soundEngine } from '../game/soundEngine';
import { ScienceQuestion } from '../types/game';

interface ScienceQuizModalProps {
  question: ScienceQuestion;
  isBoss: boolean;
  bossName: string;
  onComplete: (correct: boolean) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const ScienceQuizModal: React.FC<ScienceQuizModalProps> = ({
  question,
  isBoss,
  bossName,
  onComplete,
}) => {
  const [timeLeft, setTimeLeft] = useState(20);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const answered = selectedIdx !== null || timedOut;
  const isCorrect = selectedIdx === question.correctIndex;

  useEffect(() => {
    if (answered) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimedOut(true);
          soundEngine.playQuizWrong();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [answered]);

  // Auto-resume quickly on correct answer (1.6s), or slightly longer (4.5s) on wrong so student can read explanation
  useEffect(() => {
    if (!answered) return;
    const delay = isCorrect ? 1650 : 4800;
    const t = window.setTimeout(() => {
      onComplete(isCorrect);
    }, delay);
    return () => clearTimeout(t);
  }, [answered, isCorrect, onComplete]);

  const handleChoose = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    if (idx === question.correctIndex) {
      soundEngine.playQuizCorrect();
    } else {
      soundEngine.playQuizWrong();
    }
  };

  return (
    <div className="absolute inset-0 z-40 bg-[#040814]/88 flex items-center justify-center p-4">
      <div
        className={`w-full max-w-xl rounded-2xl border-2 p-5 sm:p-6 shadow-2xl ${
          isBoss
            ? 'bg-[#170D14] border-orange-500/80'
            : 'bg-[#091329] border-cyan-400/70'
        }`}
      >
        {/* Top Metadata & Countdown */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            {isBoss ? (
              <ShieldAlert className="w-5 h-5 text-orange-400 shrink-0" />
            ) : (
              <Atom className="w-5 h-5 text-cyan-400 shrink-0" />
            )}
            <div className="min-w-0">
              <div
                className={`font-display font-bold text-sm sm:text-base tracking-wide truncate ${
                  isBoss ? 'text-orange-300' : 'text-cyan-300'
                }`}
              >
                {isBoss ? `TANTANGAN BOSS: ${bossName}` : 'SCIENCE CHALLENGE PORTAL'}
              </div>
              <div className="text-xs text-slate-400 truncate">
                Materi IPA: {question.topic} · Tingkat {question.difficulty}/5
              </div>
            </div>
          </div>

          <div
            className={`flex items-center gap-1.5 font-mono-num text-base font-bold shrink-0 ${
              timeLeft <= 6 ? 'text-red-400' : 'text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{timeLeft}d</span>
          </div>
        </div>

        {/* 20-second Timer Bar */}
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden mt-3 mb-4">
          <div
            className="h-full transition-all duration-1000 linear"
            style={{
              width: `${(timeLeft / 20) * 100}%`,
              backgroundColor: timeLeft <= 6 ? '#EF4444' : isBoss ? '#F97316' : '#06B6D4',
            }}
          />
        </div>

        {/* Question Text */}
        <h3 className="text-base sm:text-lg font-semibold text-white leading-snug mb-4">
          {question.question}
        </h3>

        {/* 4 Multiple Choice Options */}
        <div className="grid grid-cols-1 gap-2.5">
          {question.options.map((opt, idx) => {
            let btnStyle =
              'bg-[#0F1D3A] border-slate-700 text-slate-100 hover:border-cyan-400 hover:bg-[#15284E]';
            if (answered) {
              if (idx === question.correctIndex) {
                btnStyle = 'bg-emerald-950/90 border-emerald-400 text-emerald-100';
              } else if (idx === selectedIdx) {
                btnStyle = 'bg-red-950/90 border-red-400 text-red-100';
              } else {
                btnStyle = 'bg-[#0B1325] border-slate-800 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleChoose(idx)}
                className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${btnStyle}`}
              >
                <span className="font-display font-bold text-sm w-7 h-7 rounded-lg bg-black/30 flex items-center justify-center shrink-0">
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="text-sm sm:text-base leading-snug flex-1">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback & Explanation */}
        {answered && (
          <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
            {isCorrect ? (
              <div className="flex items-start gap-2.5 text-emerald-300">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5">
                    <span>JAWABAN BENAR! +{isBoss ? 200 : 100} POIN & NITRO BOOST!</span>
                    <Flame className="w-4 h-4 text-orange-400" />
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
                    {question.explanation}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 text-amber-300">
                <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-display font-bold text-sm sm:text-base text-red-300">
                    {timedOut ? 'WAKTU HABIS!' : 'KURANG TEPAT — YUK PELAJARI PENJELASANNYA:'}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
                    {question.explanation}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => onComplete(isCorrect)}
              className="w-full h-11 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm tracking-wide cursor-pointer"
            >
              LANJUTKAN BALAPAN SEKARANG
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

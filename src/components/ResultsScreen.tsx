import React from 'react';
import { Award, ChevronRight, Home, RotateCcw, Trophy } from 'lucide-react';
import { RaceResult } from '../types/game';

interface ResultsScreenProps {
  result: RaceResult;
  leaderboardRank: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRestart: () => void;
  onMenu: () => void;
  onViewLeaderboard: () => void;
}

const CONFETTI_COLORS = ['#38BDF8', '#FACC15', '#22C55E', '#A855F7', '#F97316', '#EC4899'];

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  result,
  leaderboardRank,
  hasNextLevel,
  onNextLevel,
  onRestart,
  onMenu,
  onViewLeaderboard,
}) => {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-6 pointer-events-none overflow-hidden">
      {/* 2D Confetti Shower on Victory (complementing 3D Confetti particles!) */}
      {result.victory && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 28 }).map((_, idx) => (
            <span
              key={idx}
              className="confetti-piece absolute top-0 block rounded-xs"
              style={{
                left: `${(idx * 3.7) % 100}%`,
                width: idx % 2 === 0 ? '9px' : '6px',
                height: idx % 2 === 0 ? '14px' : '10px',
                backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                animationDuration: `${2.4 + (idx % 5) * 0.55}s`,
                animationDelay: `${(idx % 7) * 0.25}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Top Banner — leaves center viewport clear so you watch your 3D Robot Victory/Defeat animation! */}
      <div className="max-w-2xl w-full mx-auto text-center pointer-events-auto">
        <div className="inline-block rounded-2xl bg-[#070E20]/90 border border-cyan-500/40 px-6 py-3">
          <div className="text-xs font-mono-num text-slate-400">
            LEVEL {result.levelId}: {result.levelName}
          </div>
          <h2
            className={`font-display text-2xl sm:text-4xl font-bold tracking-wide mt-0.5 ${
              result.victory ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {result.victory ? 'MISI SELESAI — MENANG!' : 'ENERGI HABIS — COBA LAGI!'}
          </h2>
          {result.defeatReason && (
            <p className="text-xs sm:text-sm text-slate-300 mt-1">{result.defeatReason}</p>
          )}
        </div>
      </div>

      {/* Middle spacer so the 3D robot celebrating or dizzy-sitting stays visible */}
      <div className="flex-1 min-h-[110px]" />

      {/* Bottom Results Summary Panel */}
      <div className="w-full max-w-2xl mx-auto pointer-events-auto">
        <div className="rounded-2xl bg-[#081022]/94 border border-cyan-500/35 p-4 sm:p-5 shadow-2xl space-y-4">
          {/* Primary Score & Grade Row */}
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-800">
            <div>
              <div className="text-xs text-slate-400">TOTAL SKOR AKHIR</div>
              <div className="font-mono-num text-3xl sm:text-4xl font-bold text-white">
                {result.totalScore.toLocaleString('id-ID')}
              </div>
              {result.noCrashBonus > 0 && (
                <div className="text-xs text-emerald-400 mt-0.5">
                  Termasuk Bonus Tanpa Tabrakan +{result.noCrashBonus}
                </div>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-slate-400">PERINGKAT</div>
                <div className="font-mono-num text-lg font-bold text-cyan-300">
                  #{leaderboardRank} Global
                </div>
                {result.mode === 'competition' && (
                  <div className="text-xs text-amber-300 font-mono-num">
                    Finis Posisi #{result.position}
                  </div>
                )}
              </div>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center font-display font-bold text-3xl text-white">
                {result.grade}
              </div>
            </div>
          </div>

          {/* 4-Column Quantitative Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-xl bg-[#0D1730] p-2.5 border border-slate-800">
              <div className="text-[11px] text-slate-400">Waktu</div>
              <div className="font-mono-num text-base font-bold text-white mt-0.5">
                {result.elapsedTime.toFixed(1)} dtk
              </div>
            </div>
            <div className="rounded-xl bg-[#0D1730] p-2.5 border border-slate-800">
              <div className="text-[11px] text-slate-400">Energi</div>
              <div className="font-mono-num text-base font-bold text-amber-300 mt-0.5">
                {result.totalEnergyCollected} item
              </div>
            </div>
            <div className="rounded-xl bg-[#0D1730] p-2.5 border border-slate-800">
              <div className="text-[11px] text-slate-400">Tabrakan</div>
              <div className="font-mono-num text-base font-bold text-rose-300 mt-0.5">
                {result.crashes}x
              </div>
            </div>
            <div className="rounded-xl bg-[#0D1730] p-2.5 border border-slate-800">
              <div className="text-[11px] text-slate-400">Kuis IPA</div>
              <div className="font-mono-num text-base font-bold text-emerald-300 mt-0.5">
                {result.correctAnswers} Benar / {result.wrongAnswers} Salah
              </div>
            </div>
          </div>

          {/* Earned Awards */}
          {result.awards.length > 0 && (
            <div className="pt-1">
              <div className="text-xs text-slate-400 mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>Penghargaan Diperoleh</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.awards.map((aw) => (
                  <div
                    key={aw.id}
                    className="px-3 py-1.5 rounded-lg bg-[#0F1E3B] border text-xs font-display font-bold tracking-wide"
                    style={{ borderColor: aw.color, color: aw.color }}
                    title={aw.description}
                  >
                    {aw.title}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {result.victory && hasNextLevel ? (
              <button
                type="button"
                onClick={onNextLevel}
                className="col-span-2 h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                LEVEL BERIKUTNYA
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onRestart}
                className="col-span-2 h-11 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                MAIN LAGI
              </button>
            )}

            <button
              type="button"
              onClick={onViewLeaderboard}
              className="h-11 rounded-xl bg-[#101D38] hover:bg-[#17294F] border border-slate-700 text-amber-300 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-4 h-4" />
              Papan Skor
            </button>

            <button
              type="button"
              onClick={onMenu}
              className="h-11 rounded-xl bg-[#101D38] hover:bg-[#17294F] border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

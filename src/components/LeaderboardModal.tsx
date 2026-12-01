import React, { useState } from 'react';
import { ArrowLeft, Trophy } from 'lucide-react';
import { LEVEL_MAP } from '../data/levels';
import { ROBOT_MAP } from '../data/robots';
import { GameMode, LeaderboardEntry } from '../types/game';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  onBack: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ entries, onBack }) => {
  const [filterMode, setFilterMode] = useState<'all' | GameMode>('all');

  const filtered =
    filterMode === 'all' ? entries : entries.filter((e) => e.mode === filterMode);

  const modeLabel = (m: GameMode) =>
    m === 'single' ? 'Single' : m === 'time_trial' ? 'Time Trial' : 'Competition';

  return (
    <div className="absolute inset-0 z-30 bg-[#050A17]/95 flex flex-col p-4 sm:p-6 overflow-hidden">
      <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-11 px-4 rounded-xl bg-[#0F1B33] border border-slate-700 text-slate-100 hover:bg-slate-800 text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              PAPAN SKOR KOMPETISI
            </h2>
            <p className="text-xs text-slate-400">
              Rekor skor tertinggi, waktu balapan, energi, dan akurasi kuis IPA
            </p>
          </div>
        </div>

        {/* Mode Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D162C] border border-slate-800">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'single', label: 'Single Player' },
              { id: 'time_trial', label: 'Time Trial' },
              { id: 'competition', label: 'Competition' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filterMode === tab.id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scroll py-4">
        <div className="max-w-5xl w-full mx-auto rounded-2xl bg-[#0A1326] border border-slate-800 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="py-3 px-4 font-medium">#</th>
                <th className="py-3 px-4 font-medium">Nama Pemain</th>
                <th className="py-3 px-4 font-medium">Robot & Level</th>
                <th className="py-3 px-4 font-medium">Mode</th>
                <th className="py-3 px-4 font-medium text-right">Total Skor</th>
                <th className="py-3 px-4 font-medium text-right">Waktu</th>
                <th className="py-3 px-4 font-medium text-right">Energi</th>
                <th className="py-3 px-4 font-medium text-right">IPA Benar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Belum ada catatan balapan di mode ini. Ayo cetak rekor pertamamu!
                  </td>
                </tr>
              ) : (
                filtered.map((entry, idx) => {
                  const robot = ROBOT_MAP[entry.robotId];
                  const level = LEVEL_MAP[entry.levelId];
                  return (
                    <tr
                      key={entry.id}
                      className={entry.isPlayer ? 'bg-cyan-950/35' : 'hover:bg-slate-900/50'}
                    >
                      <td className="py-3 px-4 font-mono-num font-bold text-slate-300">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-semibold text-white">
                        {entry.playerName}
                        {entry.isPlayer && (
                          <span className="ml-2 text-xs text-cyan-400 font-normal">(Kamu)</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300">
                        <span style={{ color: robot?.glowColor || '#38BDF8' }} className="font-semibold">
                          {robot?.name || entry.robotId}
                        </span>
                        <span className="text-slate-600 mx-1.5">·</span>
                        <span>Lv.{entry.levelId} {level?.name || ''}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300">
                        {modeLabel(entry.mode)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-bold text-cyan-300">
                        {entry.totalScore.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-200">
                        {entry.raceTime.toFixed(1)} dtk
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-amber-300">
                        {entry.energyCollected}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-emerald-300">
                        {entry.correctAnswers}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

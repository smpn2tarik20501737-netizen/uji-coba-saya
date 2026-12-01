import React from 'react';
import { ArrowLeft, Check, Play, ShieldAlert } from 'lucide-react';
import { LEVELS } from '../data/levels';

interface LevelSelectProps {
  selectedLevel: number;
  onSelectLevel: (id: number) => void;
  onStartLevel: (id: number) => void;
  onBack: () => void;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({
  selectedLevel,
  onSelectLevel,
  onStartLevel,
  onBack,
}) => {
  return (
    <div className="absolute inset-0 z-30 bg-[#050A17]/95 flex flex-col p-4 sm:p-6 overflow-hidden">
      {/* Header */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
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
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              PILIH LINTASAN BALAPAN
            </h2>
            <p className="text-xs text-slate-400">
              5 dunia 3D futuristik dengan rintangan, musik, dan misi IPA berbeda
            </p>
          </div>
        </div>
      </div>

      {/* 5 Level Grid */}
      <div className="flex-1 overflow-y-auto custom-scroll py-4">
        <div className="max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {LEVELS.map((lvl) => {
            const isSelected = lvl.id === selectedLevel;
            return (
              <div
                key={lvl.id}
                onClick={() => onSelectLevel(lvl.id)}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F1E3A] border-cyan-400'
                    : 'bg-[#0A1326] border-slate-800 hover:border-slate-600'
                }`}
              >
                <div>
                  {/* Color atmosphere banner */}
                  <div
                    className="h-20 rounded-xl mb-3 p-3 flex flex-col justify-between border border-white/10"
                    style={{
                      background: `linear-gradient(135deg, ${lvl.skyTop} 0%, ${lvl.skyBottom} 60%, ${lvl.neonPrimary}55 100%)`,
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-mono-num">
                      <span className="font-bold text-white">LEVEL {lvl.id}</span>
                      <span style={{ color: lvl.neonPrimary }}>{lvl.difficulty}</span>
                    </div>
                    <div className="font-display text-lg font-bold text-white tracking-wide">
                      {lvl.name}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-medium">{lvl.subtitle}</p>
                  <p className="text-xs text-cyan-300 mt-1.5">
                    Misi IPA: {lvl.scienceMission}
                  </p>
                  <div className="flex items-start gap-1.5 text-[11px] text-orange-300/90 mt-2">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Boss Akhir: {lvl.bossName}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-2 font-mono-num">
                    Jarak {lvl.length}m · Kecepatan {Math.round(lvl.baseSpeed * 6.4)}–
                    {Math.round(lvl.maxSpeed * 6.4)} km/j
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLevel(lvl.id);
                    }}
                    className={`flex-1 h-10 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-[#121F3B] border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    {isSelected ? 'Dipilih' : 'Pilih'}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartLevel(lvl.id);
                    }}
                    className="flex-1 h-10 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Mainkan
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

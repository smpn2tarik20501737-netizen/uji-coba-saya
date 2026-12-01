import React from 'react';
import { ArrowLeft, Check, Flame, Sparkles, Zap } from 'lucide-react';
import { ROBOT_MAP, ROBOTS } from '../data/robots';
import { RobotId } from '../types/game';

interface RobotSelectProps {
  selectedRobot: RobotId;
  onSelectRobot: (id: RobotId) => void;
  onPreviewAnim: (anim: 'jump' | 'victory' | 'boost') => void;
  onBack: () => void;
}

export const RobotSelect: React.FC<RobotSelectProps> = ({
  selectedRobot,
  onSelectRobot,
  onPreviewAnim,
  onBack,
}) => {
  const activeRobot = ROBOT_MAP[selectedRobot];

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 pointer-events-none">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 pointer-events-auto">
        <button
          type="button"
          onClick={onBack}
          className="h-11 px-4 rounded-xl bg-[#0B142A]/92 border border-slate-700 text-slate-100 hover:bg-slate-800 text-sm font-medium flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </button>

        {/* Live 3D Animation Preview Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPreviewAnim('jump')}
            className="h-10 px-3 rounded-lg bg-[#0B142A]/90 border border-cyan-500/35 text-cyan-300 text-xs font-medium hover:bg-cyan-500/20 cursor-pointer whitespace-nowrap"
          >
            Tes Lompat
          </button>
          <button
            type="button"
            onClick={() => onPreviewAnim('boost')}
            className="h-10 px-3 rounded-lg bg-[#0B142A]/90 border border-orange-500/40 text-orange-300 text-xs font-medium hover:bg-orange-500/20 cursor-pointer flex items-center gap-1 whitespace-nowrap"
          >
            <Flame className="w-3.5 h-3.5" />
            Tes Boost
          </button>
          <button
            type="button"
            onClick={() => onPreviewAnim('victory')}
            className="h-10 px-3 rounded-lg bg-[#0B142A]/90 border border-emerald-500/40 text-emerald-300 text-xs font-medium hover:bg-emerald-500/20 cursor-pointer hidden sm:flex items-center gap-1 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Pose Menang
          </button>
        </div>
      </div>

      {/* Clear central viewport for 3D robot inspection */}
      <div className="flex-1" />

      {/* Bottom Robot Selection Dock */}
      <div className="w-full max-w-4xl mx-auto pointer-events-auto">
        <div className="rounded-2xl bg-[#081022]/94 border border-cyan-500/30 p-4 sm:p-5 shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Robot Info & Stats */}
            <div className="md:col-span-6 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  className="font-display text-2xl font-bold tracking-wide"
                  style={{ color: activeRobot.glowColor }}
                >
                  {activeRobot.name}
                </h2>
                <span className="text-xs text-slate-400">{activeRobot.tagline}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeRobot.description}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-medium">
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>{activeRobot.specialAbility}</span>
              </div>

              {/* Stat bars */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1">
                {[
                  { label: 'Kecepatan', val: activeRobot.stats.speed, color: '#FACC15' },
                  { label: 'Kelincahan', val: activeRobot.stats.agility, color: '#38BDF8' },
                  { label: 'Energi', val: activeRobot.stats.energy, color: '#22C55E' },
                  { label: 'Boost', val: activeRobot.stats.boost, color: '#F97316' },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-[11px] text-slate-300 mb-0.5">
                      <span>{s.label}</span>
                      <span className="font-mono-num">{s.val}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${s.val}%`, backgroundColor: s.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Robot Cards */}
            <div className="md:col-span-6 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                {ROBOTS.map((r) => {
                  const isSelected = r.id === selectedRobot;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectRobot(r.id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer min-h-[58px] ${
                        isSelected
                          ? 'bg-[#122344] border-cyan-400 text-white'
                          : 'bg-[#0C152B] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-sm shrink-0"
                            style={{ backgroundColor: r.primaryColor }}
                          />
                          <span className="font-display font-bold text-sm truncate">
                            {r.name}
                          </span>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 truncate">{r.tagline}</p>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onBack}
                className="w-full h-11 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm tracking-wide transition-colors cursor-pointer"
              >
                GUNAKAN {activeRobot.name}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

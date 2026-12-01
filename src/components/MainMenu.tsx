import React from 'react';
import {
  Bot,
  Flag,
  Map,
  Play,
  Settings,
  Timer,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEVEL_MAP } from '../data/levels';
import { ROBOT_MAP } from '../data/robots';
import { GameMode, GameScreen, RobotId } from '../types/game';

interface MainMenuProps {
  selectedRobot: RobotId;
  selectedLevel: number;
  selectedMode: GameMode;
  playerName: string;
  soundEnabled: boolean;
  onSelectMode: (mode: GameMode) => void;
  onStartRace: () => void;
  onNavigate: (screen: GameScreen) => void;
  onToggleSound: () => void;
}

const MODE_OPTIONS: { id: GameMode; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    id: 'single',
    label: 'Single Player',
    desc: 'Petualangan 5 level & Boss IPA',
    icon: <Flag className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'time_trial',
    label: 'Time Trial',
    desc: 'Kejar waktu finis tercepat',
    icon: <Timer className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'competition',
    label: 'Race Competition',
    desc: 'Adu cepat lawan 3 robot rival',
    icon: <Users className="w-4 h-4 shrink-0" />,
  },
];

export const MainMenu: React.FC<MainMenuProps> = ({
  selectedRobot,
  selectedLevel,
  selectedMode,
  playerName,
  soundEnabled,
  onSelectMode,
  onStartRace,
  onNavigate,
  onToggleSound,
}) => {
  const robot = ROBOT_MAP[selectedRobot];
  const level = LEVEL_MAP[selectedLevel];

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 pointer-events-none">
      {/* Top Bar: Brand + Sound & Settings */}
      <header className="flex items-start justify-between gap-4 pointer-events-auto">
        <div className="max-w-xl">
          <h1
            className="font-display text-2xl sm:text-4xl font-bold tracking-wide text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,212,255,0.45)]"
            style={{ textWrap: 'balance' }}
          >
            ROBOT RACE: <span className="text-cyan-400">SCIENCE CHALLENGE</span>
          </h1>
          <p className="text-xs sm:text-sm text-sky-200/90 font-medium mt-1">
            Race Fast, Think Smart, Save the Earth! · Pembalap: {playerName}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
            className="h-11 w-11 flex items-center justify-center rounded-xl bg-[#0B142A]/90 border border-cyan-500/35 text-cyan-300 hover:bg-cyan-500/20 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 text-slate-400" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Pengaturan"
            className="h-11 w-11 flex items-center justify-center rounded-xl bg-[#0B142A]/90 border border-slate-600/50 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Center stays open so the live 3D rotating robot shines! */}
      <div className="flex-1" />

      {/* Unified Bottom Control Dock */}
      <div className="w-full max-w-3xl mx-auto pointer-events-auto">
        <div className="rounded-2xl bg-[#081022]/92 border border-cyan-500/30 p-4 sm:p-5 shadow-2xl">
          {/* Active Selection Summary (Clean unboxed metadata) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800 text-xs sm:text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white" style={{ color: robot.glowColor }}>
                {robot.name}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Level {level.id}: {level.name}</span>
              <span aria-hidden="true" className="text-slate-600 hidden sm:inline">·</span>
              <span className="hidden sm:inline text-cyan-300/90">{level.scienceMission}</span>
            </div>
            <span className="text-slate-400 font-mono-num">{level.difficulty}</span>
          </div>

          {/* Mode Selector Tabs */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {MODE_OPTIONS.map((m) => {
              const active = selectedMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMode(m.id)}
                  className={`flex flex-col items-start px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer min-h-[44px] ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-[#0E1830] border-slate-700/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-display font-semibold text-xs sm:text-sm whitespace-nowrap">
                    {m.icon}
                    <span className="truncate">{m.label}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 mt-0.5 line-clamp-1 hidden sm:block">
                    {m.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary Play CTA + Navigation Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <button
              type="button"
              onClick={onStartRace}
              className="sm:col-span-5 h-12 px-6 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-display font-bold text-base tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/40 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              MULAI BALAPAN
            </button>

            <button
              type="button"
              onClick={() => onNavigate('robots')}
              className="sm:col-span-2.5 sm:col-span-2 h-12 px-3 rounded-xl bg-[#101C36] hover:bg-[#17284D] border border-slate-700 text-slate-100 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bot className="w-4 h-4 text-cyan-400 shrink-0" />
              Robot
            </button>

            <button
              type="button"
              onClick={() => onNavigate('levels')}
              className="sm:col-span-2 h-12 px-3 rounded-xl bg-[#101C36] hover:bg-[#17284D] border border-slate-700 text-slate-100 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Map className="w-4 h-4 text-emerald-400 shrink-0" />
              Level
            </button>

            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="sm:col-span-3 h-12 px-3 rounded-xl bg-[#101C36] hover:bg-[#17284D] border border-slate-700 text-slate-100 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              Papan Skor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

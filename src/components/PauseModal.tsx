import React from 'react';
import { Home, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface PauseModalProps {
  levelName: string;
  soundEnabled: boolean;
  onResume: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
  onQuitToMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  levelName,
  soundEnabled,
  onResume,
  onRestart,
  onToggleSound,
  onQuitToMenu,
}) => {
  return (
    <div className="absolute inset-0 z-40 bg-[#040814]/86 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-[#0A1326] border border-cyan-500/40 p-6 shadow-2xl space-y-4 text-center">
        <div>
          <div className="text-xs text-cyan-400 font-medium">{levelName}</div>
          <h2 className="font-display text-2xl font-bold text-white mt-0.5">
            BALAPAN DIJEDA
          </h2>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full h-12 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            LANJUTKAN
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full h-11 rounded-xl bg-[#101D38] hover:bg-[#172A50] border border-slate-700 text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Ulangi Level
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className="w-full h-11 rounded-xl bg-[#101D38] hover:bg-[#172A50] border border-slate-700 text-slate-200 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            Suara: {soundEnabled ? 'NYALA' : 'MATI'}
          </button>

          <button
            type="button"
            onClick={onQuitToMenu}
            className="w-full h-11 rounded-xl bg-[#101D38] hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/50 text-slate-300 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Kembali ke Menu
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { LevelConfig } from '../types/game';

interface LevelTransitionProps {
  level: LevelConfig;
}

export const LevelTransition: React.FC<LevelTransitionProps> = ({ level }) => {
  return (
    <div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center"
      style={{
        background: `radial-gradient(circle at center, ${level.skyBottom} 0%, ${level.skyTop} 75%, #03060F 100%)`,
      }}
    >
      <div className="max-w-lg space-y-3">
        <div
          className="font-mono-num text-sm font-bold tracking-widest"
          style={{ color: level.neonPrimary }}
        >
          MEMASUKI LEVEL {level.id} / 5
        </div>
        <h2 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-wide">
          {level.name}
        </h2>
        <p className="text-sm sm:text-base text-slate-200">{level.subtitle}</p>
        <div className="pt-2 text-xs sm:text-sm text-cyan-300">
          Misi IPA: {level.scienceMission}
        </div>
        <div className="text-xs text-orange-300">
          Tantangan Akhir: {level.bossName}
        </div>
      </div>
    </div>
  );
};

import React, { useRef } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEVEL_MAP } from '../data/levels';
import { FloatingCallout, GameMode, HudSnapshot } from '../types/game';

interface GameHUDProps {
  hud: HudSnapshot;
  levelId: number;
  mode: GameMode;
  soundEnabled: boolean;
  showTouchControls: boolean;
  callouts: FloatingCallout[];
  onLeft: () => void;
  onRight: () => void;
  onJump: () => void;
  onSlide: () => void;
  onBoost: () => void;
  onPause: () => void;
  onRestart: () => void;
  onToggleSound: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  levelId,
  mode,
  soundEnabled,
  showTouchControls,
  callouts,
  onLeft,
  onRight,
  onJump,
  onSlide,
  onBoost,
  onPause,
  onRestart,
  onToggleSound,
}) => {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const level = LEVEL_MAP[levelId] || LEVEL_MAP[1];
  const boostReady = hud.boostMeter >= 45 && !hud.boostActive;

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;

    const minSwipe = 28;
    if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) onLeft();
      else onRight();
    } else {
      if (dy < 0) onJump();
      else onSlide();
    }
  };

  return (
    <div
      className="absolute inset-0 z-20 flex flex-col justify-between pointer-events-auto select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Boost radial motion-blur / speed lines overlay */}
      {hud.boostActive && (
        <div
          className="pointer-events-none absolute inset-0 animate-speed-lines"
          style={{
            background:
              'radial-gradient(circle at center, transparent 48%, rgba(249, 115, 22, 0.28) 84%, rgba(6, 182, 212, 0.42) 100%)',
          }}
        />
      )}

      {/* Top Compact HUD Bar (<= 14% viewport height on mobile) */}
      <div className="p-3 sm:p-4 flex flex-col gap-2 pointer-events-none">
        <div className="flex items-start justify-between gap-2">
          {/* Score, Coins, Energy Health */}
          <div className="rounded-xl bg-[#070E20]/88 border border-cyan-500/30 px-3 py-2 flex items-center gap-3 sm:gap-5">
            <div>
              <div className="text-[10px] text-slate-400">SKOR</div>
              <div className="font-mono-num text-base sm:text-xl font-bold text-white leading-none">
                {hud.score}
              </div>
            </div>
            <div className="h-6 w-px bg-slate-700" />
            <div>
              <div className="text-[10px] text-slate-400">ENERGI</div>
              <div className="w-16 sm:w-24 h-2.5 rounded-full bg-slate-800 overflow-hidden mt-1">
                <div
                  className="h-full transition-all duration-150"
                  style={{
                    width: `${hud.energyHealth}%`,
                    backgroundColor:
                      hud.energyHealth > 50
                        ? '#22C55E'
                        : hud.energyHealth > 25
                          ? '#F59E0B'
                          : '#EF4444',
                  }}
                />
              </div>
            </div>
            <div className="hidden sm:block h-6 w-px bg-slate-700" />
            <div className="hidden sm:flex items-center gap-3 text-xs font-mono-num text-slate-200">
              <span className="text-amber-300">Koin {hud.coins}</span>
              <span className="text-purple-300">Kristal {hud.crystals}</span>
              <span className="text-cyan-300">IPA {hud.correctAnswers}</span>
            </div>
          </div>

          {/* Speed / Position / Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
            <div className="rounded-xl bg-[#070E20]/88 border border-slate-700/80 px-2.5 py-1.5 text-right">
              <div className="font-mono-num text-sm sm:text-lg font-bold text-cyan-300 leading-none">
                {hud.speedKmh} <span className="text-[10px] text-slate-400">km/j</span>
              </div>
              <div className="font-mono-num text-[10px] text-slate-400 mt-0.5">
                {mode === 'competition'
                  ? `Posisi #${hud.position}/${hud.totalRacers}`
                  : `${hud.elapsedTime.toFixed(1)} dtk`}
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Suara"
              className="h-10 w-10 rounded-xl bg-[#070E20]/90 border border-slate-700 text-slate-200 hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-300" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
            <button
              type="button"
              onClick={onRestart}
              aria-label="Ulangi Balapan"
              className="h-10 w-10 rounded-xl bg-[#070E20]/90 border border-slate-700 text-slate-200 hover:bg-slate-800 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Jeda"
              className="h-10 w-10 rounded-xl bg-[#070E20]/90 border border-cyan-500/40 text-white hover:bg-cyan-500/20 flex items-center justify-center cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Thin Track Progress Bar */}
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center justify-between text-[10px] text-slate-300 mb-1">
            <span className="font-display font-semibold tracking-wide">
              LEVEL {level.id}: {level.name}
            </span>
            <span className="font-mono-num">{Math.round(hud.progress * 100)}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-900/90 border border-slate-700/70 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400 transition-all duration-100"
              style={{ width: `${Math.min(100, Math.round(hud.progress * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Boss Approaching / Portal Spawn Banner */}
      {hud.portalOpening && (
        <div className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-xl bg-[#081228]/90 border border-cyan-400/60 text-cyan-300 font-display font-bold text-sm tracking-wide whitespace-nowrap">
          PORTAL ENERGI TERBUKA — SIAP MELAJU!
        </div>
      )}
      {hud.bossApproaching && !hud.portalOpening && (
        <div className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-xl bg-orange-950/92 border border-orange-400 text-orange-200 font-display font-bold text-xs sm:text-sm tracking-wide whitespace-nowrap">
          PERHATIAN: {level.bossName} DI DEPAN!
        </div>
      )}

      {/* Floating Feedback Callouts (+Score, Hindar, Boost, Crash) */}
      <div className="pointer-events-none absolute inset-x-0 top-1/3">
        {callouts.map((c) => (
          <div
            key={c.id}
            className="absolute left-1/2 font-display font-bold text-base sm:text-xl tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] animate-pop-up whitespace-nowrap"
            style={{ color: c.color }}
          >
            {c.text}
          </div>
        ))}
      </div>

      {/* Bottom Ergonomic Touch Controls + BOOST Button */}
      <div className="p-3 sm:p-5 flex items-end justify-between gap-3 pointer-events-none">
        {/* Left/Right & Jump/Slide Touch Pad (Optional toggle in Settings; swipe ALWAYS works) */}
        {showTouchControls ? (
          <div className="flex items-end gap-2 pointer-events-auto">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onLeft();
              }}
              aria-label="Geser Kiri"
              className="h-14 w-14 sm:h-15 sm:w-15 rounded-2xl bg-[#091228]/85 border border-cyan-400/40 active:bg-cyan-500/40 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onJump();
                }}
                aria-label="Melompat"
                className="h-12 w-14 rounded-xl bg-[#091228]/85 border border-cyan-400/40 active:bg-cyan-500/40 text-cyan-200 flex items-center justify-center cursor-pointer"
              >
                <ChevronUp className="w-6 h-6" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onSlide();
                }}
                aria-label="Meluncur"
                className="h-12 w-14 rounded-xl bg-[#091228]/85 border border-purple-400/40 active:bg-purple-500/40 text-purple-200 flex items-center justify-center cursor-pointer"
              >
                <ChevronDown className="w-6 h-6" />
              </button>
            </div>
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onRight();
              }}
              aria-label="Geser Kanan"
              className="h-14 w-14 sm:h-15 sm:w-15 rounded-2xl bg-[#091228]/85 border border-cyan-400/40 active:bg-cyan-500/40 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-7 h-7" />
            </button>
          </div>
        ) : (
          <div className="text-[11px] text-slate-300/80 bg-[#070E20]/75 px-3 py-1.5 rounded-lg border border-slate-700/60">
            Geser layar: Kiri · Kanan · Atas (Lompat) · Bawah (Luncur)
          </div>
        )}

        {/* Right Side: BOOST Meter & Big Touch BOOST Button */}
        <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
          <div className="text-[11px] font-mono-num text-slate-200 bg-[#070E20]/85 px-2.5 py-0.5 rounded-lg border border-slate-700/70">
            {hud.boostActive
              ? `NITRO ${hud.boostTimeLeft.toFixed(1)} dtk`
              : `BOOST ${hud.boostMeter}%`}
          </div>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onBoost();
            }}
            disabled={!boostReady}
            className={`h-16 w-28 sm:w-32 rounded-2xl font-display font-bold text-sm sm:text-base tracking-wide flex flex-col items-center justify-center border-2 transition-transform active:scale-95 cursor-pointer ${
              hud.boostActive
                ? 'bg-gradient-to-r from-orange-500 to-amber-400 border-yellow-200 text-slate-950 shadow-lg shadow-orange-500/40'
                : boostReady
                  ? 'bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-400 border-orange-300 text-slate-950 shadow-lg shadow-orange-600/35'
                  : 'bg-[#091228]/85 border-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center gap-1">
              <Flame className="w-5 h-5" />
              <span>BOOST</span>
            </div>
            {/* Mini fill bar inside button */}
            <div className="w-20 h-1.5 rounded-full bg-black/35 overflow-hidden mt-1">
              <div
                className="h-full bg-white transition-all duration-150"
                style={{ width: `${hud.boostActive ? 100 : hud.boostMeter}%` }}
              />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

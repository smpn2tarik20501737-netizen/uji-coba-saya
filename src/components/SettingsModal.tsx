import React, { useState } from 'react';
import { ArrowLeft, Gamepad2, Music, Sparkles, Trash2, User, Volume2 } from 'lucide-react';
import { GameSettings } from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdate: (next: GameSettings) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdate,
  onResetProgress,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="absolute inset-0 z-30 bg-[#050A17]/95 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-[#0A1326] border border-cyan-500/30 p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <h2 className="font-display text-xl font-bold text-white">PENGATURAN GAME</h2>
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-3.5 rounded-xl bg-[#101C36] border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Tutup
          </button>
        </div>

        {/* Player Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-cyan-400" />
            Nama Pemain (tampil di Papan Skor)
          </label>
          <input
            type="text"
            maxLength={20}
            value={settings.playerName}
            onChange={(e) => onUpdate({ ...settings, playerName: e.target.value })}
            placeholder="Masukkan nama kamu..."
            className="w-full h-11 px-3.5 rounded-xl bg-[#0F1C36] border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white"
          />
        </div>

        {/* Toggles */}
        <div className="space-y-2.5">
          <ToggleRow
            icon={<Volume2 className="w-4 h-4 text-cyan-400" />}
            label="Efek Suara & Mesin Robot"
            description="Suara koin, kristal, BOOST, tabrakan, dan kuis"
            checked={settings.soundEnabled}
            onChange={(v) => onUpdate({ ...settings, soundEnabled: v })}
          />
          <ToggleRow
            icon={<Music className="w-4 h-4 text-purple-400" />}
            label="Musik Latar Futuristik"
            description="Musik dinamis berbeda untuk tiap level"
            checked={settings.musicEnabled}
            onChange={(v) => onUpdate({ ...settings, musicEnabled: v })}
          />
          <ToggleRow
            icon={<Gamepad2 className="w-4 h-4 text-emerald-400" />}
            label="Tombol Sentuh di Layar"
            description="Selain geser layar (swipe), tampilkan tombol arah HP"
            checked={settings.showTouchControls}
            onChange={(v) => onUpdate({ ...settings, showTouchControls: v })}
          />
          <ToggleRow
            icon={<Sparkles className="w-4 h-4 text-amber-400" />}
            label="Kualitas Grafis 3D Tinggi"
            description="Matikan untuk performa ekstra ringan pada HP spesifikasi standar"
            checked={settings.highGraphics}
            onChange={(v) => onUpdate({ ...settings, highGraphics: v })}
          />
        </div>

        {/* Controls Guide */}
        <div className="rounded-xl bg-[#0D1830] border border-slate-800 p-3.5 text-xs text-slate-300 space-y-1">
          <div className="font-semibold text-white">Panduan Kontrol</div>
          <p>HP Android: Geser kiri/kanan (pindah jalur), geser atas (lompat), geser bawah (meluncur), tekan tombol BOOST.</p>
          <p className="text-slate-400">Komputer: Panah / WASD untuk bergerak, Spasi untuk BOOST.</p>
        </div>

        {/* Reset Data */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Papan Skor & Pengaturan
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-300">Yakin reset semua data?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-700 text-slate-200 text-xs cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            className="h-10 px-5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            SIMPAN
          </button>
        </div>
      </div>
    </div>
  );
};

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ icon, label, description, checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-full p-3 rounded-xl bg-[#0E1933] border border-slate-800 hover:border-slate-600 flex items-center justify-between gap-3 text-left cursor-pointer"
  >
    <div className="flex items-start gap-2.5 min-w-0">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0">
        <div className="text-sm font-medium text-white">{label}</div>
        <div className="text-[11px] text-slate-400">{description}</div>
      </div>
    </div>
    <div
      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
        checked ? 'bg-cyan-500' : 'bg-slate-700'
      }`}
    >
      <div
        className={`w-5 h-5 rounded-full bg-white transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </div>
  </button>
);

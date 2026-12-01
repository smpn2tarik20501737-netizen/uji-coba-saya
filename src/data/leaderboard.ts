import { AwardId, AwardInfo, GameSettings, LeaderboardEntry, RaceResult } from '../types/game';

const LEADERBOARD_KEY = 'robot_race_leaderboard_v1';
const SETTINGS_KEY = 'robot_race_settings_v1';
const UNLOCKED_KEY = 'robot_race_unlocked_v1';

export const AWARD_CATALOG: Record<AwardId, AwardInfo> = {
  SPEED_MASTER: {
    id: 'SPEED_MASTER',
    title: 'SPEED MASTER',
    description: 'Menyelesaikan lintasan dengan kecepatan tinggi & aktif memakai BOOST.',
    color: '#FACC15',
  },
  SCIENCE_GENIUS: {
    id: 'SCIENCE_GENIUS',
    title: 'SCIENCE GENIUS',
    description: 'Menjawab semua tantangan IPA dalam balapan dengan benar 100%!',
    color: '#38BDF8',
  },
  ENERGY_COLLECTOR: {
    id: 'ENERGY_COLLECTOR',
    title: 'ENERGY COLLECTOR',
    description: 'Mengumpulkan minimal 18 koin & kristal energi dalam satu balapan.',
    color: '#22C55E',
  },
  ROBOT_CHAMPION: {
    id: 'ROBOT_CHAMPION',
    title: 'ROBOT CHAMPION',
    description: 'Menang Juara 1 Race Competition atau finis sempurna tanpa tabrakan.',
    color: '#A855F7',
  },
  EARTH_SAVIOR: {
    id: 'EARTH_SAVIOR',
    title: 'EARTH SAVIOR',
    description: 'Menaklukkan Boss Tantangan IPA dan menyelamatkan energi bumi!',
    color: '#F97316',
  },
};

const SEED_ENTRIES: LeaderboardEntry[] = [
  {
    id: 'seed-1',
    playerName: 'Raka_SMP9',
    robotId: 'speed',
    levelId: 5,
    mode: 'competition',
    totalScore: 2450,
    raceTime: 36.4,
    energyCollected: 31,
    correctAnswers: 3,
    grade: 'S',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'seed-2',
    playerName: 'Nadia_Bio8',
    robotId: 'eco',
    levelId: 4,
    mode: 'single',
    totalScore: 2120,
    raceTime: 39.2,
    energyCollected: 27,
    correctAnswers: 3,
    grade: 'S',
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'seed-3',
    playerName: 'Dimas_Volt',
    robotId: 'energy',
    levelId: 3,
    mode: 'time_trial',
    totalScore: 1890,
    raceTime: 34.8,
    energyCollected: 29,
    correctAnswers: 2,
    grade: 'A',
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'seed-4',
    playerName: 'Alya_Star7',
    robotId: 'fire',
    levelId: 2,
    mode: 'competition',
    totalScore: 1640,
    raceTime: 37.5,
    energyCollected: 22,
    correctAnswers: 3,
    grade: 'A',
    createdAt: Date.now() - 43200000,
  },
  {
    id: 'seed-5',
    playerName: 'Bima_Cyber',
    robotId: 'eco',
    levelId: 1,
    mode: 'single',
    totalScore: 1410,
    raceTime: 33.1,
    energyCollected: 19,
    correctAnswers: 2,
    grade: 'A',
    createdAt: Date.now() - 18000000,
  },
];

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(SEED_ENTRIES));
      return SEED_ENTRIES;
    }
    const parsed = JSON.parse(raw) as LeaderboardEntry[];
    if (!Array.isArray(parsed) || parsed.length === 0) return SEED_ENTRIES;
    return parsed.sort((a, b) => b.totalScore - a.totalScore);
  } catch {
    return SEED_ENTRIES;
  }
}

export function saveLeaderboardResult(result: RaceResult): LeaderboardEntry[] {
  const existing = loadLeaderboard();
  const entry: LeaderboardEntry = {
    id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    playerName: result.playerName.trim() || 'Pembalap SMP',
    robotId: result.robotId,
    levelId: result.levelId,
    mode: result.mode,
    totalScore: result.totalScore,
    raceTime: Number(result.elapsedTime.toFixed(1)),
    energyCollected: result.totalEnergyCollected,
    correctAnswers: result.correctAnswers,
    grade: result.grade,
    createdAt: Date.now(),
    isPlayer: true,
  };
  const updated = [...existing, entry]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 40);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function evaluateAwards(params: {
  victory: boolean;
  crashes: number;
  correctAnswers: number;
  wrongAnswers: number;
  totalEnergyCollected: number;
  boostCount: number;
  mode: RaceResult['mode'];
  position: number;
  levelId: number;
}): AwardInfo[] {
  const awards: AwardInfo[] = [];
  if (params.victory && params.boostCount >= 2) {
    awards.push(AWARD_CATALOG.SPEED_MASTER);
  }
  if (params.correctAnswers >= 2 && params.wrongAnswers === 0) {
    awards.push(AWARD_CATALOG.SCIENCE_GENIUS);
  }
  if (params.totalEnergyCollected >= 18) {
    awards.push(AWARD_CATALOG.ENERGY_COLLECTOR);
  }
  if (
    params.victory &&
    ((params.mode === 'competition' && params.position === 1) || params.crashes === 0)
  ) {
    awards.push(AWARD_CATALOG.ROBOT_CHAMPION);
  }
  if (params.victory && (params.levelId >= 3 || params.correctAnswers >= 3)) {
    awards.push(AWARD_CATALOG.EARTH_SAVIOR);
  }
  return awards;
}

export function computeGrade(
  victory: boolean,
  totalScore: number,
  crashes: number,
  correctAnswers: number
): 'S' | 'A' | 'B' | 'C' {
  if (!victory) return 'C';
  if (totalScore >= 1450 && crashes <= 1 && correctAnswers >= 2) return 'S';
  if (totalScore >= 950 && crashes <= 3) return 'A';
  if (totalScore >= 550) return 'B';
  return 'C';
}

export const DEFAULT_SETTINGS: GameSettings = {
  playerName: 'Pembalap SMP',
  soundEnabled: true,
  musicEnabled: true,
  showTouchControls: true,
  highGraphics: true,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadUnlockedLevel(): number {
  try {
    const raw = localStorage.getItem(UNLOCKED_KEY);
    const val = raw ? parseInt(raw, 10) : 5;
    // Allow players to test any level immediately (all 5 unlocked, while still tracking completed stars)
    return isNaN(val) ? 5 : Math.max(5, val);
  } catch {
    return 5;
  }
}

export function resetAllProgress(): void {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(UNLOCKED_KEY);
  } catch {
    // ignore
  }
}

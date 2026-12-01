export type RobotId = 'eco' | 'fire' | 'speed' | 'energy';

export type GameMode = 'single' | 'time_trial' | 'competition';

export type GameScreen =
  | 'menu'
  | 'robots'
  | 'levels'
  | 'leaderboard'
  | 'settings'
  | 'transition'
  | 'playing'
  | 'paused'
  | 'quiz'
  | 'results';

export type RobotAnimationState =
  | 'idle'
  | 'portalSpawn'
  | 'run'
  | 'jump'
  | 'slide'
  | 'hit'
  | 'victory'
  | 'defeat';

export interface RobotConfig {
  id: RobotId;
  name: string;
  tagline: string;
  description: string;
  specialAbility: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  stats: {
    speed: number; // 1-100
    agility: number; // 1-100
    energy: number; // 1-100
    boost: number; // 1-100
  };
  modifiers: {
    speedMult: number;
    laneSwitchSpeed: number;
    magnetRadius: number;
    boostDuration: number;
    boostChargeMult: number;
  };
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  theme: 'city' | 'jungle' | 'ocean' | 'factory' | 'galaxy';
  difficulty: 'Mudah' | 'Menengah' | 'Sulit' | 'Sangat Sulit' | 'Master';
  scienceMission: string;
  bossName: string;
  bossDescription: string;
  length: number; // track distance in meters
  baseSpeed: number; // units per second
  maxSpeed: number;
  curveStrength: number;
  slopeStrength: number;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  trackColor: string;
  neonPrimary: string;
  neonSecondary: string;
  sunColor: string;
  ambientSky: string;
  ambientGround: string;
  musicBpm: number;
  topics: string[];
}

export interface ScienceQuestion {
  id: string;
  topic: string;
  difficulty: number; // 1 to 5
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type AwardId =
  | 'SPEED_MASTER'
  | 'SCIENCE_GENIUS'
  | 'ENERGY_COLLECTOR'
  | 'ROBOT_CHAMPION'
  | 'EARTH_SAVIOR';

export interface AwardInfo {
  id: AwardId;
  title: string;
  description: string;
  color: string;
}

export interface HudSnapshot {
  score: number;
  coins: number;
  crystals: number;
  stars: number;
  energyHealth: number; // 0-100
  boostMeter: number; // 0-100
  boostActive: boolean;
  boostTimeLeft: number; // seconds
  speedKmh: number;
  progress: number; // 0-1
  elapsedTime: number; // seconds
  crashes: number;
  dodges: number;
  correctAnswers: number;
  wrongAnswers: number;
  position: number; // 1-4 in competition mode
  totalRacers: number;
  bossApproaching: boolean;
  portalOpening: boolean;
  boostCount: number;
}

export interface RaceResult {
  victory: boolean;
  levelId: number;
  levelName: string;
  mode: GameMode;
  robotId: RobotId;
  playerName: string;
  totalScore: number;
  baseScore: number;
  noCrashBonus: number;
  elapsedTime: number;
  coins: number;
  crystals: number;
  stars: number;
  totalEnergyCollected: number;
  crashes: number;
  dodges: number;
  correctAnswers: number;
  wrongAnswers: number;
  position: number;
  grade: 'S' | 'A' | 'B' | 'C';
  awards: AwardInfo[];
  defeatReason?: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  robotId: RobotId;
  levelId: number;
  mode: GameMode;
  totalScore: number;
  raceTime: number;
  energyCollected: number;
  correctAnswers: number;
  grade: 'S' | 'A' | 'B' | 'C';
  createdAt: number;
  isPlayer?: boolean;
}

export interface GameSettings {
  playerName: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
  showTouchControls: boolean;
  highGraphics: boolean;
}

export interface FloatingCallout {
  id: number;
  text: string;
  color: string;
}

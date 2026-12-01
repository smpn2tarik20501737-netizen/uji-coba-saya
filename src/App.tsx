import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { LeaderboardModal } from './components/LeaderboardModal';
import { LevelSelect } from './components/LevelSelect';
import { LevelTransition } from './components/LevelTransition';
import { MainMenu } from './components/MainMenu';
import { PauseModal } from './components/PauseModal';
import { ResultsScreen } from './components/ResultsScreen';
import { RobotSelect } from './components/RobotSelect';
import { ScienceQuizModal } from './components/ScienceQuizModal';
import { SettingsModal } from './components/SettingsModal';
import {
  computeGrade,
  DEFAULT_SETTINGS,
  evaluateAwards,
  loadLeaderboard,
  loadSettings,
  resetAllProgress,
  saveLeaderboardResult,
  saveSettings,
} from './data/leaderboard';
import { LEVEL_MAP, LEVELS } from './data/levels';
import { pickScienceQuestion } from './data/questions';
import { RobotRaceEngine } from './game/engine';
import { soundEngine } from './game/soundEngine';
import {
  FloatingCallout,
  GameMode,
  GameScreen,
  GameSettings,
  HudSnapshot,
  LeaderboardEntry,
  RaceResult,
  RobotId,
  ScienceQuestion,
} from './types/game';

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  coins: 0,
  crystals: 0,
  stars: 0,
  energyHealth: 100,
  boostMeter: 35,
  boostActive: false,
  boostTimeLeft: 0,
  speedKmh: 0,
  progress: 0,
  elapsedTime: 0,
  crashes: 0,
  dodges: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  position: 1,
  totalRacers: 1,
  bossApproaching: false,
  portalOpening: false,
  boostCount: 0,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RobotRaceEngine | null>(null);
  const usedQuestionIdsRef = useRef<Set<string>>(new Set());
  const calloutSeqRef = useRef(1);

  const [screen, setScreen] = useState<GameScreen>('menu');
  const [selectedRobot, setSelectedRobot] = useState<RobotId>('eco');
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedMode, setSelectedMode] = useState<GameMode>('single');

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [callouts, setCallouts] = useState<FloatingCallout[]>([]);

  const [activeQuiz, setActiveQuiz] = useState<{
    question: ScienceQuestion;
    isBoss: boolean;
    levelId: number;
  } | null>(null);

  const [raceResult, setRaceResult] = useState<RaceResult | null>(null);
  const [lastLeaderboardRank, setLastLeaderboardRank] = useState<number>(1);

  // Refs synced with latest state for stable engine callbacks
  const stateRef = useRef({
    selectedRobot,
    selectedLevel,
    selectedMode,
    settings,
  });
  stateRef.current = { selectedRobot, selectedLevel, selectedMode, settings };

  // Sync audio & graphics settings
  useEffect(() => {
    soundEngine.setSettings(settings.soundEnabled, settings.musicEnabled);
    saveSettings(settings);
    if (engineRef.current) {
      engineRef.current.setHighGraphics(settings.highGraphics);
    }
  }, [settings]);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const unlockAudio = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  const pushCallout = useCallback((text: string, color: string) => {
    const id = calloutSeqRef.current++;
    setCallouts((prev) => [...prev.slice(-3), { id, text, color }]);
    window.setTimeout(() => {
      setCallouts((prev) => prev.filter((c) => c.id !== id));
    }, 950);
  }, []);

  // Mount Three.js engine ONCE in isolated canvas ref
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new RobotRaceEngine(mount, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onCallout: (text, color) => {
        pushCallout(text, color);
      },
      onSciencePortal: (isBoss, levelId) => {
        const lvl = LEVEL_MAP[levelId] || LEVEL_MAP[1];
        const q = pickScienceQuestion(levelId, lvl.topics, usedQuestionIdsRef.current, isBoss);
        usedQuestionIdsRef.current.add(q.id);
        setActiveQuiz({ question: q, isBoss, levelId });
        setScreen('quiz');
      },
      onRaceFinish: ({ victory, defeatReason, snapshot }) => {
        const {
          selectedRobot: rId,
          selectedLevel: lId,
          selectedMode: gMode,
          settings: curSettings,
        } = stateRef.current;
        const lvl = LEVEL_MAP[lId] || LEVEL_MAP[1];
        const noCrashBonus = victory && snapshot.crashes === 0 ? 300 : 0;
        const totalScore = snapshot.score + noCrashBonus;
        const totalEnergy = snapshot.coins + snapshot.crystals + snapshot.stars;

        const grade = computeGrade(victory, totalScore, snapshot.crashes, snapshot.correctAnswers);
        const awards = evaluateAwards({
          victory,
          crashes: snapshot.crashes,
          correctAnswers: snapshot.correctAnswers,
          wrongAnswers: snapshot.wrongAnswers,
          totalEnergyCollected: totalEnergy,
          boostCount: snapshot.boostCount,
          mode: gMode,
          position: snapshot.position,
          levelId: lId,
        });

        const res: RaceResult = {
          victory,
          levelId: lId,
          levelName: lvl.name,
          mode: gMode,
          robotId: rId,
          playerName: curSettings.playerName,
          totalScore,
          baseScore: snapshot.score,
          noCrashBonus,
          elapsedTime: snapshot.elapsedTime,
          coins: snapshot.coins,
          crystals: snapshot.crystals,
          stars: snapshot.stars,
          totalEnergyCollected: totalEnergy,
          crashes: snapshot.crashes,
          dodges: snapshot.dodges,
          correctAnswers: snapshot.correctAnswers,
          wrongAnswers: snapshot.wrongAnswers,
          position: snapshot.position,
          grade,
          awards,
          defeatReason,
        };

        const updatedBoard = saveLeaderboardResult(res);
        setLeaderboard(updatedBoard);
        const rankIdx = updatedBoard.findIndex(
          (e) => e.isPlayer && e.totalScore === totalScore && e.levelId === lId
        );
        setLastLeaderboardRank(rankIdx >= 0 ? rankIdx + 1 : 1);
        setRaceResult(res);
        setScreen('results');
      },
    });

    engine.setHighGraphics(stateRef.current.settings.highGraphics);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [pushCallout]);

  // Launch a race with cinematic level transition
  const launchRace = useCallback(
    (levelOverride?: number, robotOverride?: RobotId, modeOverride?: GameMode) => {
      soundEngine.unlock();
      const lvlId = levelOverride ?? selectedLevel;
      const rId = robotOverride ?? selectedRobot;
      const mId = modeOverride ?? selectedMode;

      setSelectedLevel(lvlId);
      setRaceResult(null);
      setActiveQuiz(null);
      setCallouts([]);
      usedQuestionIdsRef.current.clear();
      setScreen('transition');

      window.setTimeout(() => {
        setScreen('playing');
        engineRef.current?.startRace(rId, lvlId, mId);
      }, 1150);
    },
    [selectedLevel, selectedMode, selectedRobot]
  );

  // Keyboard support for desktop testing & play alongside touch controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'playing' && screen !== 'paused') return;
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (screen === 'playing') {
          engineRef.current?.setPaused(true);
          setScreen('paused');
        } else if (screen === 'paused') {
          engineRef.current?.setPaused(false);
          setScreen('playing');
        }
        return;
      }
      if (screen !== 'playing') return;

      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        engineRef.current?.moveLeft();
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        engineRef.current?.moveRight();
      } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        engineRef.current?.jump();
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        engineRef.current?.slide();
      } else if (e.key === ' ') {
        e.preventDefault();
        engineRef.current?.activateBoost();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen]);

  const handleSelectRobot = (id: RobotId) => {
    setSelectedRobot(id);
    engineRef.current?.setShowcaseRobot(id);
  };

  const handleBackToMenu = () => {
    setActiveQuiz(null);
    setRaceResult(null);
    setScreen('menu');
    engineRef.current?.enterShowcaseMode(selectedRobot);
  };

  const handleToggleSound = () => {
    setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleQuizComplete = useCallback(
    (correct: boolean) => {
      const wasBoss = activeQuiz?.isBoss ?? false;
      setActiveQuiz(null);
      setScreen('playing');
      engineRef.current?.resumeFromQuiz(correct, wasBoss);
    },
    [activeQuiz]
  );

  const handleResetProgress = () => {
    resetAllProgress();
    setSettings(DEFAULT_SETTINGS);
    setLeaderboard(loadLeaderboard());
  };

  const currentLevelCfg = LEVEL_MAP[selectedLevel] || LEVELS[0];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#060914]">
      {/* Isolated persistent Three.js WebGL Viewport */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Screen Overlays */}
      {screen === 'menu' && (
        <MainMenu
          selectedRobot={selectedRobot}
          selectedLevel={selectedLevel}
          selectedMode={selectedMode}
          playerName={settings.playerName}
          soundEnabled={settings.soundEnabled}
          onSelectMode={setSelectedMode}
          onStartRace={() => launchRace()}
          onNavigate={setScreen}
          onToggleSound={handleToggleSound}
        />
      )}

      {screen === 'robots' && (
        <RobotSelect
          selectedRobot={selectedRobot}
          onSelectRobot={handleSelectRobot}
          onPreviewAnim={(anim) => engineRef.current?.previewShowcaseAnimation(anim)}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'levels' && (
        <LevelSelect
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          onStartLevel={(id) => launchRace(id)}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardModal entries={leaderboard} onBack={handleBackToMenu} />
      )}

      {screen === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdate={setSettings}
          onResetProgress={handleResetProgress}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'transition' && <LevelTransition level={currentLevelCfg} />}

      {(screen === 'playing' || screen === 'paused' || screen === 'quiz') && (
        <GameHUD
          hud={hud}
          levelId={selectedLevel}
          mode={selectedMode}
          soundEnabled={settings.soundEnabled}
          showTouchControls={settings.showTouchControls}
          callouts={callouts}
          onLeft={() => engineRef.current?.moveLeft()}
          onRight={() => engineRef.current?.moveRight()}
          onJump={() => engineRef.current?.jump()}
          onSlide={() => engineRef.current?.slide()}
          onBoost={() => engineRef.current?.activateBoost()}
          onPause={() => {
            engineRef.current?.setPaused(true);
            setScreen('paused');
          }}
          onRestart={() => launchRace()}
          onToggleSound={handleToggleSound}
        />
      )}

      {screen === 'paused' && (
        <PauseModal
          levelName={`LEVEL ${currentLevelCfg.id}: ${currentLevelCfg.name}`}
          soundEnabled={settings.soundEnabled}
          onResume={() => {
            engineRef.current?.setPaused(false);
            setScreen('playing');
          }}
          onRestart={() => launchRace()}
          onToggleSound={handleToggleSound}
          onQuitToMenu={handleBackToMenu}
        />
      )}

      {screen === 'quiz' && activeQuiz && (
        <ScienceQuizModal
          question={activeQuiz.question}
          isBoss={activeQuiz.isBoss}
          bossName={currentLevelCfg.bossName}
          onComplete={handleQuizComplete}
        />
      )}

      {screen === 'results' && raceResult && (
        <ResultsScreen
          result={raceResult}
          leaderboardRank={lastLeaderboardRank}
          hasNextLevel={selectedLevel < LEVELS.length}
          onNextLevel={() => launchRace(selectedLevel + 1)}
          onRestart={() => launchRace(selectedLevel)}
          onMenu={handleBackToMenu}
          onViewLeaderboard={() => setScreen('leaderboard')}
        />
      )}
    </div>
  );
}

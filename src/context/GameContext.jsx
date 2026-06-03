import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";

const GameContext = createContext(null);

// Temps de départ en secondes (10 minutes)
const INITIAL_TIME = 10 * 60;
// Pénalité en secondes pour chaque erreur
const PENALTY_SECONDS = 10;

export function GameProvider({ children }) {
  const [currentStage, setCurrentStage] = useState(0); // 0 = intro, 1-6 = étapes, 7 = boss final
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [penalties, setPenalties] = useState(0);
  const [stageScores, setStageScores] = useState({}); // { stageNum: { errors: 0, completed: false } }
  const [gameOver, setGameOver] = useState(false);
  const [teamName,    setTeamName]    = useState("");
  const [sessionCode, setSessionCode] = useState("");
  const intervalRef = useRef(null);

  // Démarrer le timer
  const startTimer = useCallback(() => {
    setIsRunning(true);
  }, []);

  // Timer tick
  useEffect(() => {
    if (!isRunning || gameOver) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          setGameOver(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isRunning, gameOver]);

  // Appliquer une pénalité de temps
  const applyPenalty = useCallback((reason = "") => {
    setPenalties((p) => p + 1);
    setTimeLeft((t) => Math.max(0, t - PENALTY_SECONDS));
    console.log(`Pénalité appliquée (-${PENALTY_SECONDS}s) : ${reason}`);
  }, []);

  // Marquer une étape comme complétée
  const completeStage = useCallback((stageNum, errors = 0) => {
    setStageScores((prev) => ({
      ...prev,
      [stageNum]: { errors, completed: true, timeAtCompletion: timeLeft },
    }));
    setCurrentStage(stageNum + 1);
  }, [timeLeft]);

  // Enregistrer une erreur dans une étape sans la compléter
  const recordError = useCallback((stageNum) => {
    setStageScores((prev) => ({
      ...prev,
      [stageNum]: {
        ...prev[stageNum],
        errors: (prev[stageNum]?.errors || 0) + 1,
      },
    }));
  }, []);

  // Calcul du score final (utilisé au Boss Final)
  // Max 100 pts: 60 pts from accuracy + 40 pts from time
  // Each error = -5 accuracy points (capped at 0)
  // Time bonus = (timeLeft / INITIAL_TIME) * 40, rounded
  const computeFinalScore = useCallback(() => {
    const totalErrors = Object.values(stageScores).reduce(
      (sum, s) => sum + (s.errors || 0), 0
    );
    const accuracyScore = Math.max(0, 60 - totalErrors * 5);
    const timeScore     = Math.round((timeLeft / INITIAL_TIME) * 40);
    return Math.min(100, accuracyScore + timeScore);
  }, [stageScores, timeLeft]);

  // Formater le timer en MM:SS
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const isTimeCritical = timeLeft < 120; // rouge sous 2 minutes

  return (
    <GameContext.Provider
      value={{
        currentStage,
        setCurrentStage,
        timeLeft,
        formatTime,
        isTimeCritical,
        isRunning,
        startTimer,
        penalties,
        applyPenalty,
        stageScores,
        completeStage,
        recordError,
        computeFinalScore,
        gameOver,
        teamName,
        setTeamName,
        sessionCode,
        setSessionCode,
        PENALTY_SECONDS,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame doit être utilisé dans un GameProvider");
  return ctx;
}

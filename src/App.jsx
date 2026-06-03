import { GameProvider, useGame } from "./context/GameContext";
import { C, GLOBAL_CSS } from "./theme";
import Navbar from "./components/Navbar";
import Stage0Intro from "./stages/Stage0Intro";
import Stage1Collect from "./stages/Stage1Collect";
import Stage2Clean from "./stages/Stage2Clean";
import Stage3Schema from "./stages/Stage3Schema";
import Stage4ACID from "./stages/Stage4ACID";
import Stage5TimeTravel from "./stages/Stage5TimeTravel";
import Stage6Vacuum from "./stages/Stage6Vacuum";
import Stage7Boss from "./stages/Stage7Boss";

function GameRouter() {
  const { currentStage } = useGame();
  if (currentStage === 0) return <Stage0Intro />;
  if (currentStage === 1) return <Stage1Collect />;
  if (currentStage === 2) return <Stage2Clean />;
  if (currentStage === 3) return <Stage3Schema />;
  if (currentStage === 4) return <Stage4ACID />;
  if (currentStage === 5) return <Stage5TimeTravel />;
  if (currentStage === 6) return <Stage6Vacuum />;
  if (currentStage === 7) return <Stage7Boss />;
  return <div style={{ padding: 40, color: C.textPrimary }}>Jeu terminé !</div>;
}

function InnerApp() {
  const { currentStage } = useGame();
  return (
    <>
      {currentStage > 0 && <Navbar />}
      <GameRouter />
    </>
  );
}

export default function App() {
  return (
    <GameProvider>
      <style>{GLOBAL_CSS}</style>
      <InnerApp />
    </GameProvider>
  );
}

import GameDetails from './components/GameDetails/GameDetails';
import { gameData } from './components/GameDetails/gameData';

function App() {
  return (
    <main>
      <GameDetails game={gameData} />
    </main>
  );
}

export default App;

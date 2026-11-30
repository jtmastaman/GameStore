import { useState, useEffect } from 'react';
import GameDetails from './components/GameDetails/GameDetails';
import { gameData as mockGameData } from './components/GameDetails/gameData';

function App() {
  const [games, setGames] = useState([]);
  const [selectedGameId, setSelectedGameId] = useState('');
  const [currentGame, setCurrentGame] = useState(mockGameData);
  const [loading, setLoading] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);

  // Load game list from database API on startup
  useEffect(() => {
    fetch('/api/games/')
      .then((res) => {
        if (!res.ok) throw new Error('API unavailable');
        return res.json();
      })
      .then((data) => {
        setGames(data);
        setDbConnected(true);
        if (data.length > 0) {
          setSelectedGameId(data[0].game_id);
          fetchGameDetails(data[0].game_id);
        }
      })
      .catch((err) => {
        console.warn('Backend database API not detected; using default mock data.', err);
      });
  }, []);

  const fetchGameDetails = (gameId) => {
    setLoading(true);
    fetch(`/api/games/${gameId}/`)
      .then((res) => res.json())
      .then((data) => {
        setCurrentGame(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching game details:', err);
        setLoading(false);
      });
  };

  const handleGameChange = (e) => {
    const newId = e.target.value;
    setSelectedGameId(newId);
    fetchGameDetails(newId);
  };

  return (
    <main>
      {/* Database Selector Toolbar */}
      <div style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            display: 'inline-block',
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: dbConnected ? '#10b981' : '#f59e0b'
          }} />
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
            {dbConnected ? `Database Connected (${games.length} games)` : 'Using Demo Mock Data'}
          </span>
        </div>

        {dbConnected && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label htmlFor="game-select" style={{ fontSize: '13px', color: '#64748b' }}>
              Choose Game:
            </label>
            <select
              id="game-select"
              value={selectedGameId}
              onChange={handleGameChange}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                fontSize: '14px',
                outline: 'none',
                background: '#ffffff',
                cursor: 'pointer'
              }}
            >
              {games.map((g) => (
                <option key={g.game_id} value={g.game_id}>
                  {g.title} ({g.console || 'Console'}) - ${g.msrp}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '64px', color: '#64748b' }}>
          Loading game details from database...
        </div>
      ) : (
        <GameDetails game={currentGame} />
      )}
    </main>
  );
}

export default App;

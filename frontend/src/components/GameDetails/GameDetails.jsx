import React, { useEffect, useState } from 'react';
import './GameDetails.css';

function GameDetails({ gameId, onBack }) {
  const [game, setGame] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoadState('loading');

    fetch(`/api/games/${encodeURIComponent(gameId)}/`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`API responded ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setGame(data);
        setLoadState('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        console.error('Could not load game details from the database API.', err);
        setLoadState('error');
      });

    return () => controller.abort();
  }, [gameId, reloadKey]);

  const backButton = (
    <button className="detail-back" type="button" onClick={onBack}>
      Back to all games
    </button>
  );

  if (loadState === 'loading') {
    return (
      <div className="game-detail-page">
        {backButton}
        <section className="detail-not-found" aria-live="polite">
          <p>Loading game details...</p>
        </section>
      </div>
    );
  }

  if (loadState === 'error') {
    return (
      <div className="game-detail-page">
        {backButton}
        <section className="detail-not-found" role="alert">
          <h1>Could not load game details</h1>
          <p>The game database API is unavailable. Make sure the Django server is running.</p>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button>
        </section>
      </div>
    );
  }

  const initials = game.title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const consoles = game.consoles.join(', ');

  const details = [
    ['Game ID', game.gameID],
    ['Release date', game.releaseDate],
    ['Genre', game.genre],
    ['Console', consoles],
    ['Developer', game.developer],
    ['Publisher', game.publisher],
    ['Game length', game.gameLength],
    ['Supported players', game.supportedPlayers],
    ['Surround sound', game.surroundSoundFormat],
    ['Edition', game.variant],
  ];

  return (
    <div className="game-detail-page">
      {backButton}

      <section className="detail-hero" aria-labelledby="detail-title">
        <div className="detail-copy">
          <p className="detail-eyebrow">{game.genre}</p>
          <h1 id="detail-title">{game.title}</h1>
          <p className="detail-subtitle">
            {consoles || 'Console not listed'} · {game.releaseDate}
          </p>
          <p className="detail-description">{game.description}</p>
          <div className="detail-price">
            <span>MSRP</span>
            <strong>{game.msrp}</strong>
          </div>
        </div>

        <div className="detail-art" aria-hidden="true">
          <span>{initials}</span>
        </div>
      </section>

      <section className="detail-information" aria-labelledby="information-title">
        <h2 id="information-title">Game information</h2>
        <dl className="detail-grid">
          {details.map(([label, value]) => (
            <div className="detail-item" key={label}>
              <dt>{label}</dt>
              <dd>{value || 'Not listed'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="detail-stores" aria-labelledby="stores-title">
        <h2 id="stores-title">Associated stores</h2>
        {game.stores.length > 0 ? (
          <ul className="detail-store-list">
            {game.stores.map((store, index) => (
              <li key={`${store}-${index}`}>{store}</li>
            ))}
          </ul>
        ) : (
          <p>No associated stores listed.</p>
        )}
      </section>
    </div>
  );
}

export default GameDetails;

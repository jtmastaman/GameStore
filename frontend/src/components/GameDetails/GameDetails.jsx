import React from 'react';
import './GameDetails.css';

function formatReleaseDate(releaseDate) {
  if (!releaseDate) {
    return 'Not listed';
  }

  const date = new Date(`${releaseDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return releaseDate;
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatPrice(price) {
  if (typeof price !== 'number') {
    return 'Price unavailable';
  }

  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

function GameDetails({ game, onBack }) {
  const initials = game.title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  const details = [
    ['Game ID', game.id],
    ['Release date', formatReleaseDate(game.releaseDate)],
    ['Genre', game.genre],
    ['Console', game.console],
    ['Developer', game.developer],
    ['Publisher', game.publisher],
    ['Game length', game.gameLength],
    [
      'Supported players',
      game.supportedPlayers
        ? `${game.supportedPlayers} ${game.supportedPlayers === 1 ? 'player' : 'players'}`
        : null,
    ],
    ['Surround sound', game.surroundSoundFormat],
    ['Edition', game.variant],
  ];

  return (
    <div className="game-detail-page">
      <button className="detail-back" type="button" onClick={onBack}>
        Back to all games
      </button>

      <section className="detail-hero" aria-labelledby="detail-title">
        <div className="detail-copy">
          <p className="detail-eyebrow">{game.genre || 'Game details'}</p>
          <h1 id="detail-title">{game.title}</h1>
          <p className="detail-subtitle">
            {game.console || 'Console not listed'} · {formatReleaseDate(game.releaseDate)}
          </p>
          <p className="detail-description">
            {game.description || 'No description available.'}
          </p>
          <div className="detail-price">
            <span>MSRP</span>
            <strong>{formatPrice(game.msrp)}</strong>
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
        {game.stores?.length > 0 ? (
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

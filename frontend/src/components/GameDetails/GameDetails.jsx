import './GameDetails.css';

function GameDetails({ game }) {
  if (!game) {
    return <p>No game information available.</p>;
  }

  return (
    <div className="game-details">

      {/* Game Header */}
      <header className="game-details-header">
        <div>
          <p className="page-label">GAME INFORMATION</p>
          <h1>{game.title}</h1>
          <p className="game-subtitle">
            {game.publisher} · {game.releaseDate}
          </p>
        </div>
      </header>

      {/* Main Game Content */}
      <section className="game-details-main">

        {/* Game Artwork */}
        <div className="game-artwork">
          {game.images?.length > 0 ? (
            <img
              src={game.images[0]}
              alt={`${game.title} cover artwork`}
            />
          ) : (
            <div className="artwork-placeholder">
              <span>GAME ARTWORK</span>
              <p>{game.title}</p>
            </div>
          )}
        </div>

        {/* Game Description */}
        <div className="game-description">
          <h2>About This Game</h2>
          <p>{game.description}</p>

          <div className="game-price">
            <span>MSRP</span>
            <strong>{game.msrp}</strong>
          </div>
        </div>

      </section>

      {/* Game Information */}
      <section className="information-section">
        <h2>Game Information</h2>

        <div className="information-grid">

          <div className="information-item">
            <span>Game ID</span>
            <strong>{game.gameID}</strong>
          </div>

          <div className="information-item">
            <span>Release Date</span>
            <strong>{game.releaseDate}</strong>
          </div>

          <div className="information-item">
            <span>Barcode</span>
            <strong>{game.barcode}</strong>
          </div>

          <div className="information-item">
            <span>Publisher</span>
            <strong>{game.publisher}</strong>
          </div>

          <div className="information-item">
            <span>Developer</span>
            <strong>{game.developer}</strong>
          </div>

          <div className="information-item">
            <span>Genre</span>
            <strong>{game.genre}</strong>
          </div>

          <div className="information-item">
            <span>Game Length</span>
            <strong>{game.gameLength}</strong>
          </div>

          <div className="information-item">
            <span>Supported Players</span>
            <strong>{game.supportedPlayers}</strong>
          </div>

          <div className="information-item">
            <span>Surround Sound</span>
            <strong>{game.surroundSoundFormat}</strong>
          </div>

          <div className="information-item">
            <span>Variant</span>
            <strong>{game.variant}</strong>
          </div>

        </div>
      </section>

      {/* Supported Consoles */}
      <section className="related-section">
        <h2>Supported Consoles</h2>

        <div className="related-list">
          {game.consoles?.length > 0 ? (
            game.consoles.map((consoleName, index) => (
              <span className="related-tag" key={index}>
                {consoleName}
              </span>
            ))
          ) : (
            <p>No console information available.</p>
          )}
        </div>
      </section>

      {/* Associated Stores */}
      <section className="related-section">
        <h2>Associated Stores</h2>

        <div className="related-list">
          {game.stores?.length > 0 ? (
            game.stores.map((store, index) => (
              <span className="related-tag" key={index}>
                {store}
              </span>
            ))
          ) : (
            <p>No store information available.</p>
          )}
        </div>
      </section>

    </div>
  );
}

export default GameDetails;

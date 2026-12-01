import React, { useEffect, useMemo, useState } from 'react';
import GameDetails from './components/GameDetails/GameDetails';
import Admin from './components/Admin/Admin';

function isAdminUrl() {
  return new URLSearchParams(window.location.search).get('view') === 'admin';
}

function isPlainLeftClick(event) {
  return !(
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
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

function GameCard({ game, onSelect }) {
  const initials = game.title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
  const href = `?game=${encodeURIComponent(game.game_id)}`;

  function handleClick(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    window.history.pushState({ gameDetail: true }, '', href);
    onSelect(game.game_id);
  }

  return (
    <article className="game-card">
      <a className="game-card-link" href={href} onClick={handleClick}>
        <div className="game-card-art" aria-hidden="true">
          <span className="game-card-art__initials">{initials}</span>
        </div>

        <div className="game-card-content">
          <div className="game-card-heading">
            <div>
              <p className="game-card-genre">{game.genre || 'Uncategorized'}</p>
              <h2>{game.title}</h2>
            </div>
            <strong className="game-card-price">{formatPrice(game.msrp)}</strong>
          </div>

          <div className="game-card-meta">
            <span>{game.console || 'Console not listed'}</span>
          </div>

          <div className="game-card-footer">
            <span>{game.publisher || 'Publisher unknown'}</span>
            <span className="game-card-id">ID {game.game_id}</span>
          </div>
        </div>
      </a>
    </article>
  );
}

function App() {
  const [games, setGames] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedGameId, setSelectedGameId] = useState(
    () => new URLSearchParams(window.location.search).get('game')
  );
  const [isAdmin, setIsAdmin] = useState(isAdminUrl);
  const selectedGame = games.find((game) => game.game_id === selectedGameId);

  const genres = useMemo(
    () => [...new Set(games.map((game) => game.genre).filter(Boolean))].sort(),
    [games]
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoadState('loading');

    fetch('/api/games/', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`API responded ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setGames(data);
        setLoadState('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        console.error('Could not load games from the database API.', err);
        setLoadState('error');
      });

    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    function handlePopState() {
      setSelectedGameId(new URLSearchParams(window.location.search).get('game'));
      setIsAdmin(isAdminUrl());
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (isAdmin) {
      document.title = 'Admin | GameStore';
    } else {
      document.title = selectedGame ? `${selectedGame.title} | GameStore` : 'GameStore';
    }
  }, [selectedGame, isAdmin]);

  function openAdmin(event) {
    if (!isPlainLeftClick(event)) return;
    event.preventDefault();
    window.history.pushState({}, '', '?view=admin');
    setSelectedGameId(null);
    setIsAdmin(true);
  }

  function leaveAdmin() {
    window.history.pushState({}, '', window.location.pathname);
    setIsAdmin(false);
  }

  function returnToCatalog() {
    if (window.history.state?.gameDetail) {
      window.history.back();
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.delete('game');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    setSelectedGameId(null);
  }

  const filteredGames = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return games.filter((game) => {
      const matchesGenre = !selectedGenre || game.genre === selectedGenre;
      const searchableText = [
        game.title,
        game.genre,
        game.publisher,
        game.console,
        game.game_id,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return matchesGenre && (!searchTerm || searchableText.includes(searchTerm));
    });
  }, [games, search, selectedGenre]);

  return (
    <main className="app-shell">
      <header className="site-header">
        <a
          className="brand"
          href="/"
          aria-label="GameStore home"
          onClick={(event) => {
            if (!isPlainLeftClick(event)) return;
            if (isAdmin) {
              event.preventDefault();
              leaveAdmin();
            } else if (selectedGame) {
              event.preventDefault();
              returnToCatalog();
            }
          }}
        >
          <span className="brand-mark" aria-hidden="true">G</span>
          <span>GameStore</span>
        </a>
        <nav className="header-nav" aria-label="Site">
          {isAdmin ? (
            <a
              className="header-link"
              href="/"
              onClick={(event) => {
                if (!isPlainLeftClick(event)) return;
                event.preventDefault();
                leaveAdmin();
              }}
            >
              Back to catalog
            </a>
          ) : (
            <a className="header-link" href="?view=admin" onClick={openAdmin}>
              Admin
            </a>
          )}
          <span className="header-caption">GAME DATABASE</span>
        </nav>
      </header>

      {isAdmin ? (
        <Admin onGamesChanged={() => setReloadKey((key) => key + 1)} />
      ) : loadState === 'loading' ? (
        <section className="detail-not-found" aria-live="polite">
          <p>Loading games from the database...</p>
        </section>
      ) : loadState === 'error' ? (
        <section className="detail-not-found" role="alert">
          <h1>Could not load games</h1>
          <p>The game database API is unavailable. Make sure the Django server is running.</p>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button>
        </section>
      ) : selectedGame ? (
        <GameDetails gameId={selectedGame.game_id} onBack={returnToCatalog} />
      ) : selectedGameId ? (
        <section className="detail-not-found">
          <h1>Game not found</h1>
          <p>This game is not in the current catalog.</p>
          <button type="button" onClick={returnToCatalog}>Back to catalog</button>
        </section>
      ) : (
        <>
          <section className="catalog-intro" aria-labelledby="page-title">
            <p className="eyebrow">THE COLLECTION</p>
            <h1 id="page-title">Find your next game.</h1>
            <p className="intro-copy">
              Browse the catalog, search by title or details, and filter by genre.
            </p>
          </section>

          <section className="catalog-controls" aria-label="Game catalog filters">
            <label className="search-control">
              <span className="sr-only">Search games</span>
              <span className="search-icon" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search games, publishers, consoles..."
              />
            </label>

            <label className="genre-control">
              <span className="sr-only">Filter by genre</span>
              <select
                value={selectedGenre}
                onChange={(event) => setSelectedGenre(event.target.value)}
              >
                <option value="">All genres</option>
                {genres.map((genre) => (
                  <option value={genre} key={genre}>{genre}</option>
                ))}
              </select>
            </label>
          </section>

          <section className="catalog-results" aria-live="polite">
            <div className="results-heading">
              <h2>Game library</h2>
              <p>
                Showing <strong>{filteredGames.length}</strong> of {games.length} games
              </p>
            </div>

            {filteredGames.length > 0 ? (
              <div className="game-grid">
                {filteredGames.map((game) => (
                  <GameCard
                    game={game}
                    key={game.game_id}
                    onSelect={setSelectedGameId}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>No games found</h3>
                <p>Try a different search or clear the genre filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedGenre('');
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          <footer className="site-footer">
            <span>GameStore catalog</span>
            <span>{games.length} games in the collection</span>
          </footer>
        </>
      )}
    </main>
  );
}

export default App;

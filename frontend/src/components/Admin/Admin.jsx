import React, { Fragment, useEffect, useMemo, useState } from 'react';
import StockEditor from './StockEditor';
import './Admin.css';

const EMPTY_FORM = {
  game_id: '',
  title: '',
  console_id: '',
  genre: '',
  publisher: '',
  developer: '',
  release_date: '',
  msrp: '',
  game_length: '',
  supported_players: '',
  surround_sound_format: '',
  variant: '',
  description: '',
};

function formatPrice(price) {
  if (typeof price !== 'number') {
    return '—';
  }

  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

function toNumber(value) {
  return value === '' ? null : Number(value);
}

async function readError(res, notFoundMessage) {
  const type = res.headers.get('content-type') || '';
  if (type.includes('application/json')) {
    const body = await res.json();
    if (body.error) return body.error;
  }
  if (res.status === 404) return notFoundMessage;
  return `The server responded ${res.status}.`;
}

function Admin({ onGamesChanged }) {
  const [games, setGames] = useState([]);
  const [consoles, setConsoles] = useState([]);
  const [stores, setStores] = useState([]);
  const [stockGameId, setStockGameId] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const getJson = (url) =>
      fetch(url, { signal: controller.signal }).then((res) => {
        if (!res.ok) throw new Error(`${url} responded ${res.status}`);
        return res.json();
      });

    setLoadState('loading');
    Promise.all([getJson('/api/games/'), getJson('/api/consoles/'), getJson('/api/stores/')])
      .then(([gameData, consoleData, storeData]) => {
        setGames(gameData);
        setConsoles(consoleData);
        setStores(storeData);
        setLoadState('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        console.error('Could not load admin data from the API.', err);
        setLoadState('error');
      });

    return () => controller.abort();
  }, [reloadKey]);

  const filteredGames = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return games;
    return games.filter((game) =>
      [game.title, game.game_id, game.console, game.genre]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term)
    );
  }, [games, filter]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleAdd(event) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = {
      ...form,
      game_id: form.game_id.trim(),
      title: form.title.trim(),
      console_id: Number(form.console_id),
      msrp: toNumber(form.msrp),
      game_length: toNumber(form.game_length),
      supported_players: toNumber(form.supported_players),
    };

    try {
      const res = await fetch('/api/games/create/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error(await readError(res, 'That console no longer exists.'));
      }

      const created = await res.json();
      setGames((current) =>
        [...current, created].sort((a, b) => a.title.localeCompare(b.title))
      );
      setForm(EMPTY_FORM);
      setMessage({ type: 'success', text: `Added "${created.title}".` });
      onGamesChanged();
    } catch (err) {
      setMessage({ type: 'error', text: `Could not add the game. ${err.message}` });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(game) {
    const confirmed = window.confirm(
      `Delete "${game.title}" (ID ${game.game_id})?\n\n` +
        'This also removes its store stock, images, and hardware links. It cannot be undone.'
    );
    if (!confirmed) return;

    setDeletingId(game.game_id);
    setMessage(null);

    try {
      const res = await fetch(`/api/games/${encodeURIComponent(game.game_id)}/delete/`, {
        method: 'DELETE',
      });
      if (!res.ok && res.status !== 404) {
        throw new Error(await readError(res, 'Game not found.'));
      }

      setGames((current) => current.filter((g) => g.game_id !== game.game_id));
      setStockGameId((current) => (current === game.game_id ? null : current));
      setMessage({ type: 'success', text: `Deleted "${game.title}".` });
      onGamesChanged();
    } catch (err) {
      setMessage({ type: 'error', text: `Could not delete "${game.title}". ${err.message}` });
    } finally {
      setDeletingId(null);
    }
  }

  if (loadState === 'loading') {
    return (
      <section className="detail-not-found" aria-live="polite">
        <p>Loading admin data...</p>
      </section>
    );
  }

  if (loadState === 'error') {
    return (
      <section className="detail-not-found" role="alert">
        <h1>Could not load admin data</h1>
        <p>The game database API is unavailable. Make sure the Django server is running.</p>
        <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button>
      </section>
    );
  }

  return (
    <div className="admin-page">
      <section className="catalog-intro">
        <p className="eyebrow">ADMIN</p>
        <h1>Manage games</h1>
        <p className="intro-copy">Add new games to the catalog, edit store stock, or remove existing games.</p>
      </section>

      {message && (
        <p
          className={`admin-message admin-message--${message.type}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}

      <section className="admin-panel" aria-labelledby="add-game-title">
        <h2 id="add-game-title">Add a game</h2>
        <form className="admin-form" onSubmit={handleAdd}>
          <label>
            <span>Game ID *</span>
            <input name="game_id" value={form.game_id} onChange={updateField} required placeholder="e.g. 102150181106" />
          </label>
          <label>
            <span>Title *</span>
            <input name="title" value={form.title} onChange={updateField} required />
          </label>
          <label>
            <span>Console *</span>
            <select name="console_id" value={form.console_id} onChange={updateField} required>
              <option value="">Select a console</option>
              {consoles.map((c) => (
                <option key={c.console_id} value={c.console_id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span>Genre</span>
            <input name="genre" value={form.genre} onChange={updateField} />
          </label>
          <label>
            <span>Publisher</span>
            <input name="publisher" value={form.publisher} onChange={updateField} />
          </label>
          <label>
            <span>Developer</span>
            <input name="developer" value={form.developer} onChange={updateField} />
          </label>
          <label>
            <span>Release date</span>
            <input type="date" name="release_date" value={form.release_date} onChange={updateField} />
          </label>
          <label>
            <span>MSRP ($)</span>
            <input type="number" name="msrp" value={form.msrp} onChange={updateField} min="0" step="0.01" />
          </label>
          <label>
            <span>Game length (hrs)</span>
            <input type="number" name="game_length" value={form.game_length} onChange={updateField} min="0" step="0.5" />
          </label>
          <label>
            <span>Supported players</span>
            <input type="number" name="supported_players" value={form.supported_players} onChange={updateField} min="1" step="1" />
          </label>
          <label>
            <span>Surround sound</span>
            <input name="surround_sound_format" value={form.surround_sound_format} onChange={updateField} />
          </label>
          <label>
            <span>Edition</span>
            <input name="variant" value={form.variant} onChange={updateField} />
          </label>
          <label className="admin-form__wide">
            <span>Description</span>
            <textarea name="description" value={form.description} onChange={updateField} rows="3" />
          </label>
          <div className="admin-form__actions">
            <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
              {saving ? 'Adding...' : 'Add game'}
            </button>
            <button type="button" className="admin-button" onClick={() => setForm(EMPTY_FORM)} disabled={saving}>
              Clear
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel" aria-labelledby="game-list-title">
        <div className="admin-panel__heading">
          <h2 id="game-list-title">Games ({games.length})</h2>
          <label className="search-control admin-filter">
            <span className="sr-only">Filter games</span>
            <span className="search-icon" aria-hidden="true" />
            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter by title, ID, console..."
            />
          </label>
        </div>

        {filteredGames.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Title</th>
                  <th scope="col">Console</th>
                  <th scope="col">Genre</th>
                  <th scope="col" className="admin-table__num">MSRP</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredGames.map((game) => {
                  const stockOpen = stockGameId === game.game_id;
                  return (
                    <Fragment key={game.game_id}>
                      <tr className={stockOpen ? 'admin-table__row--open' : undefined}>
                        <td className="admin-table__id">{game.game_id}</td>
                        <td>{game.title}</td>
                        <td>{game.console || '—'}</td>
                        <td>{game.genre || '—'}</td>
                        <td className="admin-table__num">{formatPrice(game.msrp)}</td>
                        <td className="admin-table__actions">
                          <div className="admin-table__buttons">
                            <button
                              type="button"
                              className="admin-button admin-button--small"
                              onClick={() => setStockGameId(stockOpen ? null : game.game_id)}
                              aria-expanded={stockOpen}
                              aria-label={`${stockOpen ? 'Hide' : 'Edit'} stock for ${game.title}`}
                            >
                              Stock
                            </button>
                            <button
                              type="button"
                              className="admin-button admin-button--danger"
                              onClick={() => handleDelete(game)}
                              disabled={deletingId === game.game_id}
                              aria-label={`Delete ${game.title}`}
                            >
                              {deletingId === game.game_id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {stockOpen && (
                        <tr className="admin-table__stock-row">
                          <td colSpan={6}>
                            <StockEditor
                              game={game}
                              stores={stores}
                              onClose={() => setStockGameId(null)}
                            />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-empty">No games match that filter.</p>
        )}
      </section>
    </div>
  );
}

export default Admin;

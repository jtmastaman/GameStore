import React, { useEffect, useState } from 'react';

const WHOLE_NUMBER = /^\d+$/;

async function readError(res) {
  const type = res.headers.get('content-type') || '';
  if (type.includes('application/json')) {
    const body = await res.json();
    if (body.error) return body.error;
  }
  if (res.status === 404) return 'The game or store no longer exists.';
  return `The server responded ${res.status}.`;
}

function StockEditor({ game, stores, onClose }) {
  const [loadState, setLoadState] = useState('loading');
  const [reloadKey, setReloadKey] = useState(0);
  // Last quantities confirmed by the server, keyed by store_id.
  const [saved, setSaved] = useState({});
  // What is in each input right now, as text, keyed by store_id.
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoadState('loading');
    setMessage(null);

    fetch(`/api/games/${encodeURIComponent(game.game_id)}/stock/`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Stock request responded ${res.status}`);
        return res.json();
      })
      .then((rows) => {
        const quantities = {};
        stores.forEach((store) => {
          quantities[store.store_id] = 0;
        });
        rows.forEach((row) => {
          quantities[row.store_id] = row.quantity ?? 0;
        });
        setSaved(quantities);
        setValues(
          Object.fromEntries(Object.entries(quantities).map(([id, qty]) => [id, String(qty)]))
        );
        setLoadState('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        console.error(`Could not load stock for ${game.game_id}.`, err);
        setLoadState('error');
      });

    return () => controller.abort();
  }, [game.game_id, stores, reloadKey]);

  const invalidIds = stores
    .map((store) => store.store_id)
    .filter((id) => !WHOLE_NUMBER.test((values[id] ?? '').trim()));
  const changedIds = stores
    .map((store) => store.store_id)
    .filter((id) => !invalidIds.includes(id) && Number(values[id]) !== saved[id]);
  const savedTotal = Object.values(saved).reduce((sum, qty) => sum + qty, 0);

  function updateValue(storeId, value) {
    setValues((current) => ({ ...current, [storeId]: value }));
  }

  function resetValues() {
    setValues(Object.fromEntries(Object.entries(saved).map(([id, qty]) => [id, String(qty)])));
    setMessage(null);
  }

  async function handleSave(event) {
    event.preventDefault();
    if (invalidIds.length > 0 || changedIds.length === 0) return;

    setSaving(true);
    setMessage(null);

    const results = await Promise.allSettled(
      changedIds.map(async (storeId) => {
        const res = await fetch(`/api/games/${encodeURIComponent(game.game_id)}/stock/update/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ store_id: storeId, quantity: Number(values[storeId]) }),
        });
        if (!res.ok) throw new Error(await readError(res));
        return res.json();
      })
    );

    const updated = {};
    const failures = [];
    results.forEach((result, index) => {
      const storeId = changedIds[index];
      if (result.status === 'fulfilled') {
        updated[storeId] = result.value.quantity;
      } else {
        const store = stores.find((s) => s.store_id === storeId);
        failures.push(`${store ? store.location : `Store ${storeId}`}: ${result.reason.message}`);
      }
    });
    setSaved((current) => ({ ...current, ...updated }));

    const savedCount = Object.keys(updated).length;
    if (failures.length === 0) {
      setMessage({
        type: 'success',
        text: `Saved stock for ${savedCount} store${savedCount === 1 ? '' : 's'}.`,
      });
    } else {
      setMessage({
        type: 'error',
        text:
          (savedCount > 0 ? `Saved ${savedCount}, but ` : '') +
          `${failures.length} could not be saved. ${failures.join(' ')}`,
      });
    }
    setSaving(false);
  }

  const headingId = `stock-title-${game.game_id}`;

  return (
    <section className="stock-editor" aria-labelledby={headingId}>
      <div className="stock-editor__heading">
        <h3 id={headingId}>
          Stock for {game.title}
          {loadState === 'ready' && (
            <span className="stock-editor__total"> · {savedTotal} in stock across all stores</span>
          )}
        </h3>
        <button type="button" className="admin-button stock-editor__close" onClick={onClose}>
          Close
        </button>
      </div>

      {loadState === 'loading' && <p className="admin-empty" aria-live="polite">Loading stock...</p>}

      {loadState === 'error' && (
        <div role="alert">
          <p className="admin-empty">Could not load stock for this game.</p>
          <button type="button" className="admin-button" onClick={() => setReloadKey((key) => key + 1)}>
            Try again
          </button>
        </div>
      )}

      {loadState === 'ready' && (
        <form onSubmit={handleSave}>
          <div className="stock-editor__grid">
            {stores.map((store) => {
              const id = store.store_id;
              const invalid = invalidIds.includes(id);
              const changed = changedIds.includes(id);
              return (
                <label
                  key={id}
                  className={
                    'stock-editor__field' +
                    (changed ? ' stock-editor__field--changed' : '') +
                    (invalid ? ' stock-editor__field--invalid' : '')
                  }
                >
                  <span>{store.location}</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={values[id] ?? ''}
                    onChange={(event) => updateValue(id, event.target.value)}
                    aria-invalid={invalid}
                    disabled={saving}
                  />
                  {invalid && <small>Enter a whole number, 0 or more.</small>}
                </label>
              );
            })}
          </div>

          {message && (
            <p
              className={`admin-message admin-message--${message.type} stock-editor__message`}
              role={message.type === 'error' ? 'alert' : 'status'}
            >
              {message.text}
            </p>
          )}

          <div className="stock-editor__actions">
            <button
              type="submit"
              className="admin-button admin-button--primary"
              disabled={saving || changedIds.length === 0 || invalidIds.length > 0}
            >
              {saving
                ? 'Saving...'
                : changedIds.length > 0
                  ? `Save ${changedIds.length} change${changedIds.length === 1 ? '' : 's'}`
                  : 'No changes'}
            </button>
            <button
              type="button"
              className="admin-button"
              onClick={resetValues}
              disabled={saving || (changedIds.length === 0 && invalidIds.length === 0)}
            >
              Reset
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default StockEditor;

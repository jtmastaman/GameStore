
## Prerequisites

- **Python 3.12+**
- **Node.js 20+** and npm
- **Git**

## Declarations

The database was populated via the generate_database script. The tables with words for titles, names, etc. were generated via AI. The frontend UI was AI-assisted. Anything related to the database itself and database queries, such as insertions, deletions, get requests, etc were all made by hand.

## 1. Get the code

```
git clone https://github.com/jtmastaman/GameStore.git
cd GameStore
```

## 2. Set up the backend

Create a virtual environment and install Django (6.1 or newer is required):

```
python -m venv .venv
.venv\Scripts\Activate.ps1        
pip install "django>=6.1"
```

If PowerShell blocks `Activate.ps1`, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then try again.

Start the server:

```powershell
python manage.py runserver
```

The backend now runs at http://127.0.0.1:8000. Leave this terminal open.

## 3. Set up the frontend

In a **second terminal**, starting in the project root:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server forwards every `/api` request to the Django server on port 8000, so **both servers must be running**. If Django is not running, the page shows "Could not load games" with a **Try again** button.

## Using the app

### React catalog (http://localhost:5173)

- **Search** matches title, genre, developer, publisher, console and game ID.
- **Genre filter** narrows the list to one genre. **Clear filters** resets both.
- **Click a game card** to open its details page. The URL (`?game=<id>`) can be shared or bookmarked.
- **Back to all games** or the **GameStore** logo returns to the catalog. The browser Back button also works.

### Django pages (http://127.0.0.1:8000)

The backend also serves a simpler server-rendered version of the site:

- `/`: the game list. Add `?q=<text>` to search by title.
- `/games/<game_id>/`: game details, with stores and images.

### JSON API

| Endpoint | Returns |
| --- | --- |
| `GET /api/games/` | All games, sorted by title, each with its list of store locations |
| `GET /api/games/<game_id>/` | One game, including its store locations and image URLs |

Example: http://127.0.0.1:8000/api/games/

## Working with the database

### Schema

`schema_draft.sql` defines the tables:

- `console`, `game`, `hardware`
- `store`
- `game_in_store`, `hardware_in_store`: inventory quantities, which must be 0 or more
- `hardware_console`, `game_supports_hardware`: compatibility links
- `game_master_image`, `hardware_master_image`: image URLs for each viewing angle

The Django models in `catalog/models.py` match these tables. They are marked `managed = False`, so Django never changes the schema.

### Run the test queries

`test_queries.sql` adds a test game, stocks it, sells copies, tries an invalid sale (which should be rejected) and edits a description. To run it:

```
python run_test_queries.py
```

## Production build of the frontend

```powershell
cd frontend
npm run build      # outputs to frontend/dist
npm run preview    # serves the built files locally
```

`npm run preview` uses the same `/api` proxy as the dev server, so Django must be running for it too.

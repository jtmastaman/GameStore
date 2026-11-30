# GameStore

Project 4402 DB class.

## Frontend game catalog

The React catalog reads its game list from `frontend/src/data/games.json`. To refresh that file after updating `gamestore.db` in the project root, run:

```powershell
python export_games.py
```

Then start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Click a game card to open its details; the detail URL can be shared directly, and Back to all games returns to the catalog. Search and genre filtering run in the browser; this project does not require an API server.

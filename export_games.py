import json
import sqlite3
from pathlib import Path


ROOT = Path(__file__).resolve().parent
DATABASE = ROOT / "gamestore.db"
OUTPUT = ROOT / "frontend" / "src" / "data" / "games.json"


def main():
    if not DATABASE.exists():
        raise FileNotFoundError(f"Database not found: {DATABASE}")

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    with sqlite3.connect(DATABASE) as connection:
        connection.row_factory = sqlite3.Row
        rows = connection.execute(
            """
            SELECT g.game_id, g.title, g.description, g.release_date, g.genre,
                   g.game_length, g.developer, g.publisher, g.msrp,
                   g.surround_sound_format, g.variant, g.supported_players,
                   c.name AS console
            FROM game AS g
            JOIN console AS c ON c.console_id = g.console_id
            ORDER BY g.title COLLATE NOCASE
            """
        ).fetchall()
        store_rows = connection.execute(
            """
            SELECT game_in_store.game_id, store.location
            FROM game_in_store
            JOIN store ON store.store_id = game_in_store.store_id
            ORDER BY store.location
            """
        ).fetchall()

    stores_by_game = {}
    for row in store_rows:
        stores_by_game.setdefault(row["game_id"], []).append(row["location"])

    games = [
        {
            "id": row["game_id"],
            "title": row["title"],
            "description": row["description"],
            "releaseDate": row["release_date"],
            "genre": row["genre"],
            "gameLength": row["game_length"],
            "developer": row["developer"],
            "publisher": row["publisher"],
            "msrp": row["msrp"],
            "surroundSoundFormat": row["surround_sound_format"],
            "supportedPlayers": row["supported_players"],
            "variant": row["variant"],
            "console": row["console"],
            "stores": stores_by_game.get(row["game_id"], []),
        }
        for row in rows
    ]

    OUTPUT.write_text(json.dumps(games, indent=2) + "\n", encoding="utf-8")
    print(f"Exported {len(games)} games to {OUTPUT}")


if __name__ == "__main__":
    main()

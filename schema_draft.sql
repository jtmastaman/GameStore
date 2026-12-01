CREATE TABLE console (console_id INTEGER PRIMARY KEY, name TEXT NOT NULL, manufacturer TEXT, region TEXT);
CREATE TABLE game (game_id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT, release_date DATE, genre TEXT,
  game_length REAL, developer TEXT, publisher TEXT, msrp REAL, surround_sound_format TEXT, variant TEXT,
  supported_players INTEGER, console_id INTEGER NOT NULL REFERENCES console(console_id));
CREATE TABLE hardware (hardware_id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT, release_date DATE,
  manufacturer TEXT, category TEXT, msrp REAL);
CREATE TABLE hardware_console (hardware_id TEXT REFERENCES hardware, console_id INTEGER REFERENCES console, PRIMARY KEY (hardware_id, console_id));
CREATE TABLE game_supports_hardware (game_id TEXT REFERENCES game, hardware_id TEXT REFERENCES hardware, PRIMARY KEY (game_id, hardware_id));
CREATE TABLE store (store_id INTEGER PRIMARY KEY, location TEXT, manager TEXT, phone TEXT);
CREATE TABLE game_in_store (game_id TEXT REFERENCES game, store_id INTEGER REFERENCES store, quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0), PRIMARY KEY (game_id, store_id));
CREATE TABLE hardware_in_store (hardware_id TEXT REFERENCES hardware, store_id INTEGER REFERENCES store, quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0), PRIMARY KEY (hardware_id, store_id));
CREATE TABLE game_master_image (game_id TEXT REFERENCES game(game_id), angle TEXT, image_url TEXT NOT NULL, PRIMARY KEY (game_id, angle));
CREATE TABLE hardware_master_image (hardware_id TEXT REFERENCES hardware(hardware_id), angle TEXT, image_url TEXT NOT NULL, PRIMARY KEY (hardware_id, angle));

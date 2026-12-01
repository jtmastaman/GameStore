-- GameStore test queries
-- Run with:  python run_test_queries.py gamestore.db
-- All changes are rolled back at the end, so the database is left unchanged
-- and the tests can be run again and again.

-- TEST 1: Add a new game to the database
INSERT INTO game (game_id, title, description, release_date, genre, msrp, console_id)
VALUES ('TEST-0001', 'Star Drift (Test Game)', 'Original description', '2026-11-30', 'Adventure', 59.99,
        (SELECT MIN(console_id) FROM console));
SELECT g.game_id, g.title, g.msrp, c.name AS console
FROM game g JOIN console c ON g.console_id = c.console_id
WHERE g.game_id = 'TEST-0001';

-- TEST 2: Add item to inventory (stock 5 copies of the new game at a store)
INSERT INTO game_in_store (game_id, store_id, quantity)
VALUES ('TEST-0001', (SELECT MIN(store_id) FROM store), 5);
SELECT g.title, s.location, gs.quantity
FROM game_in_store gs
JOIN game g  ON gs.game_id = g.game_id
JOIN store s ON gs.store_id = s.store_id
WHERE gs.game_id = 'TEST-0001';

-- TEST 3: Remove item from inventory (sell 2 copies: 5 -> 3)
UPDATE game_in_store SET quantity = quantity - 2
WHERE game_id = 'TEST-0001' AND store_id = (SELECT MIN(store_id) FROM store);
SELECT g.title, s.location, gs.quantity
FROM game_in_store gs
JOIN game g  ON gs.game_id = g.game_id
JOIN store s ON gs.store_id = s.store_id
WHERE gs.game_id = 'TEST-0001';

-- TEST 4: Try to take out an item that does not exist
-- 4a: a game that is not in the database -> nothing is changed
UPDATE game_in_store SET quantity = quantity - 1 WHERE game_id = 'NO-SUCH-GAME';
SELECT changes() AS rows_changed;
-- 4b: more copies than the store has (3 in stock, take 10) -> EXPECT ERROR
UPDATE game_in_store SET quantity = quantity - 10
WHERE game_id = 'TEST-0001' AND store_id = (SELECT MIN(store_id) FROM store);
SELECT g.title, gs.quantity AS quantity_still_in_stock
FROM game_in_store gs JOIN game g ON gs.game_id = g.game_id
WHERE gs.game_id = 'TEST-0001';

-- TEST 5: Change a game's description
UPDATE game SET description = 'Updated description: now includes bonus DLC'
WHERE game_id = 'TEST-0001';
SELECT game_id, title, description FROM game WHERE game_id = 'TEST-0001';

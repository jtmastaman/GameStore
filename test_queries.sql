-- Q1: Each game with its console and the hardware it supports (4-table join)
SELECT g.title AS game, c.name AS console, h.title AS supported_hardware, h.category
FROM game g
JOIN console c                ON g.console_id = c.console_id
JOIN game_supports_hardware s ON g.game_id = s.game_id
JOIN hardware h               ON s.hardware_id = h.hardware_id
ORDER BY g.title
LIMIT 10;

-- Q2: Number of games and average MSRP per console (GROUP BY + aggregates)
SELECT c.name AS console, c.manufacturer, COUNT(g.game_id) AS num_games, ROUND(AVG(g.msrp), 2) AS avg_msrp
FROM console c
LEFT JOIN game g ON g.console_id = c.console_id
GROUP BY c.console_id
ORDER BY num_games DESC;

-- Q3: Stores that carry at least 3 different games, with total copies in stock (GROUP BY + HAVING)
SELECT st.location, st.manager, COUNT(gs.game_id) AS different_games, SUM(gs.quantity) AS total_copies
FROM store st
JOIN game_in_store gs ON st.store_id = gs.store_id
GROUP BY st.store_id
HAVING COUNT(gs.game_id) >= 3
ORDER BY different_games DESC;

-- Q4: Games priced above the average MSRP for their own console (correlated subquery)
SELECT g.title, c.name AS console, g.msrp
FROM game g
JOIN console c ON g.console_id = c.console_id
WHERE g.msrp > (SELECT AVG(g2.msrp) FROM game g2 WHERE g2.console_id = g.console_id)
ORDER BY c.name, g.msrp DESC;

-- Q5: Games in the catalog that no store currently has in stock (NOT EXISTS)
SELECT g.title, c.name AS console, g.release_date
FROM game g
JOIN console c ON g.console_id = c.console_id
WHERE NOT EXISTS (
    SELECT 1 FROM game_in_store gs
    WHERE gs.game_id = g.game_id AND gs.quantity > 0
)
ORDER BY g.release_date DESC;

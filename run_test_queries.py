"""Run the GameStore test queries and print each result.

Usage:  python run_test_queries.py [database file] [sql file]
Defaults: gamestore.db and test_queries.sql

Every change the tests make is rolled back at the end, so the database
is left exactly as it was.
"""
import sqlite3
import sys

db_path = sys.argv[1] if len(sys.argv) > 1 else "gamestore.db"
sql_path = sys.argv[2] if len(sys.argv) > 2 else "test_queries.sql"

conn = sqlite3.connect(db_path)
conn.execute("PRAGMA foreign_keys = ON")
cur = conn.cursor()


def print_table(cursor):
    cols = [d[0] for d in cursor.description]
    rows = [[("" if v is None else str(v)) for v in r] for r in cursor.fetchall()]
    widths = [max(len(c), *(len(r[i]) for r in rows)) if rows else len(c) for i, c in enumerate(cols)]
    line = "+-" + "-+-".join("-" * w for w in widths) + "-+"
    print(line)
    print("| " + " | ".join(c.ljust(w) for c, w in zip(cols, widths)) + " |")
    print(line)
    for r in rows:
        print("| " + " | ".join(v.ljust(w) for v, w in zip(r, widths)) + " |")
    print(line)
    if not rows:
        print("(no rows)")


statement, expect_error = "", False
with open(sql_path, encoding="utf-8") as f:
    for raw in f:
        stripped = raw.strip()
        if stripped.startswith("--"):
            text = stripped[2:].strip()
            if text.startswith("TEST"):
                print("\n" + "=" * 70 + "\n" + text + "\n" + "=" * 70)
            elif text[:2] in ("4a", "4b"):
                print("\n" + text)
            if "EXPECT ERROR" in text:
                expect_error = True
            continue
        statement += raw
        if not sqlite3.complete_statement(statement):
            continue
        sql, statement = statement.strip(), ""
        try:
            cur.execute(sql)
            if cur.description:
                print_table(cur)
            else:
                print(f"OK: {sql.split()[0].upper()} changed {cur.rowcount} row(s)")
            if expect_error:
                print("WARNING: expected this statement to be rejected, but it ran")
        except sqlite3.Error as e:
            label = "Rejected as expected" if expect_error else "UNEXPECTED ERROR"
            print(f"{label}: {e}")
        expect_error = False

conn.rollback()
conn.close()
print("\nAll test changes rolled back. The database is unchanged.")

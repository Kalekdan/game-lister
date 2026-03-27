import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, '..', 'game-lister.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS source_games (
    source_id    TEXT PRIMARY KEY,
    games        TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(games)),
    last_scanned TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_meta (
    game_id      TEXT PRIMARY KEY,
    notes        TEXT,
    hidden       INTEGER NOT NULL DEFAULT 0,
    rating       INTEGER,
    custom_title TEXT
  );
`);

// ── source_games ────────────────────────────────────────────────────────────

export interface SourceGamesRow {
  source_id: string;
  games: string;       // JSON-encoded Game[]
  last_scanned: string;
}

export const stmtGetAllSourceGames = db.prepare<[], SourceGamesRow>(
  'SELECT * FROM source_games',
);

export const stmtGetSourceGames = db.prepare<[string], SourceGamesRow>(
  'SELECT * FROM source_games WHERE source_id = ?',
);

export const stmtUpsertSourceGames = db.prepare<
  [string, string, string],
  void
>(
  `INSERT INTO source_games (source_id, games, last_scanned)
   VALUES (?, ?, ?)
   ON CONFLICT(source_id) DO UPDATE SET
     games        = excluded.games,
     last_scanned = excluded.last_scanned`,
);

export const stmtDeleteSourceGames = db.prepare<[string], void>(
  'DELETE FROM source_games WHERE source_id = ?',
);

// ── user_meta ────────────────────────────────────────────────────────────────

export interface UserMetaRow {
  game_id: string;
  notes: string | null;
  hidden: number;
  rating: number | null;
  custom_title: string | null;
}

export const stmtGetAllUserMeta = db.prepare<[], UserMetaRow>(
  'SELECT * FROM user_meta',
);

export const stmtGetUserMeta = db.prepare<[string], UserMetaRow>(
  'SELECT * FROM user_meta WHERE game_id = ?',
);

export const stmtUpsertUserMeta = db.prepare<
  [string, string | null, number, number | null, string | null],
  void
>(
  `INSERT INTO user_meta (game_id, notes, hidden, rating, custom_title)
   VALUES (?, ?, ?, ?, ?)
   ON CONFLICT(game_id) DO UPDATE SET
     notes        = excluded.notes,
     hidden       = excluded.hidden,
     rating       = excluded.rating,
     custom_title = excluded.custom_title`,
);

export default db;

import { openDB, type IDBPDatabase } from 'idb';
import type { Game, UserGameMeta } from '../types';

const DB_NAME = 'game-lister-db';
const DB_VERSION = 1;

/** One row per source in the `sourceGames` store. */
export interface SourceGamesRow {
  sourceId: string;
  games: Game[];
  lastScanned: string; // ISO timestamp
}

export interface GameListerDB {
  sourceGames: {
    key: string; // sourceId
    value: SourceGamesRow;
  };
  userMeta: {
    key: string; // gameId
    value: { gameId: string } & UserGameMeta;
  };
}

let dbPromise: Promise<IDBPDatabase<GameListerDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<GameListerDB>> {
  if (!dbPromise) {
    dbPromise = openDB<GameListerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('sourceGames')) {
          db.createObjectStore('sourceGames', { keyPath: 'sourceId' });
        }
        if (!db.objectStoreNames.contains('userMeta')) {
          db.createObjectStore('userMeta', { keyPath: 'gameId' });
        }
      },
    });
  }
  return dbPromise;
}

// ── sourceGames helpers ────────────────────────────────────────────────────

export async function getAllSourceGames(): Promise<SourceGamesRow[]> {
  const db = await getDb();
  return db.getAll('sourceGames');
}

export async function putSourceGames(row: SourceGamesRow): Promise<void> {
  const db = await getDb();
  await db.put('sourceGames', row);
}

export async function deleteSourceGames(sourceId: string): Promise<void> {
  const db = await getDb();
  await db.delete('sourceGames', sourceId);
}

// ── userMeta helpers ───────────────────────────────────────────────────────

export async function getAllUserMeta(): Promise<
  ({ gameId: string } & UserGameMeta)[]
> {
  const db = await getDb();
  return db.getAll('userMeta');
}

export async function putUserMeta(
  gameId: string,
  meta: UserGameMeta,
): Promise<void> {
  const db = await getDb();
  await db.put('userMeta', { gameId, ...meta });
}

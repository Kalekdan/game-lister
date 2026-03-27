import { createContext } from 'react';
import type { Game, UserGameMeta, ScanState } from '../types';

export interface GameCacheContextValue {
  /** All cached games from all sources, flat. */
  games: Game[];
  /** Cached games grouped by sourceId for precise filtering. */
  gamesBySourceId: Record<string, Game[]>;
  /** User-defined metadata keyed by gameId – never overwritten by a rescan. */
  userMeta: Record<string, UserGameMeta>;
  /** Per-source scan runtime state (loading / error). */
  scanState: Record<string, ScanState>;
  /** ISO timestamp of the last successful scan per sourceId. */
  lastScanned: Record<string, string>;
  /** Trigger a fresh fetch for one source and update the storage. */
  rescanSource: (sourceId: string) => void;
  /** Update user-defined metadata for a game. */
  updateUserMeta: (gameId: string, meta: Partial<UserGameMeta>) => void;
}

export const GameCacheContext =
  createContext<GameCacheContextValue | null>(null);

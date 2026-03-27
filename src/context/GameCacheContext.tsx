import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type {
  Game,
  UserGameMeta,
  CachedSourceEntry,
  ScanState,
  SteamSource,
  RommSource,
} from '../types';
import { fetchSteamGames } from '../services/steamService';
import { fetchRommGames } from '../services/rommService';
import {
  getAllSourceGames,
  putSourceGames,
  deleteSourceGames,
  getAllUserMeta,
  putUserMeta,
} from '../services/db';
import { useSources } from './useSources';
import { GameCacheContext } from './gameCacheContextDef';

export function GameCacheProvider({ children }: { children: ReactNode }) {
  const { sources } = useSources();

  const [gameCache, setGameCache] = useState<
    Record<string, CachedSourceEntry>
  >({});

  const [userMeta, setUserMeta] = useState<Record<string, UserGameMeta>>({});

  const [scanState, setScanState] = useState<Record<string, ScanState>>({});

  // Load persisted data from IndexedDB on mount
  useEffect(() => {
    async function loadFromDb() {
      const [rows, metaRows] = await Promise.all([
        getAllSourceGames(),
        getAllUserMeta(),
      ]);

      const cache: Record<string, CachedSourceEntry> = {};
      for (const row of rows) {
        cache[row.sourceId] = {
          games: row.games,
          lastScanned: row.lastScanned,
        };
      }
      setGameCache(cache);

      const meta: Record<string, UserGameMeta> = {};
      for (const { gameId, ...rest } of metaRows) {
        meta[gameId] = rest;
      }
      setUserMeta(meta);
    }
    void loadFromDb();
  }, []);

  // Remove DB entries for sources that no longer exist
  useEffect(() => {
    const sourceIds = new Set(sources.map((s) => s.id));
    setGameCache((prev) => {
      const staleIds = Object.keys(prev).filter((id) => !sourceIds.has(id));
      if (staleIds.length === 0) return prev;
      for (const id of staleIds) {
        void deleteSourceGames(id);
      }
      const next = { ...prev };
      for (const id of staleIds) delete next[id];
      return next;
    });
  }, [sources]);

  const rescanSource = useCallback(
    (sourceId: string) => {
      const source = sources.find((s) => s.id === sourceId);
      if (!source) return;

      // Capture source so the async closure always refers to the same object
      const capturedSource = source;

      setScanState((prev) => ({ ...prev, [sourceId]: { loading: true } }));

      async function doScan() {
        try {
          let games: Game[];
          if (capturedSource.type === 'steam') {
            games = await fetchSteamGames(capturedSource as SteamSource);
          } else {
            games = await fetchRommGames(capturedSource as RommSource);
          }
          const lastScanned = new Date().toISOString();
          // Persist to IndexedDB
          await putSourceGames({ sourceId, games, lastScanned });
          // Update React state
          setGameCache((prev) => ({
            ...prev,
            [sourceId]: { games, lastScanned },
          }));
          setScanState((prev) => ({ ...prev, [sourceId]: { loading: false } }));
        } catch (err) {
          setScanState((prev) => ({
            ...prev,
            [sourceId]: { loading: false, error: (err as Error).message },
          }));
        }
      }

      void doScan();
    },
    [sources],
  );

  const updateUserMeta = useCallback(
    (gameId: string, meta: Partial<UserGameMeta>) => {
      setUserMeta((prev) => {
        const updated = { ...prev[gameId], ...meta };
        void putUserMeta(gameId, updated);
        return { ...prev, [gameId]: updated };
      });
    },
    [],
  );

  const gamesBySourceId = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(gameCache).map(([id, entry]) => [id, entry.games]),
      ),
    [gameCache],
  );

  const games = useMemo(
    () => Object.values(gameCache).flatMap((entry) => entry.games),
    [gameCache],
  );

  const lastScanned = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(gameCache).map(([id, entry]) => [id, entry.lastScanned]),
      ),
    [gameCache],
  );

  return (
    <GameCacheContext.Provider
      value={{
        games,
        gamesBySourceId,
        userMeta,
        scanState,
        lastScanned,
        rescanSource,
        updateUserMeta,
      }}
    >
      {children}
    </GameCacheContext.Provider>
  );
}

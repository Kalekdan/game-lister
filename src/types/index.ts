export interface Game {
  id: string;
  title: string;
  coverUrl?: string;
  platform?: string;
  playtimeMinutes?: number;
  lastPlayed?: string;
  source: SourceType;
  appId?: string | number;
  externalUrl?: string;
}

/** User-owned metadata stored separately and never overwritten by a rescan. */
export interface UserGameMeta {
  notes?: string;
  hidden?: boolean;
  rating?: number; // 1–5
  customTitle?: string;
}

export type SourceType = 'steam' | 'romm';

export interface SteamSource {
  id: string;
  type: 'steam';
  name: string;
  apiKey: string;
  steamId: string;
  enabled: boolean;
}

export interface RommSource {
  id: string;
  type: 'romm';
  name: string;
  serverUrl: string;
  username: string;
  password: string;
  enabled: boolean;
}

export type Source = SteamSource | RommSource;

export interface LoadingState {
  loading: boolean;
  error?: string;
}

/** Cached fetch result for a single source. */
export interface CachedSourceEntry {
  games: Game[];
  lastScanned: string; // ISO timestamp
}

/** Per-source scan runtime state (not persisted). */
export interface ScanState {
  loading: boolean;
  error?: string;
}

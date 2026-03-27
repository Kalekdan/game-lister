import type { Game, UserGameMeta } from '../types';

const BASE = '/api';

async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${path}: ${res.status} ${text}`);
  }
  return res.json() as Promise<T>;
}

// ── Source games ──────────────────────────────────────────────────────────────

export interface SourceGamesEntry {
  sourceId: string;
  games: Game[];
  lastScanned: string;
}

export function getAllSourceGames(): Promise<SourceGamesEntry[]> {
  return apiFetch<SourceGamesEntry[]>('/games');
}

export function putSourceGames(
  sourceId: string,
  games: Game[],
  lastScanned: string,
): Promise<void> {
  return apiFetch<void>(`/games/${encodeURIComponent(sourceId)}`, {
    method: 'PUT',
    body: JSON.stringify({ games, lastScanned }),
  });
}

export function deleteSourceGames(sourceId: string): Promise<void> {
  return apiFetch<void>(`/games/${encodeURIComponent(sourceId)}`, {
    method: 'DELETE',
  });
}

// ── User metadata ─────────────────────────────────────────────────────────────

export interface UserMetaEntry {
  gameId: string;
  notes?: string;
  hidden?: boolean;
  rating?: number;
  customTitle?: string;
}

export function getAllUserMeta(): Promise<UserMetaEntry[]> {
  return apiFetch<UserMetaEntry[]>('/meta');
}

export function putUserMeta(
  gameId: string,
  meta: UserGameMeta,
): Promise<void> {
  return apiFetch<void>(`/meta/${encodeURIComponent(gameId)}`, {
    method: 'PUT',
    body: JSON.stringify(meta),
  });
}

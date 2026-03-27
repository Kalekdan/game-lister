import { useContext } from 'react';
import { GameCacheContext, type GameCacheContextValue } from './gameCacheContextDef';

export function useGameCache(): GameCacheContextValue {
  const ctx = useContext(GameCacheContext);
  if (!ctx)
    throw new Error('useGameCache must be used within GameCacheProvider');
  return ctx;
}

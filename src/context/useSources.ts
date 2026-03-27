import { useContext } from 'react';
import { SourceContext, type SourceContextValue } from './sourceContextDef';

export function useSources(): SourceContextValue {
  const ctx = useContext(SourceContext);
  if (!ctx) throw new Error('useSources must be used within SourceProvider');
  return ctx;
}

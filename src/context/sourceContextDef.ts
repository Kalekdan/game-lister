import { createContext } from 'react';
import type { Source } from '../types';

export interface SourceContextValue {
  sources: Source[];
  addSource: (source: Omit<Source, 'id'>) => void;
  updateSource: (id: string, updates: Partial<Source>) => void;
  removeSource: (id: string) => void;
  toggleSource: (id: string) => void;
}

export const SourceContext = createContext<SourceContextValue | null>(null);

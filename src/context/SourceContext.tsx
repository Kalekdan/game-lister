import {
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type { Source } from '../types';
import { SourceContext } from './sourceContextDef';

const STORAGE_KEY = 'game-lister-sources';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function SourceProvider({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<Source[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as Source[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sources));
  }, [sources]);

  const addSource = useCallback((source: Omit<Source, 'id'>) => {
    const newSource = { ...source, id: generateId() } as Source;
    setSources((prev) => [...prev, newSource]);
  }, []);

  const updateSource = useCallback(
    (id: string, updates: Partial<Source>) => {
      setSources((prev) =>
        prev.map((s) => (s.id === id ? ({ ...s, ...updates } as Source) : s)),
      );
    },
    [],
  );

  const removeSource = useCallback((id: string) => {
    setSources((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const toggleSource = useCallback((id: string) => {
    setSources((prev) =>
      prev.map((s) =>
        s.id === id ? ({ ...s, enabled: !s.enabled } as Source) : s,
      ),
    );
  }, []);

  return (
    <SourceContext.Provider
      value={{ sources, addSource, updateSource, removeSource, toggleSource }}
    >
      {children}
    </SourceContext.Provider>
  );
}

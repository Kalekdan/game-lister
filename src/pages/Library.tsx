import { useMemo, useState } from 'react';
import { useSources } from '../context/useSources';
import { useGameCache } from '../context/useGameCache';
import GameCard from '../components/GameCard';
import { Link } from 'react-router-dom';
import './Library.css';

type SortKey = 'title' | 'playtime' | 'source';

export default function Library() {
  const { sources } = useSources();
  const { gamesBySourceId, scanState } = useGameCache();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('title');
  const [filterSource, setFilterSource] = useState<string>('all');

  const enabledSources = useMemo(
    () => sources.filter((s) => s.enabled),
    [sources],
  );

  const loading = Object.values(scanState).some((s) => s.loading);
  const errors = Object.values(scanState)
    .filter((s) => s.error)
    .map((s) => s.error!);

  // All games from enabled sources, keyed by sourceId for reliable filtering
  const allGames = useMemo(
    () => enabledSources.flatMap((s) => gamesBySourceId[s.id] ?? []),
    [enabledSources, gamesBySourceId],
  );

  const filtered = useMemo(() => {
    let list = [...allGames];

    if (filterSource !== 'all') {
      list = list.filter((g) => g.source === filterSource);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((g) => g.title.toLowerCase().includes(q));
    }

    list.sort((a, b) => {
      if (sortKey === 'title') return a.title.localeCompare(b.title);
      if (sortKey === 'playtime')
        return (b.playtimeMinutes ?? 0) - (a.playtimeMinutes ?? 0);
      if (sortKey === 'source') return a.source.localeCompare(b.source);
      return 0;
    });

    return list;
  }, [allGames, search, sortKey, filterSource]);

  const sourceTypes = useMemo(
    () => [...new Set(allGames.map((g) => g.source))],
    [allGames],
  );

  if (sources.length === 0) {
    return (
      <div className="library-empty">
        <span className="library-empty-icon">🎮</span>
        <h2>No sources configured</h2>
        <p>
          Add a game source in{' '}
          <Link to="/settings" className="library-settings-link">
            Settings
          </Link>{' '}
          to start building your library.
        </p>
      </div>
    );
  }

  if (enabledSources.length === 0) {
    return (
      <div className="library-empty">
        <span className="library-empty-icon">⚠️</span>
        <h2>All sources are disabled</h2>
        <p>
          Enable at least one source in{' '}
          <Link to="/settings" className="library-settings-link">
            Settings
          </Link>
          .
        </p>
      </div>
    );
  }

  if (allGames.length === 0 && !loading) {
    return (
      <div className="library-empty">
        <span className="library-empty-icon">📂</span>
        <h2>Library is empty</h2>
        <p>
          Use the{' '}
          <Link to="/settings" className="library-settings-link">
            Rescan
          </Link>{' '}
          button in Settings to fetch your games.
        </p>
      </div>
    );
  }

  return (
    <div className="library">
      <div className="library-toolbar">
        <input
          className="library-search"
          type="search"
          placeholder="Search games…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="library-controls">
          {sourceTypes.length > 1 && (
            <select
              className="library-select"
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
            >
              <option value="all">All sources</option>
              {sourceTypes.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          )}
          <select
            className="library-select"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
          >
            <option value="title">Sort: A–Z</option>
            <option value="playtime">Sort: Playtime</option>
            <option value="source">Sort: Source</option>
          </select>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="library-errors">
          {errors.map((e, i) => (
            <div key={i} className="library-error">
              ⚠️ {e}
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className="library-scanning-bar">
          <div className="spinner spinner--sm" />
          <span>Scanning sources…</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="library-empty">
          <span className="library-empty-icon">🔍</span>
          <h2>No games found</h2>
          <p>Try adjusting your search or filters.</p>
        </div>
      ) : (
        <>
          <p className="library-count">
            {filtered.length} game{filtered.length !== 1 ? 's' : ''}
          </p>
          <div className="library-grid">
            {filtered.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

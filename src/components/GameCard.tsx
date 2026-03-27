import { useState } from 'react';
import type { Game } from '../types';
import './GameCard.css';

interface Props {
  game: Game;
}

const SOURCE_BADGE: Record<string, string> = {
  steam: 'Steam',
  romm: 'RomM',
};

const SOURCE_COLOR: Record<string, string> = {
  steam: '#1b2838',
  romm: '#2d3748',
};

function formatPlaytime(minutes?: number): string {
  if (!minutes) return 'Never played';
  if (minutes < 60) return `${minutes}m played`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m played` : `${h}h played`;
}

export default function GameCard({ game }: Props) {
  const [imgError, setImgError] = useState(false);

  const badge = SOURCE_BADGE[game.source] ?? game.source;
  const badgeBg = SOURCE_COLOR[game.source] ?? '#2d3748';

  return (
    <div className="game-card">
      <div className="game-card-cover">
        {game.coverUrl && !imgError ? (
          <img
            src={game.coverUrl}
            alt={game.title}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="game-card-cover-placeholder">
            <span>🎮</span>
          </div>
        )}
        <span
          className="game-card-source-badge"
          style={{ background: badgeBg }}
        >
          {badge}
        </span>
      </div>
      <div className="game-card-info">
        <h3 className="game-card-title" title={game.title}>
          {game.title}
        </h3>
        {game.platform && (
          <p className="game-card-platform">{game.platform}</p>
        )}
        {game.source === 'steam' && (
          <p className="game-card-playtime">
            {formatPlaytime(game.playtimeMinutes)}
          </p>
        )}
      </div>
    </div>
  );
}

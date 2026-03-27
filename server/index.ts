import express from 'express';
import cors from 'cors';
import {
  stmtGetAllSourceGames,
  stmtGetSourceGames,
  stmtUpsertSourceGames,
  stmtDeleteSourceGames,
  stmtGetAllUserMeta,
  stmtGetUserMeta,
  stmtUpsertUserMeta,
} from './db.js';

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ── /api/games ───────────────────────────────────────────────────────────────

/** GET /api/games – all source entries */
app.get('/api/games', (_req, res) => {
  const rows = stmtGetAllSourceGames.all();
  const result = rows.map((r) => ({
    sourceId: r.source_id,
    games: JSON.parse(r.games) as unknown[],
    lastScanned: r.last_scanned,
  }));
  res.json(result);
});

/** GET /api/games/:sourceId – games for one source */
app.get('/api/games/:sourceId', (req, res) => {
  const row = stmtGetSourceGames.get(req.params.sourceId);
  if (!row) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json({
    sourceId: row.source_id,
    games: JSON.parse(row.games) as unknown[],
    lastScanned: row.last_scanned,
  });
});

/** PUT /api/games/:sourceId – upsert games for one source */
app.put('/api/games/:sourceId', (req, res) => {
  const { games, lastScanned } = req.body as {
    games: unknown[];
    lastScanned: string;
  };
  if (!Array.isArray(games) || typeof lastScanned !== 'string') {
    res.status(400).json({ error: "'games' must be an array and 'lastScanned' must be a string" });
    return;
  }
  stmtUpsertSourceGames.run(
    req.params.sourceId,
    JSON.stringify(games),
    lastScanned,
  );
  res.json({ ok: true });
});

/** DELETE /api/games/:sourceId – remove a source's games */
app.delete('/api/games/:sourceId', (req, res) => {
  stmtDeleteSourceGames.run(req.params.sourceId);
  res.json({ ok: true });
});

// ── /api/meta ────────────────────────────────────────────────────────────────

/** GET /api/meta – all user metadata entries */
app.get('/api/meta', (_req, res) => {
  const rows = stmtGetAllUserMeta.all();
  const result = rows.map((r) => ({
    gameId: r.game_id,
    notes: r.notes ?? undefined,
    hidden: Boolean(r.hidden),
    rating: r.rating ?? undefined,
    customTitle: r.custom_title ?? undefined,
  }));
  res.json(result);
});

/** GET /api/meta/:gameId – metadata for one game */
app.get('/api/meta/:gameId', (req, res) => {
  const row = stmtGetUserMeta.get(req.params.gameId);
  if (!row) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json({
    gameId: row.game_id,
    notes: row.notes ?? undefined,
    hidden: Boolean(row.hidden),
    rating: row.rating ?? undefined,
    customTitle: row.custom_title ?? undefined,
  });
});

/** PUT /api/meta/:gameId – upsert user metadata for one game */
app.put('/api/meta/:gameId', (req, res) => {
  const { notes, hidden, rating, customTitle } = req.body as {
    notes?: string;
    hidden?: boolean;
    rating?: number;
    customTitle?: string;
  };
  stmtUpsertUserMeta.run(
    req.params.gameId,
    notes ?? null,
    hidden ? 1 : 0,
    rating ?? null,
    customTitle ?? null,
  );
  res.json({ ok: true });
});

// ── start ─────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`[game-lister] API server listening on http://localhost:${PORT}`);
});

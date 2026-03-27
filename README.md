# game-lister

A React web app that compiles all your different game libraries into one place.

## Features

- 📚 **Game Library** – Browse all your games in a searchable, filterable grid with cover art
- 🎮 **Steam integration** – Connect your Steam account to import your full game library with playtime stats
- 🕹️ **RomM integration** – Connect your self-hosted [RomM](https://romm.app) instance to import your ROM collection
- 🔍 **Search & filter** – Search by title, filter by source, and sort by name or playtime
- 💾 **Persistent storage** – Game library is stored in a SQLite database (`game-lister.db`) on the backend
- 🔄 **Per-source rescan** – Refresh one source at a time without disrupting the rest of your library

## Getting Started

```bash
npm install
npm run dev
```

This starts both the backend API server (port **3001**) and the Vite dev server (port **5173**) concurrently. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Architecture

```
┌─────────────────────────────────┐
│  React frontend (Vite, :5173)   │
│  - Library page (game grid)     │
│  - Settings page (add sources)  │
└────────────┬────────────────────┘
             │ /api/* (proxied in dev)
┌────────────▼────────────────────┐
│  Express backend (:3001)        │
│  - GET/PUT/DELETE /api/games    │
│  - GET/PUT        /api/meta     │
└────────────┬────────────────────┘
             │
┌────────────▼────────────────────┐
│  SQLite (game-lister.db)        │
│  - source_games table           │
│  - user_meta table              │
└─────────────────────────────────┘
```

## Adding Sources

Navigate to **Settings** to add your game sources:

### Steam
1. Get a [Steam Web API key](https://steamcommunity.com/dev/apikey)
2. Find your 64-bit Steam ID (e.g. via [steamid.io](https://steamid.io))
3. Enter both in the Steam source form
4. Click **↺ Rescan** to fetch your library

### RomM
1. Enter your RomM server URL (e.g. `https://romm.example.com`)
2. Enter your username and password
3. Click **↺ Rescan** to fetch your ROM library

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Routing | React Router v7 |
| Backend | Node.js + Express 5 |
| Database | SQLite via `better-sqlite3` |
| Dev runner | `concurrently` + `tsx` |

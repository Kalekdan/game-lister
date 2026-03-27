# game-lister

A React web app that compiles all your different game libraries into one place.

## Features

- 📚 **Game Library** – Browse all your games in a searchable, filterable grid with cover art
- 🎮 **Steam integration** – Connect your Steam account to import your full game library with playtime stats
- 🕹️ **RomM integration** – Connect your self-hosted [RomM](https://romm.app) instance to import your ROM collection
- 🔍 **Search & filter** – Search by title, filter by source, and sort by name or playtime
- 💾 **Persistent settings** – Source configurations are saved to localStorage

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Adding Sources

Navigate to **Settings** to add your game sources:

### Steam
1. Get a [Steam Web API key](https://steamcommunity.com/dev/apikey)
2. Find your 64-bit Steam ID (e.g. via [steamid.io](https://steamid.io))
3. Enter both in the Steam source form

### RomM
1. Enter your RomM server URL (e.g. `https://romm.example.com`)
2. Enter your username and password

## Tech Stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev) for bundling
- [React Router](https://reactrouter.com) for navigation

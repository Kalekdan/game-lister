import type { Game, SteamSource } from '../types';

interface SteamGameResponse {
  appid: number;
  name: string;
  playtime_forever: number;
  rtime_last_played: number;
  img_icon_url: string;
}

interface SteamApiResponse {
  response: {
    games?: SteamGameResponse[];
    game_count?: number;
  };
}

export async function fetchSteamGames(source: SteamSource): Promise<Game[]> {
  const proxyBase = 'https://api.allorigins.win/get?url=';
  const steamUrl = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${source.apiKey}&steamid=${source.steamId}&include_appinfo=1&include_played_free_games=1&format=json`;
  const url = `${proxyBase}${encodeURIComponent(steamUrl)}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Steam API request failed: ${response.statusText}`);
  }

  const outer = await response.json();
  const data: SteamApiResponse = JSON.parse(outer.contents);

  const games = data.response?.games ?? [];

  return games.map((g) => ({
    id: `steam-${g.appid}`,
    title: g.name,
    coverUrl: `https://cdn.akamai.steamstatic.com/steam/apps/${g.appid}/header.jpg`,
    platform: 'PC (Steam)',
    playtimeMinutes: g.playtime_forever,
    lastPlayed: g.rtime_last_played
      ? new Date(g.rtime_last_played * 1000).toLocaleDateString()
      : undefined,
    source: 'steam' as const,
    appId: g.appid,
    externalUrl: `https://store.steampowered.com/app/${g.appid}`,
  }));
}

import type { Game, RommSource } from '../types';

interface RommRom {
  id: number;
  name: string;
  slug: string;
  platform_slug: string;
  platform_name: string;
  cover_url?: string;
  url_cover?: string;
}

export async function fetchRommGames(source: RommSource): Promise<Game[]> {
  const baseUrl = source.serverUrl.replace(/\/$/, '');
  const credentials = btoa(`${source.username}:${source.password}`);

  const response = await fetch(`${baseUrl}/api/roms?limit=500`, {
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`RomM API request failed: ${response.statusText}`);
  }

  const data = await response.json();
  const roms: RommRom[] = Array.isArray(data) ? data : (data.items ?? []);

  return roms.map((rom) => ({
    id: `romm-${rom.id}`,
    title: rom.name,
    coverUrl: rom.url_cover || rom.cover_url || undefined,
    platform: rom.platform_name || rom.platform_slug,
    source: 'romm' as const,
    appId: rom.id,
    externalUrl: `${baseUrl}/rom/${rom.id}`,
  }));
}

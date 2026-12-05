import { Playlist } from '../../core/models/playlist.model';

/**
 * Ordena por data da missa, da mais distante para a mais antiga.
 * Playlists sem data vão para o fim, por criação desc.
 */
export function sortPlaylists(list: Playlist[]): Playlist[] {
  return [...list].sort((a, b) => {
    if (a.massDate && b.massDate) return b.massDate.localeCompare(a.massDate);
    if (a.massDate) return -1;
    if (b.massDate) return 1;
    return b.createdAt - a.createdAt;
  });
}

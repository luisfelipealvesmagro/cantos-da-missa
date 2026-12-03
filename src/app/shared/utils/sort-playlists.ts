import { Playlist } from '../../core/models/playlist.model';

/** Data local de hoje no formato 'YYYY-MM-DD'. */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * Ordena por data da missa: próximas (hoje incluso) em ordem crescente,
 * depois passadas da mais recente para a mais antiga, e por fim as sem data por criação desc.
 */
export function sortPlaylists(list: Playlist[], today = todayIso()): Playlist[] {
  const rank = (p: Playlist) => (!p.massDate ? 2 : p.massDate >= today ? 0 : 1);
  return [...list].sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 0) return a.massDate!.localeCompare(b.massDate!);
    if (ra === 1) return b.massDate!.localeCompare(a.massDate!);
    return b.createdAt - a.createdAt;
  });
}

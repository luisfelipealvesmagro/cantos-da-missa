import { Playlist } from '../../core/models/playlist.model';
import { sortPlaylists, todayIso } from './sort-playlists';

const pl = (name: string, massDate?: string, createdAt = 0): Playlist =>
  ({ name, massDate, songIds: [], createdAt, updatedAt: 0 });

describe('sortPlaylists', () => {
  const today = '2026-12-02';

  it('próximas crescente, passadas decrescente, sem data por criação desc', () => {
    const list = [
      pl('semData1', undefined, 1),
      pl('passada-antiga', '2026-11-01'),
      pl('fim-do-mes', '2026-12-28'),
      pl('semData2', '', 2),
      pl('hoje', '2026-12-02'),
      pl('passada-recente', '2026-11-30'),
      pl('fim-de-semana', '2026-12-06'),
    ];
    expect(sortPlaylists(list, today).map((p) => p.name)).toEqual([
      'hoje', 'fim-de-semana', 'fim-do-mes',
      'passada-recente', 'passada-antiga',
      'semData2', 'semData1',
    ]);
  });

  it('não altera a lista original', () => {
    const list = [pl('b', '2026-12-10'), pl('a', '2026-12-05')];
    sortPlaylists(list, today);
    expect(list.map((p) => p.name)).toEqual(['b', 'a']);
  });
});

describe('todayIso', () => {
  it('usa data local com zero à esquerda', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

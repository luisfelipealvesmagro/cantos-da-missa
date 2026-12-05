import { Playlist } from '../../core/models/playlist.model';
import { sortPlaylists } from './sort-playlists';

const pl = (name: string, massDate?: string, createdAt = 0): Playlist =>
  ({ name, massDate, songIds: [], createdAt, updatedAt: 0 });

describe('sortPlaylists', () => {
  it('data da missa decrescente, sem data no fim por criação desc', () => {
    const list = [
      pl('semData1', undefined, 1),
      pl('02/11', '2026-11-02'),
      pl('20/12', '2026-12-20'),
      pl('semData2', '', 2),
      pl('13/12', '2026-12-13'),
      pl('22/11', '2026-11-22'),
    ];
    expect(sortPlaylists(list).map((p) => p.name)).toEqual([
      '20/12', '13/12', '22/11', '02/11', 'semData2', 'semData1',
    ]);
  });

  it('não altera a lista original', () => {
    const list = [pl('a', '2026-12-05'), pl('b', '2026-12-10')];
    sortPlaylists(list);
    expect(list.map((p) => p.name)).toEqual(['a', 'b']);
  });
});

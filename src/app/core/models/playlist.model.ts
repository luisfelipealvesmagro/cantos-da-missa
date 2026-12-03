export interface Playlist {
  id?: string;
  name: string;
  description?: string;
  /** Data da missa, 'YYYY-MM-DD'. Usada para ordenar a lista. */
  massDate?: string;
  songIds: string[];
  createdAt: number;
  updatedAt: number;
}

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CdkDragDrop, CdkDropList, CdkDrag, CdkDragHandle, moveItemInArray } from '@angular/cdk/drag-drop';
import { PlaylistService } from '../../core/services/playlist.service';
import { SongService } from '../../core/services/song.service';
import { CategoryService } from '../../core/services/category.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { Song } from '../../core/models/song.model';
import { normalize } from '../../shared/utils/normalize';

@Component({
  selector: 'app-playlist-edit',
  standalone: true,
  imports: [IconComponent, CdkDropList, CdkDrag, CdkDragHandle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './playlist-edit.component.html',
  styleUrl: './playlist-edit.component.scss',
})
export class PlaylistEditComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private playlistService = inject(PlaylistService);
  private songService = inject(SongService);
  private categoryService = inject(CategoryService);

  private allSongs = toSignal(this.songService.all$(), { initialValue: [] as Song[] });

  categoryName = computed(() => {
    const map = new Map(this.categoryService.categories().map((c) => [c.id, c.name]));
    return (categoryId: string) => map.get(categoryId) ?? '';
  });

  editingId = signal<string | null>(null);
  name = signal('');
  description = signal('');
  massDate = signal('');
  songIds = signal<string[]>([]);
  query = signal('');

  isNew = computed(() => this.editingId() === null);

  selectedSongs = computed(() =>
    this.songIds()
      .map((id) => this.allSongs().find((s) => s.id === id))
      .filter((s): s is Song => !!s),
  );

  availableSongs = computed(() => {
    const ids = new Set(this.songIds());
    const q = normalize(this.query().trim());
    return this.allSongs()
      .filter((s) => !ids.has(s.id!))
      .filter((s) => !q || normalize(s.title).includes(q) || normalize(s.author ?? '').includes(q));
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.playlistService.get(id).then((pl) => {
        if (!pl) return;
        this.editingId.set(pl.id!);
        this.name.set(pl.name);
        this.description.set(pl.description ?? '');
        this.massDate.set(pl.massDate ?? '');
        this.songIds.set([...pl.songIds]);
      });
    }
  }

  addSong(song: Song) {
    this.songIds.update((ids) => [...ids, song.id!]);
  }

  removeSong(index: number) {
    this.songIds.update((ids) => ids.filter((_, i) => i !== index));
  }

  drop(event: CdkDragDrop<string[]>) {
    this.songIds.update((ids) => {
      const arr = [...ids];
      moveItemInArray(arr, event.previousIndex, event.currentIndex);
      return arr;
    });
  }

  async save() {
    const name = this.name().trim();
    if (!name) return;
    const description = this.description().trim();
    const massDate = this.massDate();
    if (this.isNew()) {
      const id = await this.playlistService.add(name, description, massDate);
      await this.playlistService.update(id, { songIds: this.songIds() });
      this.router.navigate(['/playlists']);
    } else {
      await this.playlistService.update(this.editingId()!, { name, description, massDate, songIds: this.songIds() });
      this.router.navigate(['/playlists']);
    }
  }

  cancel() { this.router.navigate(['/playlists']); }
}

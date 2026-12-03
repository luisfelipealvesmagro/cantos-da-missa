import { Injectable, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import {
  CollectionReference,
  addDoc,
  collection,
  collectionData,
  deleteDoc,
  doc,
  getDoc,
  orderBy,
  query,
  updateDoc,
} from '@angular/fire/firestore';
import { Observable, map, of, shareReplay, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { DbService } from './db.service';
import { Playlist } from '../models/playlist.model';
import { countSongUsage } from '../../shared/utils/song-usage';

@Injectable({ providedIn: 'root' })
export class PlaylistService {
  private db = inject(DbService);
  private auth = inject(AuthService);

  all$(): Observable<Playlist[]> {
    return toObservable(this.db.effectiveUid).pipe(
      switchMap((uid) => {
        if (!uid) return of([] as Playlist[]);
        return collectionData<Playlist>(
          query(
            collection(this.db.firestoreInstance, `users/${uid}/playlists`) as CollectionReference<Playlist>,
            orderBy('createdAt', 'desc'),
          ),
          { idField: 'id' },
        );
      }),
    );
  }

  /** Quantidade de playlists (missas) em que cada música aparece, por songId. */
  readonly usage$: Observable<Map<string, number>> = this.all$().pipe(
    map(countSongUsage),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  async get(id: string): Promise<Playlist | undefined> {
    const uid = this.db.uid;
    if (!uid) return undefined;
    const snap = await getDoc(doc(this.db.firestoreInstance, `users/${uid}/playlists/${id}`));
    return snap.exists() ? { id: snap.id, ...(snap.data() as Omit<Playlist, 'id'>) } : undefined;
  }

  async add(name: string, description = '', massDate = ''): Promise<string> {
    const uid = this.auth.uid();
    if (!uid) throw new Error('Não autenticado');
    const now = Date.now();
    const ref = await addDoc(
      collection(this.db.firestoreInstance, `users/${uid}/playlists`) as CollectionReference<Omit<Playlist, 'id'>>,
      { name: name.trim(), description: description.trim(), massDate, songIds: [], createdAt: now, updatedAt: now },
    );
    return ref.id;
  }

  async duplicate(id: string, newName: string): Promise<string> {
    const uid = this.auth.uid();
    if (!uid) throw new Error('Não autenticado');
    const source = await this.get(id);
    if (!source) throw new Error('Playlist não encontrada');
    const now = Date.now();
    const ref = await addDoc(
      collection(this.db.firestoreInstance, `users/${uid}/playlists`) as CollectionReference<Omit<Playlist, 'id'>>,
      { name: newName.trim(), description: source.description ?? '', songIds: [...source.songIds], createdAt: now, updatedAt: now },
    );
    return ref.id;
  }

  update(id: string, changes: Partial<Omit<Playlist, 'id'>>) {
    const uid = this.auth.uid();
    if (!uid) throw new Error('Não autenticado');
    return updateDoc(doc(this.db.firestoreInstance, `users/${uid}/playlists/${id}`), {
      ...changes,
      updatedAt: Date.now(),
    });
  }

  remove(id: string) {
    const uid = this.auth.uid();
    if (!uid) throw new Error('Não autenticado');
    return deleteDoc(doc(this.db.firestoreInstance, `users/${uid}/playlists/${id}`));
  }
}

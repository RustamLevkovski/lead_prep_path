import { Injectable, inject, signal } from '@angular/core';
import {
  FirebaseStorage,
  getDownloadURL,
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
} from 'firebase/storage';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { PodcastEpisode, PodcastProgress } from './models';

const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;
const LOCAL_PROGRESS_KEY = 'leadscape_podcast_progress_v1';

@Injectable({ providedIn: 'root' })
export class PodcastPlayerService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly storage: FirebaseStorage = getStorage(this.auth.app);
  private readonly audio = typeof Audio !== 'undefined' ? new Audio() : null;
  private readonly urlCache = new Map<string, string>();
  private lastSavedAt = 0;

  readonly currentEpisode = signal<PodcastEpisode | null>(null);
  readonly isPlaying = signal<boolean>(false);
  readonly isLoading = signal<boolean>(false);
  readonly currentTime = signal<number>(0);
  readonly duration = signal<number>(0);
  readonly playbackRate = signal<number>(1);
  readonly error = signal<string | null>(null);
  readonly liveProgressMap = signal<Record<string, PodcastProgress>>(this.loadLocalProgress());

  constructor() {
    if (!this.audio) return;
    this.audio.preload = 'metadata';

    this.audio.addEventListener('loadstart', () => this.isLoading.set(true));
    this.audio.addEventListener('canplay', () => this.isLoading.set(false));
    this.audio.addEventListener('play', () => {
      this.isPlaying.set(true);
      this.error.set(null);
    });
    this.audio.addEventListener('pause', () => {
      this.isPlaying.set(false);
      this.persistProgress(true);
    });
    this.audio.addEventListener('seeked', () => {
      this.persistProgress(true);
    });
    this.audio.addEventListener('loadedmetadata', () => {
      if (this.audio && Number.isFinite(this.audio.duration)) {
        this.duration.set(this.audio.duration);
      }
    });
    this.audio.addEventListener('timeupdate', () => {
      if (!this.audio) return;
      this.currentTime.set(this.audio.currentTime);
      if (Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
        this.duration.set(this.audio.duration);
      }
      const now = Date.now();
      if (now - this.lastSavedAt > 5_000) {
        this.persistProgress(false);
      }
    });
    this.audio.addEventListener('ended', () => {
      this.isPlaying.set(false);
      this.persistProgress(true, true);
    });
    this.audio.addEventListener('error', () => {
      this.isLoading.set(false);
      this.isPlaying.set(false);
      this.error.set(
        'Audio file not found in Firebase Storage yet. Use the Admin Upload MP3 button below (or upload to gs://lead-path.firebasestorage.app/podcasts/).',
      );
    });

    // Save pause position immediately when user locks iPhone or switches apps/tabs
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && this.currentEpisode()) {
          this.persistProgress(true);
        }
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => {
        if (this.currentEpisode()) {
          this.persistProgress(true);
        }
      });
    }
  }

  getEffectiveProgress(episode: PodcastEpisode): PodcastProgress {
    const local = this.liveProgressMap()[episode.id];
    const remote = episode.progress;
    if (!local) return remote;
    if (!remote?.updatedAt) return local;
    if (!local.updatedAt) return remote;
    return Date.parse(local.updatedAt) >= Date.parse(remote.updatedAt) ? local : remote;
  }

  async playEpisode(episode: PodcastEpisode): Promise<void> {
    if (!this.audio) return;

    if (this.currentEpisode()?.id === episode.id) {
      this.togglePlay();
      return;
    }

    // Save progress of previous episode before switching
    if (this.currentEpisode()) {
      this.persistProgress(true);
    }

    this.error.set(null);
    this.currentEpisode.set(episode);
    this.isLoading.set(true);

    let streamUrl = episode.audioUrl;
    if (episode.sourceMode === 'firebase-storage' && episode.storagePath) {
      try {
        const cached = this.urlCache.get(episode.storagePath);
        if (cached) {
          streamUrl = cached;
        } else {
          streamUrl = await getDownloadURL(storageRef(this.storage, episode.storagePath));
          this.urlCache.set(episode.storagePath, streamUrl);
        }
      } catch {
        this.isLoading.set(false);
        this.isPlaying.set(false);
        this.error.set(
          `Audio file "${episode.storagePath}" is not uploaded to Firebase Storage yet. Click "Upload MP3" to publish it directly to Firebase Storage.`,
        );
        return;
      }
    }

    const eff = this.getEffectiveProgress(episode);
    const resumeAt = eff.positionSeconds > 3 && !eff.completed ? eff.positionSeconds : 0;

    this.audio.src = streamUrl;
    this.audio.playbackRate = this.playbackRate();
    this.currentTime.set(resumeAt);
    this.duration.set(eff.durationSeconds || episode.estimatedMinutes * 60);

    const onLoaded = () => {
      if (this.audio && resumeAt > 0 && resumeAt < this.audio.duration - 3) {
        this.audio.currentTime = resumeAt;
      }
      this.audio?.removeEventListener('loadedmetadata', onLoaded);
    };
    this.audio.addEventListener('loadedmetadata', onLoaded);

    this.updateMediaSession(episode);
    try {
      await this.audio.play();
    } catch {
      this.isPlaying.set(false);
      this.isLoading.set(false);
    }
  }

  togglePlay(): void {
    if (!this.audio || !this.currentEpisode()) return;
    if (this.audio.paused) {
      void this.audio.play().catch(() => {});
    } else {
      this.audio.pause();
    }
  }

  seekTo(seconds: number): void {
    if (!this.audio) return;
    const max = this.duration() || this.audio.duration || 0;
    const clamped = Math.max(0, Math.min(seconds, max || seconds));
    this.audio.currentTime = clamped;
    this.currentTime.set(clamped);
  }

  skipBy(deltaSeconds: number): void {
    this.seekTo(this.currentTime() + deltaSeconds);
  }

  cycleSpeed(): void {
    const idx = SPEEDS.indexOf(this.playbackRate() as (typeof SPEEDS)[number]);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    this.playbackRate.set(next);
    if (this.audio) {
      this.audio.playbackRate = next;
    }
  }

  closePlayer(): void {
    if (this.currentEpisode()) {
      this.persistProgress(true);
    }
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
    }
    this.isPlaying.set(false);
    this.currentEpisode.set(null);
    this.error.set(null);
  }

  uploadEpisodeAudio(
    episode: PodcastEpisode,
    file: File,
    onProgress: (percent: number) => void,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const targetRef = storageRef(this.storage, episode.storagePath);
      const task = uploadBytesResumable(targetRef, file, {
        contentType: file.type || 'audio/mpeg',
      });

      task.on(
        'state_changed',
        (snap) => {
          const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
          onProgress(pct);
        },
        (err) => reject(err),
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            this.urlCache.set(episode.storagePath, url);
            this.error.set(null);
            resolve(url);
          } catch (err) {
            reject(err);
          }
        },
      );
    });
  }

  formatTime(sec: number): string {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }

  private loadLocalProgress(): Record<string, PodcastProgress> {
    try {
      const raw = localStorage.getItem(LOCAL_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, PodcastProgress>) : {};
    } catch {
      return {};
    }
  }

  private saveLocalProgress(record: PodcastProgress): void {
    this.liveProgressMap.update((prev) => {
      const next = { ...prev, [record.episodeId]: record };
      try {
        localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }

  private persistProgress(force: boolean, completed?: boolean): void {
    const ep = this.currentEpisode();
    if (!ep) return;
    const pos = Math.floor(this.currentTime());
    const dur = Math.floor(this.duration());
    if (!force && pos < 2) return;
    this.lastSavedAt = Date.now();

    const isDone = completed !== undefined ? completed : dur > 0 && pos >= dur * 0.94;
    const record: PodcastProgress = {
      episodeId: ep.id,
      positionSeconds: pos,
      durationSeconds: dur,
      completed: isDone,
      updatedAt: new Date().toISOString(),
    };

    this.saveLocalProgress(record);

    this.api
      .savePodcastProgress(ep.id, {
        positionSeconds: pos,
        durationSeconds: dur,
        completed: isDone,
      })
      .subscribe({ error: () => {} });
  }

  private updateMediaSession(ep: PodcastEpisode): void {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: ep.title,
        artist: 'LeadScape — EPAM Lead (L4)',
        album: ep.seasonTitle,
      });
      navigator.mediaSession.setActionHandler('play', () => this.togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => this.togglePlay());
      navigator.mediaSession.setActionHandler('seekbackward', () => this.skipBy(-15));
      navigator.mediaSession.setActionHandler('seekforward', () => this.skipBy(30));
    } catch {
      // Ignore MediaSession errors on unsupported browsers
    }
  }
}

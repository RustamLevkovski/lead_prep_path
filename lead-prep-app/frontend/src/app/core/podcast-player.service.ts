import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { PodcastEpisode } from './models';

const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

@Injectable({ providedIn: 'root' })
export class PodcastPlayerService {
  private readonly api = inject(ApiService);
  private readonly audio = typeof Audio !== 'undefined' ? new Audio() : null;
  private lastSavedAt = 0;

  readonly currentEpisode = signal<PodcastEpisode | null>(null);
  readonly isPlaying = signal<boolean>(false);
  readonly isLoading = signal<boolean>(false);
  readonly currentTime = signal<number>(0);
  readonly duration = signal<number>(0);
  readonly playbackRate = signal<number>(1);
  readonly error = signal<string | null>(null);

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
      if (now - this.lastSavedAt > 10_000) {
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
        'Audio stream unavailable yet. Run upload-podcasts-release.ps1 to publish the MP3 files to GitHub Release v1.0-podcasts.',
      );
    });
  }

  playEpisode(episode: PodcastEpisode): void {
    if (!this.audio) return;

    if (this.currentEpisode()?.id === episode.id) {
      this.togglePlay();
      return;
    }

    this.error.set(null);
    this.currentEpisode.set(episode);
    this.isLoading.set(true);
    this.audio.src = episode.audioUrl;
    this.audio.playbackRate = this.playbackRate();

    const resumeAt =
      episode.progress.positionSeconds > 5 && !episode.progress.completed
        ? episode.progress.positionSeconds
        : 0;
    this.currentTime.set(resumeAt);
    this.duration.set(episode.progress.durationSeconds || episode.estimatedMinutes * 60);

    const onLoaded = () => {
      if (this.audio && resumeAt > 0 && resumeAt < this.audio.duration - 5) {
        this.audio.currentTime = resumeAt;
      }
      this.audio?.removeEventListener('loadedmetadata', onLoaded);
    };
    this.audio.addEventListener('loadedmetadata', onLoaded);

    this.updateMediaSession(episode);
    void this.audio.play().catch(() => {
      this.isPlaying.set(false);
      this.isLoading.set(false);
    });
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
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
    }
    this.isPlaying.set(false);
    this.currentEpisode.set(null);
    this.error.set(null);
  }

  formatTime(sec: number): string {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }

  private persistProgress(force: boolean, completed?: boolean): void {
    const ep = this.currentEpisode();
    if (!ep) return;
    if (!force && this.currentTime() < 3) return;
    this.lastSavedAt = Date.now();

    this.api
      .savePodcastProgress(ep.id, {
        positionSeconds: this.currentTime(),
        durationSeconds: this.duration(),
        completed,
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

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { FirestoreDbService } from '../firebase/firestore-db.service';
import { SavePodcastProgressDto } from './dto/save-podcast-progress.dto';

export interface RawPodcastEpisode {
  id: string;
  season: number;
  seasonTitle: string;
  episodeNumber: number;
  language: 'en' | 'ru';
  title: string;
  description: string;
  folder: string;
  fileName: string;
  sizeMB: number;
  estimatedMinutes: number;
  hasTranscript: boolean;
  transcript: string;
}

interface PodcastsDataset {
  generatedAt: string;
  totalEpisodes: number;
  englishCount: number;
  russianCount: number;
  episodes: RawPodcastEpisode[];
}

export interface PodcastProgressRecord {
  episodeId: string;
  positionSeconds: number;
  durationSeconds: number;
  completed: boolean;
  updatedAt: string;
}

const USERS_COLLECTION = 'leadPrepUsers';

@Injectable()
export class PodcastsService {
  private readonly logger = new Logger(PodcastsService.name);
  private readonly dataset: PodcastsDataset;
  private readonly localProgress = new Map<string, Record<string, PodcastProgressRecord>>();
  private readonly storageBucket: string;

  constructor(private readonly firestore: FirestoreDbService) {
    const projectId = process.env.FIREBASE_PROJECT_ID || 'lead-path';
    this.storageBucket = process.env.FIREBASE_STORAGE_BUCKET || `${projectId}.firebasestorage.app`;

    const candidates = [
      path.resolve(__dirname, '..', 'data', 'podcasts.generated.json'),
      path.resolve(__dirname, '..', '..', 'src', 'data', 'podcasts.generated.json'),
      path.resolve(process.cwd(), 'src', 'data', 'podcasts.generated.json'),
      path.resolve(process.cwd(), 'backend', 'src', 'data', 'podcasts.generated.json'),
    ];
    const found = candidates.find((p) => fs.existsSync(p));
    if (found) {
      this.dataset = JSON.parse(fs.readFileSync(found, 'utf8')) as PodcastsDataset;
    } else {
      this.logger.warn('podcasts.generated.json not found — starting with empty podcast catalog.');
      this.dataset = {
        generatedAt: new Date().toISOString(),
        totalEpisodes: 0,
        englishCount: 0,
        russianCount: 0,
        episodes: [],
      };
    }
  }

  resolveLocalAudioPath(episode: RawPodcastEpisode): string | null {
    const candidates = [
      path.resolve(__dirname, '..', '..', 'media', 'podcasts', episode.fileName),
      path.resolve(process.cwd(), 'media', 'podcasts', episode.fileName),
      path.resolve(process.cwd(), 'backend', 'media', 'podcasts', episode.fileName),
      path.resolve(process.cwd(), '..', '..', 'Podcasts', episode.folder, episode.fileName),
      path.resolve(process.cwd(), '..', 'Podcasts', episode.folder, episode.fileName),
      path.resolve(__dirname, '..', '..', '..', '..', 'Podcasts', episode.folder, episode.fileName),
    ];
    return candidates.find((p) => fs.existsSync(p)) || null;
  }

  getStoragePath(episode: RawPodcastEpisode): string {
    return `podcasts/${episode.fileName}`;
  }

  getRemoteAudioUrl(episode: RawPodcastEpisode): string {
    const repo = process.env.PODCASTS_GITHUB_REPO || 'RustamLevkovski/lead_prep_path';
    const tag = process.env.PODCASTS_RELEASE_TAG || 'v2.0-podcasts';
    return `https://github.com/${repo}/releases/download/${encodeURIComponent(
      tag,
    )}/${encodeURIComponent(episode.fileName)}`;
  }

  getEpisodeOrThrow(id: string): RawPodcastEpisode {
    const ep = this.dataset.episodes.find((e) => e.id === id);
    if (!ep) {
      throw new NotFoundException(`Podcast episode "${id}" not found.`);
    }
    return ep;
  }

  async getCatalogForUser(uid: string, idToken?: string) {
    let progressMap = this.localProgress.get(uid) || {};
    const remote = await this.firestore.getDoc<{
      podcastProgress?: Record<string, PodcastProgressRecord>;
    }>(USERS_COLLECTION, uid, idToken);

    if (remote && remote.podcastProgress && typeof remote.podcastProgress === 'object') {
      progressMap = remote.podcastProgress;
      this.localProgress.set(uid, progressMap);
    }

    const episodes = this.dataset.episodes.map((ep) => {
      const prog = progressMap[ep.id];
      const hasLocalFile = Boolean(this.resolveLocalAudioPath(ep));
      return {
        id: ep.id,
        season: ep.season,
        seasonTitle: ep.seasonTitle,
        episodeNumber: ep.episodeNumber,
        language: ep.language,
        title: ep.title,
        description: ep.description,
        fileName: ep.fileName,
        sizeMB: ep.sizeMB,
        estimatedMinutes: ep.estimatedMinutes,
        hasTranscript: ep.hasTranscript,
        transcript: ep.transcript,
        storagePath: this.getStoragePath(ep),
        audioUrl: `/api/podcasts/${encodeURIComponent(ep.id)}/stream`,
        sourceMode: hasLocalFile ? 'local' : 'github-release',
        progress: prog || {
          episodeId: ep.id,
          positionSeconds: 0,
          durationSeconds: 0,
          completed: false,
          updatedAt: '',
        },
      };
    });

    return {
      totalEpisodes: this.dataset.totalEpisodes,
      englishCount: this.dataset.englishCount,
      russianCount: this.dataset.russianCount,
      completedCount: episodes.filter((e) => e.progress.completed).length,
      episodes,
    };
  }

  async saveProgress(
    uid: string,
    episodeId: string,
    dto: SavePodcastProgressDto,
    idToken?: string,
  ) {
    this.getEpisodeOrThrow(episodeId);

    const existingRemote = await this.firestore.getDoc<{
      podcastProgress?: Record<string, PodcastProgressRecord>;
    }>(USERS_COLLECTION, uid, idToken);

    const currentMap: Record<string, PodcastProgressRecord> =
      (existingRemote?.podcastProgress as Record<string, PodcastProgressRecord>) ||
      this.localProgress.get(uid) ||
      {};

    const duration = dto.durationSeconds ?? currentMap[episodeId]?.durationSeconds ?? 0;
    const completed =
      dto.completed !== undefined
        ? dto.completed
        : duration > 0 && dto.positionSeconds >= duration * 0.92;

    const record: PodcastProgressRecord = {
      episodeId,
      positionSeconds: Math.floor(dto.positionSeconds),
      durationSeconds: Math.floor(duration),
      completed,
      updatedAt: new Date().toISOString(),
    };

    const updatedMap = {
      ...currentMap,
      [episodeId]: record,
    };
    this.localProgress.set(uid, updatedMap);

    const syncedToFirestore = await this.firestore.setDoc(
      USERS_COLLECTION,
      uid,
      {
        podcastProgress: updatedMap,
        updatedAt: new Date().toISOString(),
      },
      idToken,
    );

    return { record, syncedToFirestore };
  }
}

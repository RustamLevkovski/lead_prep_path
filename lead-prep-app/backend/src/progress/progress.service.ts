import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { FirestoreDbService } from '../firebase/firestore-db.service';

export type ConfidenceLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface CardProgressRecord {
  cardId: string;
  deckId: string;
  confidence: 1 | 2 | 3 | 4 | 5;
  reviewCount: number;
  lastReviewedAt: string;
  nextReviewAt: string;
}

export interface UserProgressState {
  uid?: string;
  email?: string;
  name?: string;
  cards: Record<string, CardProgressRecord>;
  studyDays: string[];
  totalReviews: number;
  updatedAt: string;
}

interface ProgressStoreFile {
  users: Record<string, UserProgressState>;
}

const USERS_COLLECTION = 'leadPrepUsers';

// Brainscape-inspired spaced repetition intervals per 1-5 confidence level (in minutes)
const INTERVAL_MINUTES: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 2,
  2: 15,
  3: 60 * 12,
  4: 60 * 72,
  5: 60 * 24 * 14,
};

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);
  private readonly storePath = path.resolve(process.cwd(), 'data', 'progress-store.json');
  private store: ProgressStoreFile;
  private readonly loadedFromCloud = new Set<string>();

  constructor(private readonly firestore: FirestoreDbService) {
    this.store = this.loadLocalStore();
  }

  private loadLocalStore(): ProgressStoreFile {
    try {
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf8');
        const parsed = JSON.parse(raw) as ProgressStoreFile;
        if (parsed && typeof parsed.users === 'object') {
          return parsed;
        }
      }
    } catch (err) {
      this.logger.warn(`Failed to read local progress cache: ${String(err)}`);
    }
    return { users: {} };
  }

  private persistLocal(): void {
    try {
      fs.mkdirSync(path.dirname(this.storePath), { recursive: true });
      fs.writeFileSync(this.storePath, JSON.stringify(this.store, null, 2), 'utf8');
    } catch {
      // Ignore ephemeral disk errors in serverless environments
    }
  }

  async getUserProgress(
    uid: string,
    idToken?: string,
    meta?: { email?: string; name?: string },
  ): Promise<UserProgressState> {
    if (!this.loadedFromCloud.has(uid)) {
      const remote = await this.firestore.getDoc<UserProgressState>(USERS_COLLECTION, uid, idToken);
      if (remote) {
        this.store.users[uid] = {
          uid,
          email: remote.email || meta?.email,
          name: remote.name || meta?.name,
          cards: (remote.cards as Record<string, CardProgressRecord>) || {},
          studyDays: Array.isArray(remote.studyDays) ? remote.studyDays : [],
          totalReviews: Number(remote.totalReviews || 0),
          updatedAt: remote.updatedAt || new Date().toISOString(),
        };
        this.loadedFromCloud.add(uid);
        this.persistLocal();
      }
    }

    if (!this.store.users[uid]) {
      this.store.users[uid] = {
        uid,
        email: meta?.email,
        name: meta?.name,
        cards: {},
        studyDays: [],
        totalReviews: 0,
        updatedAt: new Date().toISOString(),
      };
    }

    return this.store.users[uid];
  }

  async rateCard(
    uid: string,
    cardId: string,
    deckId: string,
    confidence: 1 | 2 | 3 | 4 | 5,
    idToken?: string,
    meta?: { email?: string; name?: string },
  ): Promise<{
    record: CardProgressRecord;
    previousConfidence: ConfidenceLevel;
    delta: number;
    syncedToFirestore: boolean;
  }> {
    const userState = await this.getUserProgress(uid, idToken, meta);
    const existing = userState.cards[cardId];
    const previousConfidence: ConfidenceLevel = existing ? existing.confidence : 0;

    const now = new Date();
    const nextReview = new Date(now.getTime() + INTERVAL_MINUTES[confidence] * 60_000);
    const todayKey = now.toISOString().slice(0, 10);

    const record: CardProgressRecord = {
      cardId,
      deckId,
      confidence,
      reviewCount: (existing?.reviewCount ?? 0) + 1,
      lastReviewedAt: now.toISOString(),
      nextReviewAt: nextReview.toISOString(),
    };

    userState.uid = uid;
    if (meta?.email) userState.email = meta.email;
    if (meta?.name) userState.name = meta.name;
    userState.cards[cardId] = record;
    userState.totalReviews += 1;
    userState.updatedAt = now.toISOString();
    if (!userState.studyDays.includes(todayKey)) {
      userState.studyDays.push(todayKey);
      userState.studyDays.sort();
    }

    this.persistLocal();
    const syncedToFirestore = await this.firestore.setDoc(
      USERS_COLLECTION,
      uid,
      userState as unknown as Record<string, unknown>,
      idToken,
    );
    if (syncedToFirestore) {
      this.loadedFromCloud.add(uid);
    }

    return {
      record,
      previousConfidence,
      delta: confidence - previousConfidence,
      syncedToFirestore,
    };
  }

  async resetDeckProgress(
    uid: string,
    deckId: string,
    idToken?: string,
  ): Promise<{ removed: number; syncedToFirestore: boolean }> {
    const userState = await this.getUserProgress(uid, idToken);
    let removed = 0;
    for (const [cardId, rec] of Object.entries(userState.cards)) {
      if (rec.deckId === deckId) {
        delete userState.cards[cardId];
        removed += 1;
      }
    }
    userState.updatedAt = new Date().toISOString();
    this.persistLocal();
    const syncedToFirestore = await this.firestore.setDoc(
      USERS_COLLECTION,
      uid,
      userState as unknown as Record<string, unknown>,
      idToken,
    );
    return { removed, syncedToFirestore };
  }

  computeStreakDays(studyDays: string[]): number {
    if (!studyDays.length) return 0;
    const daySet = new Set(studyDays);
    const cursor = new Date();
    const today = cursor.toISOString().slice(0, 10);
    if (!daySet.has(today)) {
      cursor.setUTCDate(cursor.getUTCDate() - 1);
      if (!daySet.has(cursor.toISOString().slice(0, 10))) {
        return 0;
      }
    }
    let streak = 0;
    while (daySet.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    }
    return streak;
  }
}

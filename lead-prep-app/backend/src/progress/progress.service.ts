import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';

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
  cards: Record<string, CardProgressRecord>;
  studyDays: string[];
  totalReviews: number;
  updatedAt: string;
}

interface ProgressStoreFile {
  users: Record<string, UserProgressState>;
}

// Brainscape-inspired spaced repetition intervals per 1-5 confidence level (in minutes)
const INTERVAL_MINUTES: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 2,          // Review again almost immediately
  2: 15,         // 15 minutes
  3: 60 * 12,    // 12 hours
  4: 60 * 72,    // 3 days
  5: 60 * 24 * 14, // 14 days (Mastered)
};

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);
  private readonly storePath = path.resolve(process.cwd(), 'data', 'progress-store.json');
  private store: ProgressStoreFile;

  constructor() {
    this.store = this.loadStore();
  }

  private loadStore(): ProgressStoreFile {
    try {
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf8');
        const parsed = JSON.parse(raw) as ProgressStoreFile;
        if (parsed && typeof parsed.users === 'object') {
          return parsed;
        }
      }
    } catch (err) {
      this.logger.warn(`Failed to read progress store, starting fresh: ${String(err)}`);
    }
    return { users: {} };
  }

  private persist(): void {
    fs.mkdirSync(path.dirname(this.storePath), { recursive: true });
    fs.writeFileSync(this.storePath, JSON.stringify(this.store, null, 2), 'utf8');
  }

  getUserProgress(uid: string): UserProgressState {
    if (!this.store.users[uid]) {
      this.store.users[uid] = {
        cards: {},
        studyDays: [],
        totalReviews: 0,
        updatedAt: new Date().toISOString(),
      };
    }
    return this.store.users[uid];
  }

  rateCard(
    uid: string,
    cardId: string,
    deckId: string,
    confidence: 1 | 2 | 3 | 4 | 5,
  ): { record: CardProgressRecord; previousConfidence: ConfidenceLevel; delta: number } {
    const userState = this.getUserProgress(uid);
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

    userState.cards[cardId] = record;
    userState.totalReviews += 1;
    userState.updatedAt = now.toISOString();
    if (!userState.studyDays.includes(todayKey)) {
      userState.studyDays.push(todayKey);
      userState.studyDays.sort();
    }

    this.persist();

    return {
      record,
      previousConfidence,
      delta: confidence - previousConfidence,
    };
  }

  resetDeckProgress(uid: string, deckId: string): { removed: number } {
    const userState = this.getUserProgress(uid);
    let removed = 0;
    for (const [cardId, rec] of Object.entries(userState.cards)) {
      if (rec.deckId === deckId) {
        delete userState.cards[cardId];
        removed += 1;
      }
    }
    userState.updatedAt = new Date().toISOString();
    this.persist();
    return { removed };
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

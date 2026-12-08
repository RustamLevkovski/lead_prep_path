import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { FirestoreDbService } from '../firebase/firestore-db.service';
import { ConfidenceLevel, ProgressService } from '../progress/progress.service';
import { CreateCardDto } from './dto/create-card.dto';

export interface GlossaryEntry {
  term: string;
  definition: string;
  deckId?: string;
  deckTitle?: string;
  category?: string;
}

export interface RawFlashcard {
  id: string;
  deckId: string;
  order: number;
  question: string;
  whatIsIt: string;
  whyWeUseIt: string;
  practiceMarkdown: string;
  interviewAnswer: string;
  rawMarkdown: string;
  isCustom?: boolean;
  createdBy?: string;
}

export interface RawDeck {
  id: string;
  order: number;
  title: string;
  category: string;
  accent: string;
  description: string;
  cardCount: number;
  glossaryCount: number;
  glossary: GlossaryEntry[];
  cards: RawFlashcard[];
}

export interface GeneratedDataset {
  generatedAt: string;
  classTitle: string;
  classSubtitle: string;
  totalDecks: number;
  totalCards: number;
  totalGlossaryTerms: number;
  decks: RawDeck[];
  glossary: GlossaryEntry[];
}

export interface ConfidenceDistribution {
  0: number;
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}

const DECKS_COLLECTION = 'leadPrepDecks';
const CARDS_COLLECTION = 'leadPrepCards';
const GLOSSARY_COLLECTION = 'leadPrepGlossary';

@Injectable()
export class DecksService {
  private readonly logger = new Logger(DecksService.name);
  private readonly dataset: GeneratedDataset;
  private firestoreSynced = false;
  private syncInFlight: Promise<void> | null = null;

  constructor(
    private readonly progressService: ProgressService,
    private readonly firestore: FirestoreDbService,
  ) {
    const candidates = [
      path.resolve(__dirname, '..', 'data', 'decks.generated.json'),
      path.resolve(__dirname, '..', '..', 'src', 'data', 'decks.generated.json'),
      path.resolve(process.cwd(), 'src', 'data', 'decks.generated.json'),
      path.resolve(process.cwd(), 'backend', 'src', 'data', 'decks.generated.json'),
    ];
    const found = candidates.find((p) => fs.existsSync(p));
    if (!found) {
      throw new Error('decks.generated.json not found. Run `npm run generate:decks` first.');
    }
    this.dataset = JSON.parse(fs.readFileSync(found, 'utf8')) as GeneratedDataset;
  }

  /**
   * Ensures Cloud Firestore has the decks & flashcards base and merges any custom cards from Firestore.
   */
  async ensureFirestoreSynced(idToken?: string): Promise<void> {
    if (this.firestoreSynced) return;
    if (this.syncInFlight) return this.syncInFlight;

    this.syncInFlight = (async () => {
      try {
        const remoteDecks = await this.firestore.listDocs<Record<string, unknown>>(
          DECKS_COLLECTION,
          idToken,
        );

        if (remoteDecks.length === 0) {
          this.logger.log('Seeding Cloud Firestore with 10 Lead Prep decks and 92 flashcards...');
          await this.seedFirestore(idToken);
        } else {
          // Load any custom/updated cards stored in Cloud Firestore
          const remoteCards = await this.firestore.listDocs<Record<string, unknown>>(
            CARDS_COLLECTION,
            idToken,
          );
          for (const doc of remoteCards) {
            const c = doc.data;
            const deckId = String(c.deckId || '');
            const deck = this.dataset.decks.find((d) => d.id === deckId);
            if (!deck) continue;
            const exists = deck.cards.some((existing) => existing.id === doc.id);
            if (!exists && c.question) {
              deck.cards.push({
                id: doc.id,
                deckId,
                order: Number(c.order || deck.cards.length + 1),
                question: String(c.question),
                whatIsIt: String(c.whatIsIt || ''),
                whyWeUseIt: String(c.whyWeUseIt || ''),
                practiceMarkdown: String(c.practiceMarkdown || ''),
                interviewAnswer: String(c.interviewAnswer || ''),
                rawMarkdown: String(c.rawMarkdown || ''),
                isCustom: Boolean(c.isCustom ?? true),
                createdBy: c.createdBy ? String(c.createdBy) : undefined,
              });
              deck.cardCount = deck.cards.length;
            }
          }
          this.dataset.totalCards = this.dataset.decks.reduce((sum, d) => sum + d.cards.length, 0);
        }
        this.firestoreSynced = true;
      } catch (err) {
        this.logger.warn(`Firestore deck sync skipped: ${String(err)}`);
      } finally {
        this.syncInFlight = null;
      }
    })();

    return this.syncInFlight;
  }

  async seedFirestore(idToken?: string): Promise<{
    decksSeeded: number;
    cardsSeeded: number;
    glossarySeeded: number;
  }> {
    let decksSeeded = 0;
    let cardsSeeded = 0;
    let glossarySeeded = 0;

    // Seed decks in parallel batches
    await Promise.all(
      this.dataset.decks.map(async (deck) => {
        const ok = await this.firestore.setDoc(
          DECKS_COLLECTION,
          deck.id,
          {
            id: deck.id,
            order: deck.order,
            title: deck.title,
            category: deck.category,
            accent: deck.accent,
            description: deck.description,
            cardCount: deck.cards.length,
            glossaryCount: deck.glossaryCount,
            updatedAt: new Date().toISOString(),
          },
          idToken,
        );
        if (ok) decksSeeded += 1;
      }),
    );

    // Seed flashcards in chunks of 15 to respect Firestore rate limits
    const allCards = this.dataset.decks.flatMap((d) => d.cards);
    for (let i = 0; i < allCards.length; i += 15) {
      const chunk = allCards.slice(i, i + 15);
      await Promise.all(
        chunk.map(async (card) => {
          const ok = await this.firestore.setDoc(
            CARDS_COLLECTION,
            card.id,
            {
              id: card.id,
              deckId: card.deckId,
              order: card.order,
              question: card.question,
              whatIsIt: card.whatIsIt,
              whyWeUseIt: card.whyWeUseIt,
              practiceMarkdown: card.practiceMarkdown,
              interviewAnswer: card.interviewAnswer,
              isCustom: Boolean(card.isCustom),
              updatedAt: new Date().toISOString(),
            },
            idToken,
          );
          if (ok) cardsSeeded += 1;
        }),
      );
    }

    // Seed glossary summary doc per deck (compact, fast)
    await Promise.all(
      this.dataset.decks.map(async (deck) => {
        const ok = await this.firestore.setDoc(
          GLOSSARY_COLLECTION,
          deck.id,
          {
            deckId: deck.id,
            deckTitle: deck.title,
            category: deck.category,
            terms: deck.glossary,
            updatedAt: new Date().toISOString(),
          },
          idToken,
        );
        if (ok) glossarySeeded += deck.glossary.length;
      }),
    );

    this.firestoreSynced = decksSeeded > 0;
    return { decksSeeded, cardsSeeded, glossarySeeded };
  }

  private computeDistribution(
    cards: RawFlashcard[],
    userCards: Record<string, { confidence: 1 | 2 | 3 | 4 | 5 }>,
  ) {
    const distribution: ConfidenceDistribution = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let scoreSum = 0;
    let studiedCount = 0;

    for (const card of cards) {
      const level: ConfidenceLevel = userCards[card.id]?.confidence ?? 0;
      distribution[level] += 1;
      if (level > 0) {
        studiedCount += 1;
        scoreSum += level;
      }
    }

    const maxScore = cards.length * 5;
    const masteryPercent = maxScore > 0 ? Math.round((scoreSum / maxScore) * 100) : 0;

    return {
      distribution,
      studiedCount,
      masteredCount: distribution[5],
      masteryPercent,
    };
  }

  async getOverviewForUser(uid: string, idToken?: string, meta?: { email?: string; name?: string }) {
    await this.ensureFirestoreSynced(idToken);
    const userState = await this.progressService.getUserProgress(uid, idToken, meta);
    const allCards = this.dataset.decks.flatMap((d) => d.cards);
    const overall = this.computeDistribution(allCards, userState.cards);

    const decks = this.dataset.decks.map((deck) => {
      const stats = this.computeDistribution(deck.cards, userState.cards);
      return {
        id: deck.id,
        order: deck.order,
        title: deck.title,
        category: deck.category,
        accent: deck.accent,
        description: deck.description,
        cardCount: deck.cards.length,
        glossaryCount: deck.glossaryCount,
        ...stats,
      };
    });

    return {
      classTitle: this.dataset.classTitle,
      classSubtitle: this.dataset.classSubtitle,
      totalDecks: this.dataset.totalDecks,
      totalCards: allCards.length,
      totalGlossaryTerms: this.dataset.totalGlossaryTerms,
      overallMasteryPercent: overall.masteryPercent,
      overallDistribution: overall.distribution,
      studiedCount: overall.studiedCount,
      masteredCount: overall.masteredCount,
      totalReviews: userState.totalReviews,
      streakDays: this.progressService.computeStreakDays(userState.studyDays),
      firestoreSynced: this.firestoreSynced,
      decks,
    };
  }

  async getSummaryForUser(uid: string, idToken?: string) {
    const overview = await this.getOverviewForUser(uid, idToken);
    return {
      overallMasteryPercent: overview.overallMasteryPercent,
      overallDistribution: overview.overallDistribution,
      totalCards: overview.totalCards,
      studiedCount: overview.studiedCount,
      masteredCount: overview.masteredCount,
      totalReviews: overview.totalReviews,
      streakDays: overview.streakDays,
    };
  }

  async getStudySession(uid: string, deckId: string, roundSize = 10, idToken?: string) {
    await this.ensureFirestoreSynced(idToken);
    const userState = await this.progressService.getUserProgress(uid, idToken);
    let sourceCards: RawFlashcard[];
    let title: string;
    let subtitle: string;
    let accent = '#0EA5E9';

    if (deckId === 'smart-mix') {
      sourceCards = this.dataset.decks.flatMap((d) => d.cards);
      title = 'Smart Mix — Weakest Concepts First';
      subtitle = 'Adaptive Brainscape queue across all 10 EPAM Lead domains';
      accent = '#0EA5E9';
    } else {
      const deck = this.dataset.decks.find((d) => d.id === deckId);
      if (!deck) {
        throw new NotFoundException(`Deck "${deckId}" not found.`);
      }
      sourceCards = deck.cards;
      title = deck.title;
      subtitle = deck.description;
      accent = deck.accent;
    }

    const deckTitleById = new Map(this.dataset.decks.map((d) => [d.id, d.title]));

    const priorityRank: Record<ConfidenceLevel, number> = {
      1: 0,
      0: 1,
      2: 2,
      3: 3,
      4: 4,
      5: 5,
    };

    const enriched = sourceCards.map((card) => {
      const prog = userState.cards[card.id];
      const confidence: ConfidenceLevel = prog?.confidence ?? 0;
      return {
        ...card,
        deckTitle: deckTitleById.get(card.deckId) || card.deckId,
        confidence,
        reviewCount: prog?.reviewCount ?? 0,
        lastReviewedAt: prog?.lastReviewedAt ?? null,
      };
    });

    enriched.sort((a, b) => {
      const rankDiff = priorityRank[a.confidence] - priorityRank[b.confidence];
      if (rankDiff !== 0) return rankDiff;
      const timeA = a.lastReviewedAt ? Date.parse(a.lastReviewedAt) : 0;
      const timeB = b.lastReviewedAt ? Date.parse(b.lastReviewedAt) : 0;
      if (timeA !== timeB) return timeA - timeB;
      return a.order - b.order;
    });

    const stats = this.computeDistribution(sourceCards, userState.cards);
    const limit = deckId === 'smart-mix' ? Math.min(roundSize, enriched.length) : enriched.length;

    return {
      deckId,
      title,
      subtitle,
      accent,
      totalCardsInDeck: sourceCards.length,
      masteryPercent: stats.masteryPercent,
      distribution: stats.distribution,
      cards: enriched.slice(0, limit),
    };
  }

  async listCards(search?: string, deckId?: string, idToken?: string) {
    await this.ensureFirestoreSynced(idToken);
    const deckTitleById = new Map(this.dataset.decks.map((d) => [d.id, d.title]));
    let cards = this.dataset.decks.flatMap((d) =>
      d.cards.map((c) => ({ ...c, deckTitle: deckTitleById.get(c.deckId) || c.deckId })),
    );

    if (deckId && deckId !== 'all') {
      cards = cards.filter((c) => c.deckId === deckId);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      cards = cards.filter(
        (c) =>
          c.question.toLowerCase().includes(q) ||
          c.whatIsIt.toLowerCase().includes(q) ||
          c.interviewAnswer.toLowerCase().includes(q),
      );
    }
    return {
      total: cards.length,
      cards,
      decks: this.dataset.decks.map((d) => ({ id: d.id, title: d.title, order: d.order })),
    };
  }

  async createCard(dto: CreateCardDto, authorEmail: string, idToken?: string) {
    const deck = this.dataset.decks.find((d) => d.id === dto.deckId);
    if (!deck) {
      throw new NotFoundException(`Deck "${dto.deckId}" not found.`);
    }

    const slug = dto.question
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 48);
    const id = `${dto.deckId}__custom-${slug}-${Date.now().toString(36)}`;

    const card: RawFlashcard = {
      id,
      deckId: dto.deckId,
      order: deck.cards.length + 1,
      question: dto.question.trim(),
      whatIsIt: dto.whatIsIt.trim(),
      whyWeUseIt: dto.whyWeUseIt.trim(),
      practiceMarkdown: (dto.practiceMarkdown || '').trim(),
      interviewAnswer: dto.interviewAnswer.trim(),
      rawMarkdown: '',
      isCustom: true,
      createdBy: authorEmail,
    };

    deck.cards.push(card);
    deck.cardCount = deck.cards.length;
    this.dataset.totalCards = this.dataset.decks.reduce((sum, d) => sum + d.cards.length, 0);

    const syncedToFirestore = await this.firestore.setDoc(
      CARDS_COLLECTION,
      card.id,
      {
        ...card,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      idToken,
    );

    return { card, syncedToFirestore };
  }

  async deleteCard(cardId: string, idToken?: string) {
    for (const deck of this.dataset.decks) {
      const idx = deck.cards.findIndex((c) => c.id === cardId);
      if (idx !== -1) {
        deck.cards.splice(idx, 1);
        deck.cardCount = deck.cards.length;
        this.dataset.totalCards = this.dataset.decks.reduce((sum, d) => sum + d.cards.length, 0);
        const syncedToFirestore = await this.firestore.deleteDoc(CARDS_COLLECTION, cardId, idToken);
        return { deleted: true, cardId, syncedToFirestore };
      }
    }
    throw new NotFoundException(`Card "${cardId}" not found.`);
  }

  getGlossary(search?: string, deckId?: string) {
    let items = this.dataset.glossary;
    if (deckId && deckId !== 'all') {
      items = items.filter((g) => g.deckId === deckId);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (g) =>
          g.term.toLowerCase().includes(q) ||
          g.definition.toLowerCase().includes(q) ||
          (g.deckTitle || '').toLowerCase().includes(q),
      );
    }
    return {
      total: items.length,
      items,
      decks: this.dataset.decks.map((d) => ({ id: d.id, title: d.title, order: d.order })),
    };
  }

  getReaderLibrary() {
    return {
      classTitle: this.dataset.classTitle,
      totalChapters: this.dataset.decks.length,
      totalTopics: this.dataset.decks.reduce((sum, d) => sum + d.cards.length, 0),
      chapters: this.dataset.decks.map((d) => ({
        id: d.id,
        order: d.order,
        title: d.title,
        category: d.category,
        accent: d.accent,
        description: d.description,
        glossary: d.glossary,
        topics: d.cards.map((c) => ({
          id: c.id,
          order: c.order,
          title: c.question,
          whatIsIt: c.whatIsIt,
          whyWeUseIt: c.whyWeUseIt,
          practiceMarkdown: c.practiceMarkdown,
          interviewAnswer: c.interviewAnswer,
        })),
      })),
    };
  }
}

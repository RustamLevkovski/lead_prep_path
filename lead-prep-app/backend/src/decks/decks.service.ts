import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { ConfidenceLevel, ProgressService } from '../progress/progress.service';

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

@Injectable()
export class DecksService {
  private readonly dataset: GeneratedDataset;

  constructor(private readonly progressService: ProgressService) {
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

  private computeDistribution(cards: RawFlashcard[], userCards: Record<string, { confidence: 1 | 2 | 3 | 4 | 5 }>) {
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

  getOverviewForUser(uid: string) {
    const userState = this.progressService.getUserProgress(uid);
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
        cardCount: deck.cardCount,
        glossaryCount: deck.glossaryCount,
        ...stats,
      };
    });

    return {
      classTitle: this.dataset.classTitle,
      classSubtitle: this.dataset.classSubtitle,
      totalDecks: this.dataset.totalDecks,
      totalCards: this.dataset.totalCards,
      totalGlossaryTerms: this.dataset.totalGlossaryTerms,
      overallMasteryPercent: overall.masteryPercent,
      overallDistribution: overall.distribution,
      studiedCount: overall.studiedCount,
      masteredCount: overall.masteredCount,
      totalReviews: userState.totalReviews,
      streakDays: this.progressService.computeStreakDays(userState.studyDays),
      decks,
    };
  }

  getSummaryForUser(uid: string) {
    const overview = this.getOverviewForUser(uid);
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

  getStudySession(uid: string, deckId: string, roundSize = 10) {
    const userState = this.progressService.getUserProgress(uid);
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

    // Brainscape Confidence-Based Repetition priority:
    // Priority weight: confidence 1 (highest priority) -> 0 (unseen) -> 2 -> 3 -> 4 -> 5 (mastered)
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
}

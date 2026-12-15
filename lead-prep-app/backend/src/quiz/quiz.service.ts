import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { FirestoreDbService } from '../firebase/firestore-db.service';
import { CheckQuizAnswerDto, StartQuizDto, SubmitQuizDto } from './dto/submit-quiz.dto';

export type QuizDifficulty = 'plain' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  deckId: string;
  deckTitle: string;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizDataset {
  generatedAt: string;
  totalQuestions: number;
  counts: { plain: number; medium: number; hard: number };
  byDeck: Record<string, number>;
  questions: QuizQuestion[];
}

export interface QuizAttemptSummary {
  id: string;
  mode: 'short' | 'full';
  deckId: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  passed: boolean;
  durationSeconds: number;
  byDifficulty: {
    plain: { correct: number; total: number };
    medium: { correct: number; total: number };
    hard: { correct: number; total: number };
  };
  completedAt: string;
}

const USERS_COLLECTION = 'leadPrepUsers';

@Injectable()
export class QuizService {
  private readonly logger = new Logger(QuizService.name);
  private readonly dataset: QuizDataset;
  private readonly questionMap: Map<string, QuizQuestion>;
  private readonly localHistory = new Map<string, QuizAttemptSummary[]>();

  constructor(private readonly firestore: FirestoreDbService) {
    const candidates = [
      path.resolve(__dirname, '..', 'data', 'quiz.generated.json'),
      path.resolve(__dirname, '..', '..', 'src', 'data', 'quiz.generated.json'),
      path.resolve(process.cwd(), 'src', 'data', 'quiz.generated.json'),
      path.resolve(process.cwd(), 'backend', 'src', 'data', 'quiz.generated.json'),
    ];
    const found = candidates.find((p) => fs.existsSync(p));
    if (found) {
      this.dataset = JSON.parse(fs.readFileSync(found, 'utf8')) as QuizDataset;
    } else {
      this.logger.warn('quiz.generated.json not found yet — starting with empty bank.');
      this.dataset = {
        generatedAt: new Date().toISOString(),
        totalQuestions: 0,
        counts: { plain: 0, medium: 0, hard: 0 },
        byDeck: {},
        questions: [],
      };
    }
    this.questionMap = new Map(this.dataset.questions.map((q) => [q.id, q]));
  }

  private shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  async getMeta(uid: string, idToken?: string) {
    const decksMap = new Map<string, { id: string; title: string; count: number }>();
    for (const q of this.dataset.questions) {
      const existing = decksMap.get(q.deckId);
      if (existing) {
        existing.count += 1;
      } else {
        decksMap.set(q.deckId, { id: q.deckId, title: q.deckTitle, count: 1 });
      }
    }

    let history = this.localHistory.get(uid) || [];
    const remote = await this.firestore.getDoc<{ quizAttempts?: QuizAttemptSummary[] }>(
      USERS_COLLECTION,
      uid,
      idToken,
    );
    if (remote && Array.isArray(remote.quizAttempts)) {
      history = remote.quizAttempts;
      this.localHistory.set(uid, history);
    }

    return {
      totalQuestions: this.dataset.totalQuestions,
      counts: this.dataset.counts,
      modes: [
        {
          id: 'short',
          title: 'Short Assessment',
          questionCount: 20,
          recommendedMinutes: 15,
          mix: { plain: 5, medium: 5, hard: 10 },
          description: 'Quick 20-question Lead readiness check (5 Plain · 5 Medium · 10 Hard).',
        },
        {
          id: 'full',
          title: 'Full L4 Assessment',
          questionCount: 50,
          recommendedMinutes: 40,
          mix: { plain: 12, medium: 13, hard: 25 },
          description: 'Comprehensive 50-question committee simulation across all 10 domains (12 Plain · 13 Medium · 25 Hard).',
        },
      ],
      decks: Array.from(decksMap.values()).sort((a, b) => a.id.localeCompare(b.id)),
      history,
    };
  }

  startAssessment(dto: StartQuizDto) {
    const isShort = dto.mode === 'short';
    const target = isShort
      ? { plain: 5, medium: 5, hard: 10, total: 20, minutes: 15 }
      : { plain: 12, medium: 13, hard: 25, total: 50, minutes: 40 };

    // Full assessment always draws across all 10 domains (since each single domain has 40q < 50q)
    const useDeckFilter = isShort && dto.deckId && dto.deckId !== 'all';
    const pool = useDeckFilter
      ? this.dataset.questions.filter((q) => q.deckId === dto.deckId)
      : this.dataset.questions;

    const plainPool = this.shuffle(pool.filter((q) => q.difficulty === 'plain'));
    const mediumPool = this.shuffle(pool.filter((q) => q.difficulty === 'medium'));
    const hardPool = this.shuffle(pool.filter((q) => q.difficulty === 'hard'));

    const selected = this.shuffle([
      ...plainPool.slice(0, target.plain),
      ...mediumPool.slice(0, target.medium),
      ...hardPool.slice(0, target.hard),
    ]);

    return {
      mode: dto.mode,
      deckId: useDeckFilter ? dto.deckId : 'all',
      totalQuestions: selected.length,
      recommendedMinutes: target.minutes,
      startedAt: new Date().toISOString(),
      questions: selected.map((q) => ({
        id: q.id,
        deckId: q.deckId,
        deckTitle: q.deckTitle,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options,
      })),
    };
  }

  checkSingleAnswer(dto: CheckQuizAnswerDto) {
    const q = this.questionMap.get(dto.questionId);
    if (!q) {
      return {
        questionId: dto.questionId,
        isCorrect: false,
        correctIndex: -1,
        explanation: '',
      };
    }
    return {
      questionId: q.id,
      isCorrect: dto.selectedIndex === q.correctIndex,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    };
  }

  async submitAssessment(uid: string, dto: SubmitQuizDto, idToken?: string) {
    const byDifficulty = {
      plain: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
    };
    const byDeckMap = new Map<string, { deckId: string; deckTitle: string; correct: number; total: number }>();

    let correctCount = 0;
    const review: Array<{
      id: string;
      deckId: string;
      deckTitle: string;
      difficulty: QuizDifficulty;
      question: string;
      options: string[];
      selectedIndex: number;
      correctIndex: number;
      isCorrect: boolean;
      explanation: string;
    }> = [];

    for (const ans of dto.answers) {
      const q = this.questionMap.get(ans.questionId);
      if (!q) continue;

      const isCorrect = ans.selectedIndex === q.correctIndex;
      if (isCorrect) correctCount += 1;

      byDifficulty[q.difficulty].total += 1;
      if (isCorrect) byDifficulty[q.difficulty].correct += 1;

      const deckEntry = byDeckMap.get(q.deckId) || {
        deckId: q.deckId,
        deckTitle: q.deckTitle,
        correct: 0,
        total: 0,
      };
      deckEntry.total += 1;
      if (isCorrect) deckEntry.correct += 1;
      byDeckMap.set(q.deckId, deckEntry);

      review.push({
        id: q.id,
        deckId: q.deckId,
        deckTitle: q.deckTitle,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options,
        selectedIndex: ans.selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const totalQuestions = review.length || 1;
    const scorePercent = Math.round((correctCount / totalQuestions) * 100);
    const passed = scorePercent >= 80;

    const summary: QuizAttemptSummary = {
      id: `quiz-${Date.now().toString(36)}`,
      mode: dto.mode,
      deckId: dto.deckId || 'all',
      totalQuestions: review.length,
      correctCount,
      scorePercent,
      passed,
      durationSeconds: dto.durationSeconds,
      byDifficulty,
      completedAt: new Date().toISOString(),
    };

    // Persist attempt history to Cloud Firestore (leadPrepUsers/{uid})
    const existingRemote = await this.firestore.getDoc<{ quizAttempts?: QuizAttemptSummary[] }>(
      USERS_COLLECTION,
      uid,
      idToken,
    );
    const prev = Array.isArray(existingRemote?.quizAttempts)
      ? existingRemote.quizAttempts
      : this.localHistory.get(uid) || [];
    const updatedHistory = [summary, ...prev].slice(0, 25);
    this.localHistory.set(uid, updatedHistory);

    const syncedToFirestore = await this.firestore.setDoc(
      USERS_COLLECTION,
      uid,
      {
        quizAttempts: updatedHistory,
        updatedAt: new Date().toISOString(),
      },
      idToken,
    );

    return {
      summary,
      byDeck: Array.from(byDeckMap.values()).sort((a, b) => a.deckId.localeCompare(b.deckId)),
      review,
      syncedToFirestore,
    };
  }
}

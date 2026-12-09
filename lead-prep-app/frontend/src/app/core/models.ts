export type ConfidenceLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface ConfidenceDistribution {
  0: number;
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}

export interface AuthUserProfile {
  uid: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture?: string;
  provider: string;
  whitelisted: boolean;
  isAdmin: boolean;
}

export interface DeckSummary {
  id: string;
  order: number;
  title: string;
  category: string;
  accent: string;
  description: string;
  cardCount: number;
  glossaryCount: number;
  distribution: ConfidenceDistribution;
  studiedCount: number;
  masteredCount: number;
  masteryPercent: number;
}

export interface ClassOverview {
  classTitle: string;
  classSubtitle: string;
  totalDecks: number;
  totalCards: number;
  totalGlossaryTerms: number;
  overallMasteryPercent: number;
  overallDistribution: ConfidenceDistribution;
  studiedCount: number;
  masteredCount: number;
  totalReviews: number;
  streakDays: number;
  decks: DeckSummary[];
}

export interface StudyCard {
  id: string;
  deckId: string;
  deckTitle: string;
  order: number;
  question: string;
  whatIsIt: string;
  whyWeUseIt: string;
  practiceMarkdown: string;
  interviewAnswer: string;
  rawMarkdown: string;
  confidence: ConfidenceLevel;
  reviewCount: number;
  lastReviewedAt: string | null;
}

export interface StudySessionResponse {
  deckId: string;
  title: string;
  subtitle: string;
  accent: string;
  totalCardsInDeck: number;
  masteryPercent: number;
  distribution: ConfidenceDistribution;
  cards: StudyCard[];
}

export interface RateCardResponse {
  record: {
    cardId: string;
    deckId: string;
    confidence: 1 | 2 | 3 | 4 | 5;
    reviewCount: number;
    lastReviewedAt: string;
    nextReviewAt: string;
  };
  previousConfidence: ConfidenceLevel;
  delta: number;
  summary: {
    overallMasteryPercent: number;
    overallDistribution: ConfidenceDistribution;
    totalCards: number;
    studiedCount: number;
    masteredCount: number;
    totalReviews: number;
    streakDays: number;
  };
}

export interface GlossaryItem {
  term: string;
  definition: string;
  deckId: string;
  deckTitle: string;
  category: string;
}

export interface GlossaryResponse {
  total: number;
  items: GlossaryItem[];
  decks: Array<{ id: string; title: string; order: number }>;
}

export interface WhitelistEntry {
  email: string;
  source: 'env' | 'dynamic';
  isAdmin: boolean;
}

export type QuizDifficulty = 'plain' | 'medium' | 'hard';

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

export interface QuizMetaResponse {
  totalQuestions: number;
  counts: { plain: number; medium: number; hard: number };
  modes: Array<{
    id: 'short' | 'full';
    title: string;
    questionCount: number;
    recommendedMinutes: number;
    mix: { plain: number; medium: number; hard: number };
    description: string;
  }>;
  decks: Array<{ id: string; title: string; count: number }>;
  history: QuizAttemptSummary[];
}

export interface QuizSessionQuestion {
  id: string;
  deckId: string;
  deckTitle: string;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
}

export interface QuizStartResponse {
  mode: 'short' | 'full';
  deckId: string;
  totalQuestions: number;
  recommendedMinutes: number;
  startedAt: string;
  questions: QuizSessionQuestion[];
}

export interface QuizReviewItem {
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
}

export interface QuizSubmitResponse {
  summary: QuizAttemptSummary;
  byDeck: Array<{ deckId: string; deckTitle: string; correct: number; total: number }>;
  review: QuizReviewItem[];
  syncedToFirestore: boolean;
}

export interface ReaderTopic {
  id: string;
  order: number;
  title: string;
  whatIsIt: string;
  whyWeUseIt: string;
  practiceMarkdown: string;
  interviewAnswer: string;
}

export interface ReaderChapter {
  id: string;
  order: number;
  title: string;
  category: string;
  accent: string;
  description: string;
  glossary: Array<{ term: string; definition: string }>;
  topics: ReaderTopic[];
}

export interface ReaderLibraryResponse {
  classTitle: string;
  totalChapters: number;
  totalTopics: number;
  chapters: ReaderChapter[];
}

export interface PodcastProgress {
  episodeId: string;
  positionSeconds: number;
  durationSeconds: number;
  completed: boolean;
  updatedAt: string;
}

export interface PodcastEpisode {
  id: string;
  season: number;
  seasonTitle: string;
  episodeNumber: number;
  language: 'en' | 'ru';
  title: string;
  description: string;
  fileName: string;
  sizeMB: number;
  estimatedMinutes: number;
  hasTranscript: boolean;
  transcript: string;
  storagePath: string;
  audioUrl: string;
  sourceMode: 'local' | 'firebase-storage';
  progress: PodcastProgress;
}

export interface PodcastsCatalogResponse {
  totalEpisodes: number;
  englishCount: number;
  russianCount: number;
  completedCount: number;
  episodes: PodcastEpisode[];
}

export const CONFIDENCE_META: Record<
  1 | 2 | 3 | 4 | 5,
  { label: string; shortLabel: string; color: string; bg: string; text: string }
> = {
  1: { label: 'Not at all', shortLabel: '1', color: '#E53E3E', bg: '#FEE2E2', text: '#991B1B' },
  2: { label: 'Partially', shortLabel: '2', color: '#ED8936', bg: '#FFEDD5', text: '#9A3412' },
  3: { label: 'Getting there', shortLabel: '3', color: '#ECC94B', bg: '#FEF9C3', text: '#854D0E' },
  4: { label: 'Almost mastered', shortLabel: '4', color: '#68D391', bg: '#DCFCE7', text: '#166534' },
  5: { label: 'Mastered', shortLabel: '5', color: '#2F855A', bg: '#D1FAE5', text: '#065F46' },
};

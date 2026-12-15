import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ClassOverview,
  GlossaryResponse,
  PodcastsCatalogResponse,
  QuizMetaResponse,
  QuizStartResponse,
  QuizSubmitResponse,
  RateCardResponse,
  ReaderLibraryResponse,
  StudySessionResponse,
  WhitelistEntry,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  getClassOverview(): Observable<ClassOverview> {
    return this.http.get<ClassOverview>('/api/decks');
  }

  getStudySession(deckId: string, limit = 15): Observable<StudySessionResponse> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<StudySessionResponse>(`/api/decks/${encodeURIComponent(deckId)}/study`, {
      params,
    });
  }

  rateCard(cardId: string, deckId: string, confidence: 1 | 2 | 3 | 4 | 5): Observable<RateCardResponse> {
    return this.http.post<RateCardResponse>('/api/progress/rate', {
      cardId,
      deckId,
      confidence,
    });
  }

  resetDeckProgress(deckId: string): Observable<{ removed: number }> {
    return this.http.delete<{ removed: number }>(`/api/progress/deck/${encodeURIComponent(deckId)}`);
  }

  getGlossary(q = '', deckId = 'all'): Observable<GlossaryResponse> {
    let params = new HttpParams();
    if (q.trim()) params = params.set('q', q.trim());
    if (deckId && deckId !== 'all') params = params.set('deckId', deckId);
    return this.http.get<GlossaryResponse>('/api/glossary', { params });
  }

  listCards(q = '', deckId = 'all'): Observable<{
    total: number;
    cards: Array<{
      id: string;
      deckId: string;
      deckTitle: string;
      question: string;
      whatIsIt: string;
      whyWeUseIt: string;
      interviewAnswer: string;
      isCustom?: boolean;
      createdBy?: string;
    }>;
    decks: Array<{ id: string; title: string; order: number }>;
  }> {
    let params = new HttpParams();
    if (q.trim()) params = params.set('q', q.trim());
    if (deckId && deckId !== 'all') params = params.set('deckId', deckId);
    return this.http.get<{
      total: number;
      cards: Array<{
        id: string;
        deckId: string;
        deckTitle: string;
        question: string;
        whatIsIt: string;
        whyWeUseIt: string;
        interviewAnswer: string;
        isCustom?: boolean;
        createdBy?: string;
      }>;
      decks: Array<{ id: string; title: string; order: number }>;
    }>('/api/cards', { params });
  }

  createCard(payload: {
    deckId: string;
    question: string;
    whatIsIt: string;
    whyWeUseIt: string;
    practiceMarkdown?: string;
    interviewAnswer: string;
  }): Observable<{ card: { id: string }; syncedToFirestore: boolean }> {
    return this.http.post<{ card: { id: string }; syncedToFirestore: boolean }>('/api/cards', payload);
  }

  deleteCard(cardId: string): Observable<{ deleted: boolean; syncedToFirestore: boolean }> {
    return this.http.delete<{ deleted: boolean; syncedToFirestore: boolean }>(
      `/api/cards/${encodeURIComponent(cardId)}`,
    );
  }

  seedFirestore(): Observable<{ decksSeeded: number; cardsSeeded: number; glossarySeeded: number }> {
    return this.http.post<{ decksSeeded: number; cardsSeeded: number; glossarySeeded: number }>(
      '/api/decks/seed',
      {},
    );
  }

  getWhitelist(): Observable<{ entries: WhitelistEntry[] }> {
    return this.http.get<{ entries: WhitelistEntry[] }>('/api/auth/whitelist');
  }

  addWhitelistEmail(email: string): Observable<{ entries: WhitelistEntry[] }> {
    return this.http.post<{ entries: WhitelistEntry[] }>('/api/auth/whitelist', { email });
  }

  removeWhitelistEmail(email: string): Observable<{ entries: WhitelistEntry[] }> {
    return this.http.delete<{ entries: WhitelistEntry[] }>(
      `/api/auth/whitelist/${encodeURIComponent(email)}`,
    );
  }

  getQuizMeta(): Observable<QuizMetaResponse> {
    return this.http.get<QuizMetaResponse>('/api/quiz/meta');
  }

  startQuiz(mode: 'short' | 'full', deckId = 'all'): Observable<QuizStartResponse> {
    return this.http.post<QuizStartResponse>('/api/quiz/start', { mode, deckId });
  }

  checkQuizAnswer(
    questionId: string,
    selectedIndex: number,
  ): Observable<{ questionId: string; isCorrect: boolean; correctIndex: number; explanation: string }> {
    return this.http.post<{
      questionId: string;
      isCorrect: boolean;
      correctIndex: number;
      explanation: string;
    }>('/api/quiz/check', { questionId, selectedIndex });
  }

  submitQuiz(payload: {
    mode: 'short' | 'full';
    deckId: string;
    durationSeconds: number;
    answers: Array<{ questionId: string; selectedIndex: number }>;
  }): Observable<QuizSubmitResponse> {
    return this.http.post<QuizSubmitResponse>('/api/quiz/submit', payload);
  }

  getReaderLibrary(): Observable<ReaderLibraryResponse> {
    return this.http.get<ReaderLibraryResponse>('/api/reader');
  }

  getPodcastsCatalog(): Observable<PodcastsCatalogResponse> {
    return this.http.get<PodcastsCatalogResponse>('/api/podcasts');
  }

  savePodcastProgress(
    episodeId: string,
    payload: { positionSeconds: number; durationSeconds?: number; completed?: boolean },
  ): Observable<{ record: { completed: boolean }; syncedToFirestore: boolean }> {
    return this.http.post<{ record: { completed: boolean }; syncedToFirestore: boolean }>(
      `/api/podcasts/${encodeURIComponent(episodeId)}/progress`,
      payload,
    );
  }
}

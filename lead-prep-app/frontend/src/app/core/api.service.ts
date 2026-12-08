import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ClassOverview,
  GlossaryResponse,
  RateCardResponse,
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
}

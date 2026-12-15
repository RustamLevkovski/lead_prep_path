import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { renderFlashcardMarkdown } from '../../core/markdown.util';
import { CONFIDENCE_META, StudyCard, StudySessionResponse } from '../../core/models';

interface SessionRatingLog {
  cardId: string;
  question: string;
  confidence: 1 | 2 | 3 | 4 | 5;
  delta: number;
}

@Component({
  selector: 'app-study',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-[calc(100vh-4rem)] flex flex-col bg-[#F4F6F9]">
      @if (loading()) {
        <div class="flex-1 flex items-center justify-center p-8">
          <div class="text-center">
            <div class="w-10 h-10 border-4 border-[#00A8E8] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p class="text-sm font-semibold text-slate-500">Preparing adaptive flashcard queue...</p>
          </div>
        </div>
      } @else {
        @if (session(); as sess) {
        <!-- Study Top Bar -->
        <div class="bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
          <div class="max-w-4xl mx-auto flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
              <a
                routerLink="/"
                class="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-[#1A2B49] transition"
                title="Back to Class"
              >
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </a>
              <div class="min-w-0">
                <div class="text-sm font-extrabold text-[#1A2B49] truncate">{{ sess.title }}</div>
                <div class="text-[11px] font-semibold text-slate-500">
                  Card {{ Math.min(currentIndex() + 1, sess.cards.length) }} of {{ sess.cards.length }}
                  · Overall Mastery: <strong class="text-[#00A8E8]">{{ liveMastery() }}%</strong>
                </div>
              </div>
            </div>

            <div class="hidden sm:flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-600">Space</span> Reveal
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-600">1–5</span> Rate
            </div>
          </div>

          <!-- Session Progress Bar -->
          <div class="max-w-4xl mx-auto mt-2.5 h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              class="h-full bg-[#00A8E8] transition-all duration-300"
              [style.width.%]="progressPercent()"
            ></div>
          </div>
        </div>

        <!-- Main Study Stage -->
        <div class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 pb-56 md:pb-36 relative">
          <!-- Floating +N Confidence Delta Animation -->
          @if (floatingDelta(); as deltaBadge) {
            <div
              class="fixed top-24 right-8 z-40 px-3.5 py-1.5 rounded-full font-extrabold text-sm text-white shadow-lg animate-confidence-delta"
              [style.backgroundColor]="deltaBadge.color"
            >
              {{ deltaBadge.text }}
            </div>
          }

          @if (finished()) {
            <!-- Brainscape-style Round Summary -->
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
              <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 class="text-2xl font-extrabold text-[#1A2B49]">Round Complete!</h2>
              <p class="text-sm text-slate-600 mt-1">
                You reviewed <strong>{{ sessionLogs().length }}</strong> Lead-level concepts. Overall mastery is now
                <strong class="text-[#00A8E8]">{{ liveMastery() }}%</strong>.
              </p>

              <!-- Color-blocked Rating Breakdown -->
              <div class="grid grid-cols-5 gap-2.5 max-w-lg mx-auto my-7">
                @for (lvl of confidenceLevels; track lvl) {
                  <div
                    class="rounded-xl p-3 text-white shadow-sm"
                    [style.backgroundColor]="confidenceMeta[lvl].color"
                  >
                    <div class="text-xl font-extrabold">{{ roundCountFor(lvl) }}</div>
                    <div class="text-[10px] font-bold uppercase opacity-90">Level {{ lvl }}</div>
                  </div>
                }
              </div>

              <div class="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  (click)="restartSession()"
                  class="px-6 py-3 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-sm shadow-sm transition"
                >
                  Study Weakest Again
                </button>
                <a
                  routerLink="/"
                  class="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition"
                >
                  Back to Class Overview
                </a>
              </div>
            </div>
          } @else {
            @if (currentCard(); as card) {
            <!-- Tactile Brainscape Flashcard -->
            <div class="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
              <!-- Confidence Status Top Strip -->
              <div
                class="h-2 w-full transition-colors duration-300"
                [style.backgroundColor]="cardConfidenceColor(card.confidence)"
              ></div>

              <!-- Card Header -->
              <div class="px-6 sm:px-8 pt-5 pb-3 flex items-center justify-between gap-3 border-b border-slate-100">
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-extrabold uppercase tracking-wider">
                    {{ revealed() ? 'Answer' : 'Question' }}
                  </span>
                  <span class="text-xs font-semibold text-slate-400 truncate max-w-[240px] sm:max-w-md">
                    {{ card.deckTitle }}
                  </span>
                </div>

                <span
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  [style.backgroundColor]="cardBadgeBg(card.confidence)"
                  [style.color]="cardBadgeText(card.confidence)"
                >
                  {{ card.confidence ? 'Confidence ' + card.confidence + '/5' : 'New Card' }}
                </span>
              </div>

              <!-- QUESTION FRONT (tap anywhere on front to reveal on mobile) -->
              <div
                class="px-5 sm:px-8 py-6 sm:py-8"
                [class.cursor-pointer]="!revealed()"
                (click)="!revealed() && reveal()"
              >
                <h1 class="text-xl sm:text-2xl font-extrabold text-[#1A2B49] leading-snug">
                  {{ card.question }}
                </h1>

                @if (!revealed()) {
                  <div class="mt-10 pt-8 border-t border-dashed border-slate-200 text-center">
                    <p class="text-xs font-medium text-slate-500 mb-4">
                      Recall the definition, why it matters at Lead level, and your 30-second interview answer before flipping.
                    </p>
                    <button
                      type="button"
                      (click)="reveal()"
                      class="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#1A2B49] hover:bg-[#122038] text-white font-extrabold text-sm shadow-sm transition"
                    >
                      Reveal Answer
                      <span class="text-[11px] font-mono bg-white/15 px-2 py-0.5 rounded">Space</span>
                    </button>
                  </div>
                } @else {
                  <!-- REVEALED ANSWER SECTIONS -->
                  <div class="mt-6 space-y-5">
                    @if (card.whatIsIt) {
                      <div class="rounded-xl bg-slate-50 border border-slate-200 p-5">
                        <div class="text-xs font-extrabold uppercase tracking-wider text-[#00A8E8] mb-2">
                          What is it?
                        </div>
                        <div class="card-md text-sm text-slate-800" [innerHTML]="whatIsItHtml()"></div>
                      </div>
                    }

                    @if (card.whyWeUseIt) {
                      <div class="rounded-xl bg-slate-50 border border-slate-200 p-5">
                        <div class="text-xs font-extrabold uppercase tracking-wider text-indigo-600 mb-2">
                          Why do we use it? (Lead Perspective)
                        </div>
                        <div class="card-md text-sm text-slate-800" [innerHTML]="whyWeUseItHtml()"></div>
                      </div>
                    }

                    @if (card.practiceMarkdown) {
                      <details class="rounded-xl border border-slate-200 bg-white group" open>
                        <summary class="px-5 py-3 cursor-pointer select-none flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-600 hover:text-[#1A2B49]">
                          <span>In Practice · Reference Table / Diagram</span>
                          <span class="text-[11px] font-normal text-slate-400">Toggle</span>
                        </summary>
                        <div class="px-5 pb-5 pt-1 border-t border-slate-100 card-md text-sm text-slate-800" [innerHTML]="practiceHtml()"></div>
                      </details>
                    }

                    @if (card.interviewAnswer) {
                      <div class="rounded-xl bg-[#1A2B49] text-white p-5 shadow-sm border-l-4 border-[#00A8E8]">
                        <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#00A8E8] mb-1.5">
                          EPAM L4 Interview Answer
                        </div>
                        <p class="text-sm leading-relaxed text-slate-100 italic">
                          “{{ card.interviewAnswer }}”
                        </p>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
            }
          }
        </div>

        <!-- Fixed Bottom Brainscape 1-5 Confidence Rating Bar (sits above Mobile Bottom Nav on < md) -->
        @if (!finished() && currentCard()) {
          <div class="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] px-3 sm:px-4 py-3 md:pb-[calc(0.85rem+env(safe-area-inset-bottom))]">
            <div class="max-w-4xl mx-auto">
              @if (!revealed()) {
                <button
                  type="button"
                  (click)="reveal()"
                  class="w-full py-3.5 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-sm shadow-sm transition"
                >
                  Reveal Answer (Space)
                </button>
              } @else {
                <div class="text-center text-xs font-bold text-slate-500 mb-2">
                  How well did you know this? Rate your confidence (keys 1–5):
                </div>
                <div class="grid grid-cols-5 gap-1.5 sm:gap-3">
                  @for (lvl of confidenceLevels; track lvl) {
                    <button
                      type="button"
                      (click)="rate(lvl)"
                      [disabled]="submitting()"
                      class="group min-h-[52px] py-2 sm:py-3 px-1 sm:px-2 rounded-xl text-white font-extrabold transition transform hover:-translate-y-0.5 active:scale-95 shadow-sm disabled:opacity-60 flex flex-col items-center justify-center"
                      [style.backgroundColor]="confidenceMeta[lvl].color"
                    >
                      <span class="text-lg sm:text-xl leading-none">{{ lvl }}</span>
                      <span class="hidden sm:block text-[11px] font-semibold opacity-95 mt-1 truncate max-w-full">
                        {{ confidenceMeta[lvl].label }}
                      </span>
                      <span class="sm:hidden text-[9px] font-bold opacity-95 mt-0.5 leading-tight">
                        {{ lvl === 1 ? 'None' : lvl === 2 ? 'Low' : lvl === 3 ? 'Mid' : lvl === 4 ? 'Good' : 'Done' }}
                      </span>
                    </button>
                  }
                </div>
              }
            </div>
          </div>
        }
        }
      }
    </div>
  `,
})
export class StudyComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);

  readonly Math = Math;
  readonly confidenceLevels: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];
  readonly confidenceMeta = CONFIDENCE_META;

  readonly loading = signal<boolean>(true);
  readonly submitting = signal<boolean>(false);
  readonly session = signal<StudySessionResponse | null>(null);
  readonly currentIndex = signal<number>(0);
  readonly revealed = signal<boolean>(false);
  readonly finished = signal<boolean>(false);
  readonly liveMastery = signal<number>(0);
  readonly sessionLogs = signal<SessionRatingLog[]>([]);
  readonly floatingDelta = signal<{ text: string; color: string } | null>(null);

  private deckId = 'smart-mix';

  readonly currentCard = computed<StudyCard | null>(() => {
    const sess = this.session();
    if (!sess || this.finished()) return null;
    return sess.cards[this.currentIndex()] ?? null;
  });

  readonly progressPercent = computed(() => {
    const sess = this.session();
    if (!sess || !sess.cards.length) return 0;
    if (this.finished()) return 100;
    return Math.round((this.currentIndex() / sess.cards.length) * 100);
  });

  readonly whatIsItHtml = computed(() => renderFlashcardMarkdown(this.currentCard()?.whatIsIt || ''));
  readonly whyWeUseItHtml = computed(() =>
    renderFlashcardMarkdown(this.currentCard()?.whyWeUseIt || ''),
  );
  readonly practiceHtml = computed(() =>
    renderFlashcardMarkdown(this.currentCard()?.practiceMarkdown || ''),
  );

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.deckId = params.get('deckId') || 'smart-mix';
      this.loadSession();
    });
  }

  loadSession(): void {
    this.loading.set(true);
    this.finished.set(false);
    this.currentIndex.set(0);
    this.revealed.set(false);
    this.sessionLogs.set([]);

    this.api.getStudySession(this.deckId, 15).subscribe({
      next: (data) => {
        this.session.set(data);
        this.liveMastery.set(data.masteryPercent);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  reveal(): void {
    if (!this.revealed() && !this.finished()) {
      this.revealed.set(true);
    }
  }

  rate(confidence: 1 | 2 | 3 | 4 | 5): void {
    const card = this.currentCard();
    const sess = this.session();
    if (!card || !sess || this.submitting()) return;

    this.submitting.set(true);
    this.api.rateCard(card.id, card.deckId, confidence).subscribe({
      next: (res) => {
        this.liveMastery.set(res.summary.overallMasteryPercent);
        this.sessionLogs.update((logs) => [
          ...logs,
          { cardId: card.id, question: card.question, confidence, delta: res.delta },
        ]);

        // Show Brainscape-style "+N" feedback badge
        const badgeText =
          res.delta > 0
            ? `+${res.delta} Confidence!`
            : res.delta === 0
              ? `Level ${confidence}/5`
              : `${res.delta} Review Soon`;
        this.floatingDelta.set({
          text: badgeText,
          color: CONFIDENCE_META[confidence].color,
        });
        setTimeout(() => this.floatingDelta.set(null), 1100);

        const nextIdx = this.currentIndex() + 1;
        if (nextIdx >= sess.cards.length) {
          this.finished.set(true);
        } else {
          this.currentIndex.set(nextIdx);
          this.revealed.set(false);
        }
        this.submitting.set(false);
      },
      error: () => {
        this.submitting.set(false);
      },
    });
  }

  restartSession(): void {
    this.loadSession();
  }

  roundCountFor(level: 1 | 2 | 3 | 4 | 5): number {
    return this.sessionLogs().filter((l) => l.confidence === level).length;
  }

  cardConfidenceColor(level: 0 | 1 | 2 | 3 | 4 | 5): string {
    if (level === 0) return '#CBD5E1';
    return CONFIDENCE_META[level].color;
  }

  cardBadgeBg(level: 0 | 1 | 2 | 3 | 4 | 5): string {
    if (level === 0) return '#F1F5F9';
    return CONFIDENCE_META[level].bg;
  }

  cardBadgeText(level: 0 | 1 | 2 | 3 | 4 | 5): string {
    if (level === 0) return '#475569';
    return CONFIDENCE_META[level].text;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.loading() || this.finished()) return;
    if (event.code === 'Space' && !this.revealed()) {
      event.preventDefault();
      this.reveal();
      return;
    }
    if (this.revealed() && ['1', '2', '3', '4', '5'].includes(event.key)) {
      event.preventDefault();
      this.rate(Number(event.key) as 1 | 2 | 3 | 4 | 5);
    }
  }
}

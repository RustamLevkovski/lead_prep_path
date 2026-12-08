import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ApiService } from '../../core/api.service';
import {
  QuizDifficulty,
  QuizMetaResponse,
  QuizStartResponse,
  QuizSubmitResponse,
} from '../../core/models';

type QuizViewState = 'lobby' | 'active' | 'results';

@Component({
  selector: 'app-quiz',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <!-- ==================== 1. LOBBY / ASSESSMENT PICKER ==================== -->
      @if (view() === 'lobby') {
        @if (loading()) {
          <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
            <div class="w-10 h-10 border-4 border-[#00A8E8] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p class="text-sm font-semibold text-slate-500">Loading 400-question assessment bank...</p>
          </div>
        } @else {
          @if (meta(); as data) {
            <div class="mb-6">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <span class="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#00A8E8] text-xs font-bold uppercase tracking-wider">
                  Single-Choice Assessment
                </span>
                <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                  {{ data.totalQuestions }} Questions
                </span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  {{ data.counts.plain }} Plain
                </span>
                <span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold">
                  {{ data.counts.medium }} Medium
                </span>
                <span class="px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[11px] font-bold">
                  {{ data.counts.hard }} Hard
                </span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold text-[#1A2B49] tracking-tight">
                EPAM Lead (L4) Mock Assessments
              </h1>
              <p class="text-sm text-slate-600 mt-1">
                Choose a <strong>Short (20 Q)</strong> readiness check or a <strong>Full (50 Q)</strong> committee simulation drawn proportionally from the 400-question bank.
              </p>
            </div>

            <!-- Two Assessment Mode Cards -->
            <div class="grid md:grid-cols-2 gap-5 mb-8">
              <!-- Short Assessment (20 Q) -->
              <article class="bg-white rounded-2xl border-2 border-slate-200 hover:border-[#00A8E8] shadow-sm transition p-6 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <span class="px-3 py-1 rounded-lg bg-sky-50 text-[#00A8E8] text-xs font-extrabold uppercase tracking-wider">
                      Short Assessment
                    </span>
                    <span class="text-xs font-mono font-bold text-slate-500">20 Q · 15 min</span>
                  </div>
                  <h2 class="text-xl font-extrabold text-[#1A2B49]">Quick Readiness Check</h2>
                  <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Balanced draw of <strong>5 Plain</strong>, <strong>5 Medium</strong>, and <strong>10 Hard</strong> single-choice questions. Focus on all 10 domains or target a single domain.
                  </p>

                  <div class="mt-4">
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Domain Scope
                    </label>
                    <select
                      [value]="selectedDeckId()"
                      (change)="selectedDeckId.set($any($event.target).value)"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
                    >
                      <option value="all">All 10 Domains (Recommended Mix)</option>
                      @for (d of data.decks; track d.id) {
                        <option [value]="d.id">{{ d.title }} ({{ d.count }} Q)</option>
                      }
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  (click)="startAssessment('short')"
                  [disabled]="starting()"
                  class="mt-6 w-full py-3.5 px-5 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-sm shadow-sm transition disabled:opacity-60"
                >
                  {{ starting() ? 'Generating Quiz...' : 'Start Short Assessment (20 Q)' }}
                </button>
              </article>

              <!-- Full Assessment (50 Q) -->
              <article class="bg-[#1A2B49] text-white rounded-2xl border-2 border-[#1A2B49] shadow-md p-6 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <span class="px-3 py-1 rounded-lg bg-[#00A8E8]/20 text-[#00A8E8] text-xs font-extrabold uppercase tracking-wider">
                      Full L4 Simulation
                    </span>
                    <span class="text-xs font-mono font-bold text-slate-300">50 Q · 40 min</span>
                  </div>
                  <h2 class="text-xl font-extrabold text-white">Full Assessment Committee Mock</h2>
                  <p class="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    Comprehensive 50-question simulation across all 10 Lead domains:
                    <strong class="text-white">12 Plain</strong>,
                    <strong class="text-white">13 Medium</strong>, and
                    <strong class="text-white">25 Hard</strong> Lead-level scenarios. Pass benchmark: <strong class="text-[#68D391]">80%+</strong>.
                  </p>

                  <div class="mt-5 grid grid-cols-3 gap-2 text-center">
                    <div class="rounded-xl bg-white/10 p-2.5">
                      <div class="text-lg font-extrabold text-[#68D391]">12</div>
                      <div class="text-[10px] uppercase font-bold text-slate-300">Plain</div>
                    </div>
                    <div class="rounded-xl bg-white/10 p-2.5">
                      <div class="text-lg font-extrabold text-[#ECC94B]">13</div>
                      <div class="text-[10px] uppercase font-bold text-slate-300">Medium</div>
                    </div>
                    <div class="rounded-xl bg-white/10 p-2.5">
                      <div class="text-lg font-extrabold text-[#FC8181]">25</div>
                      <div class="text-[10px] uppercase font-bold text-slate-300">Hard</div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  (click)="startAssessment('full')"
                  [disabled]="starting()"
                  class="mt-6 w-full py-3.5 px-5 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-sm shadow-sm transition disabled:opacity-60"
                >
                  {{ starting() ? 'Generating Quiz...' : 'Start Full Assessment (50 Q)' }}
                </button>
              </article>
            </div>

            <!-- Recent Assessment History (Firestore) -->
            @if (data.history.length > 0) {
              <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 class="text-sm font-extrabold text-[#1A2B49]">Recent Quiz Attempts (Cloud Firestore)</h3>
                  <span class="text-xs font-semibold text-slate-400">{{ data.history.length }} saved</span>
                </div>
                <div class="divide-y divide-slate-100">
                  @for (attempt of data.history.slice(0, 8); track attempt.id) {
                    <div class="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div class="flex items-center gap-3">
                        <span
                          class="px-2.5 py-1 rounded-lg font-extrabold"
                          [class.bg-emerald-100]="attempt.passed"
                          [class.text-emerald-800]="attempt.passed"
                          [class.bg-amber-100]="!attempt.passed"
                          [class.text-amber-800]="!attempt.passed"
                        >
                          {{ attempt.scorePercent }}%
                        </span>
                        <div>
                          <div class="font-bold text-[#1A2B49]">
                            {{ attempt.mode === 'full' ? 'Full Assessment (50 Q)' : 'Short Assessment (20 Q)' }}
                            · {{ attempt.correctCount }}/{{ attempt.totalQuestions }} correct
                          </div>
                          <div class="text-[11px] text-slate-500">
                            Plain {{ attempt.byDifficulty.plain.correct }}/{{ attempt.byDifficulty.plain.total }} ·
                            Medium {{ attempt.byDifficulty.medium.correct }}/{{ attempt.byDifficulty.medium.total }} ·
                            Hard {{ attempt.byDifficulty.hard.correct }}/{{ attempt.byDifficulty.hard.total }}
                          </div>
                        </div>
                      </div>
                      <span class="font-mono text-[11px] text-slate-400">
                        {{ formatTime(attempt.durationSeconds) }}
                      </span>
                    </div>
                  }
                </div>
              </section>
            }
          }
        }
      }

      <!-- ==================== 2. ACTIVE ASSESSMENT ==================== -->
      @if (view() === 'active') {
        @if (activeSession(); as sess) {
          <!-- Sticky Quiz Header -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-5">
            <div class="flex items-center justify-between gap-3 mb-2.5">
              <div>
                <div class="text-xs font-extrabold uppercase tracking-wider text-[#00A8E8]">
                  {{ sess.mode === 'full' ? 'Full Assessment (50 Q)' : 'Short Assessment (20 Q)' }}
                </div>
                <div class="text-sm font-extrabold text-[#1A2B49]">
                  Question {{ currentIdx() + 1 }} of {{ sess.totalQuestions }}
                  <span class="text-slate-400 font-semibold">· {{ answeredCount() }} answered</span>
                </div>
              </div>

              <div class="flex items-center gap-2.5">
                <span
                  class="px-3 py-1 rounded-lg font-mono text-xs font-extrabold"
                  [class.bg-red-100]="secondsLeft() < 120"
                  [class.text-red-700]="secondsLeft() < 120"
                  [class.bg-slate-100]="secondsLeft() >= 120"
                  [class.text-[#1A2B49]]="secondsLeft() >= 120"
                >
                  {{ formatTime(secondsLeft()) }}
                </span>
                <button
                  type="button"
                  (click)="exitToLobby()"
                  class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold"
                >
                  Exit
                </button>
              </div>
            </div>

            <div class="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                class="h-full bg-[#00A8E8] transition-all duration-300"
                [style.width.%]="(answeredCount() / sess.totalQuestions) * 100"
              ></div>
            </div>
          </div>

          <!-- Active Question Card -->
          @if (currentQuestion(); as q) {
            <div class="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden mb-5">
              <div
                class="h-1.5 w-full"
                [class.bg-[#2F855A]]="q.difficulty === 'plain'"
                [class.bg-[#ED8936]]="q.difficulty === 'medium'"
                [class.bg-[#E53E3E]]="q.difficulty === 'hard'"
              ></div>

              <div class="p-5 sm:p-8">
                <div class="flex flex-wrap items-center gap-2 mb-4">
                  <span
                    class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider"
                    [class]="difficultyBadgeClass(q.difficulty)"
                  >
                    {{ q.difficulty }}
                  </span>
                  <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                    {{ q.deckTitle }}
                  </span>
                </div>

                <h2 class="text-lg sm:text-xl font-extrabold text-[#1A2B49] leading-snug mb-6">
                  {{ q.question }}
                </h2>

                <!-- 4 Single-Choice Options -->
                <div class="space-y-3">
                  @for (opt of q.options; track $index) {
                    <button
                      type="button"
                      (click)="selectOption(q.id, $index)"
                      class="w-full text-left p-4 rounded-xl border-2 transition flex items-start gap-3.5"
                      [class.border-[#00A8E8]]="selectedFor(q.id) === $index"
                      [class.bg-sky-50]="selectedFor(q.id) === $index"
                      [class.border-slate-200]="selectedFor(q.id) !== $index"
                      [class.hover:border-slate-300]="selectedFor(q.id) !== $index"
                      [class.bg-white]="selectedFor(q.id) !== $index"
                    >
                      <span
                        class="w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 transition"
                        [class.bg-[#00A8E8]]="selectedFor(q.id) === $index"
                        [class.text-white]="selectedFor(q.id) === $index"
                        [class.bg-slate-100]="selectedFor(q.id) !== $index"
                        [class.text-slate-600]="selectedFor(q.id) !== $index"
                      >
                        {{ optionLetter($index) }}
                      </span>
                      <span class="text-sm font-medium text-slate-800 leading-relaxed pt-0.5">
                        {{ opt }}
                      </span>
                    </button>
                  }
                </div>
              </div>
            </div>
          }

          <!-- Question Navigator Grid -->
          <div class="bg-white rounded-2xl border border-slate-200 p-4 mb-24 sm:mb-6">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Question Navigator
            </div>
            <div class="flex flex-wrap gap-1.5">
              @for (item of sess.questions; track item.id; let i = $index) {
                <button
                  type="button"
                  (click)="currentIdx.set(i)"
                  class="w-8 h-8 rounded-lg text-xs font-extrabold transition border"
                  [class.bg-[#1A2B49]]="i === currentIdx()"
                  [class.text-white]="i === currentIdx()"
                  [class.border-[#1A2B49]]="i === currentIdx()"
                  [class.bg-sky-100]="i !== currentIdx() && selectedFor(item.id) !== -1"
                  [class.text-[#0077A8]]="i !== currentIdx() && selectedFor(item.id) !== -1"
                  [class.border-sky-200]="i !== currentIdx() && selectedFor(item.id) !== -1"
                  [class.bg-slate-50]="i !== currentIdx() && selectedFor(item.id) === -1"
                  [class.text-slate-500]="i !== currentIdx() && selectedFor(item.id) === -1"
                  [class.border-slate-200]="i !== currentIdx() && selectedFor(item.id) === -1"
                >
                  {{ i + 1 }}
                </button>
              }
            </div>
          </div>

          <!-- Action Bar -->
          <div class="fixed sm:static bottom-0 inset-x-0 z-30 bg-white sm:bg-transparent border-t sm:border-0 border-slate-200 px-4 sm:px-0 py-3 sm:py-0 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-0 flex items-center justify-between gap-3">
            <button
              type="button"
              (click)="prev()"
              [disabled]="currentIdx() === 0"
              class="px-5 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs sm:text-sm disabled:opacity-40 transition"
            >
              Previous
            </button>

            <div class="flex items-center gap-2.5">
              @if (currentIdx() < sess.totalQuestions - 1) {
                <button
                  type="button"
                  (click)="next()"
                  class="px-6 py-3 rounded-xl bg-[#1A2B49] hover:bg-[#122038] text-white font-extrabold text-xs sm:text-sm transition"
                >
                  Next Question
                </button>
              }
              <button
                type="button"
                (click)="submitAssessment()"
                [disabled]="submitting()"
                class="px-6 py-3 rounded-xl bg-[#2F855A] hover:bg-[#276749] text-white font-extrabold text-xs sm:text-sm shadow-sm transition disabled:opacity-60"
              >
                {{ submitting() ? 'Grading...' : 'Submit Assessment' }}
              </button>
            </div>
          </div>
        }
      }

      <!-- ==================== 3. RESULTS & REVIEW ==================== -->
      @if (view() === 'results') {
        @if (results(); as res) {
          <section class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 mb-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <span
                  class="inline-block px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-2"
                  [class.bg-emerald-100]="res.summary.passed"
                  [class.text-emerald-800]="res.summary.passed"
                  [class.bg-amber-100]="!res.summary.passed"
                  [class.text-amber-800]="!res.summary.passed"
                >
                  {{ res.summary.passed ? 'EPAM L4 Ready (Passed >= 80%)' : 'Keep Practicing (< 80%)' }}
                </span>
                <h1 class="text-3xl font-extrabold text-[#1A2B49]">
                  Score: {{ res.summary.scorePercent }}%
                  <span class="text-lg font-bold text-slate-400">
                    ({{ res.summary.correctCount }} / {{ res.summary.totalQuestions }})
                  </span>
                </h1>
                <p class="text-xs text-slate-500 mt-1">
                  Completed in {{ formatTime(res.summary.durationSeconds) }}
                  @if (res.syncedToFirestore) {
                    · <span class="text-emerald-700 font-semibold">Saved to Cloud Firestore</span>
                  }
                </p>
              </div>

              <div class="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  (click)="startAssessment(res.summary.mode)"
                  class="px-5 py-2.5 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-xs transition"
                >
                  Retake {{ res.summary.mode === 'full' ? 'Full (50 Q)' : 'Short (20 Q)' }}
                </button>
                <button
                  type="button"
                  (click)="exitToLobby()"
                  class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
                >
                  Back to Quiz Lobby
                </button>
              </div>
            </div>

            <!-- Difficulty Breakdown -->
            <div class="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100">
              <div class="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
                <div class="text-xs font-bold uppercase text-emerald-700">Plain</div>
                <div class="text-2xl font-extrabold text-emerald-900 mt-1">
                  {{ res.summary.byDifficulty.plain.correct }}/{{ res.summary.byDifficulty.plain.total }}
                </div>
              </div>
              <div class="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center">
                <div class="text-xs font-bold uppercase text-amber-700">Medium</div>
                <div class="text-2xl font-extrabold text-amber-900 mt-1">
                  {{ res.summary.byDifficulty.medium.correct }}/{{ res.summary.byDifficulty.medium.total }}
                </div>
              </div>
              <div class="rounded-xl bg-red-50 border border-red-200 p-4 text-center">
                <div class="text-xs font-bold uppercase text-red-700">Hard</div>
                <div class="text-2xl font-extrabold text-red-900 mt-1">
                  {{ res.summary.byDifficulty.hard.correct }}/{{ res.summary.byDifficulty.hard.total }}
                </div>
              </div>
            </div>
          </section>

          <!-- Question-by-Question Review -->
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-extrabold text-[#1A2B49]">Answer Review</h2>
            <div class="flex gap-2">
              <button
                type="button"
                (click)="onlyIncorrect.set(false)"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition"
                [class.bg-[#1A2B49]]="!onlyIncorrect()"
                [class.text-white]="!onlyIncorrect()"
                [class.bg-white]="onlyIncorrect()"
                [class.text-slate-600]="onlyIncorrect()"
              >
                All ({{ res.review.length }})
              </button>
              <button
                type="button"
                (click)="onlyIncorrect.set(true)"
                class="px-3 py-1.5 rounded-lg text-xs font-bold transition"
                [class.bg-red-600]="onlyIncorrect()"
                [class.text-white]="onlyIncorrect()"
                [class.bg-white]="!onlyIncorrect()"
                [class.text-slate-600]="!onlyIncorrect()"
              >
                Incorrect ({{ incorrectCount() }})
              </button>
            </div>
          </div>

          <div class="space-y-4">
            @for (item of filteredReview(); track item.id; let idx = $index) {
              <article
                class="bg-white rounded-2xl border p-5 shadow-sm"
                [class.border-emerald-200]="item.isCorrect"
                [class.border-red-200]="!item.isCorrect"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div class="flex items-center gap-2">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
                      [class]="difficultyBadgeClass(item.difficulty)"
                    >
                      {{ item.difficulty }}
                    </span>
                    <span class="text-xs font-semibold text-slate-400">{{ item.deckTitle }}</span>
                  </div>
                  <span
                    class="text-xs font-extrabold"
                    [class.text-emerald-700]="item.isCorrect"
                    [class.text-red-600]="!item.isCorrect"
                  >
                    {{ item.isCorrect ? '✓ Correct' : '✕ Incorrect' }}
                  </span>
                </div>

                <h3 class="text-sm sm:text-base font-extrabold text-[#1A2B49] mb-3">
                  {{ item.question }}
                </h3>

                <div class="space-y-1.5 text-xs mb-3">
                  @for (opt of item.options; track $index) {
                    <div
                      class="px-3.5 py-2 rounded-lg border flex items-center gap-2"
                      [class.bg-emerald-50]="$index === item.correctIndex"
                      [class.border-emerald-300]="$index === item.correctIndex"
                      [class.text-emerald-900]="$index === item.correctIndex"
                      [class.font-bold]="$index === item.correctIndex"
                      [class.bg-red-50]="$index === item.selectedIndex && !item.isCorrect"
                      [class.border-red-300]="$index === item.selectedIndex && !item.isCorrect"
                      [class.text-red-800]="$index === item.selectedIndex && !item.isCorrect"
                      [class.border-slate-100]="$index !== item.correctIndex && !($index === item.selectedIndex && !item.isCorrect)"
                      [class.text-slate-600]="$index !== item.correctIndex && !($index === item.selectedIndex && !item.isCorrect)"
                    >
                      <span class="font-mono font-bold">{{ optionLetter($index) }}.</span>
                      <span>{{ opt }}</span>
                    </div>
                  }
                </div>

                <div class="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
                  <strong class="text-[#1A2B49]">Explanation:</strong> {{ item.explanation }}
                </div>
              </article>
            }
          </div>
        }
      }
    </div>
  `,
})
export class QuizComponent implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);

  readonly view = signal<QuizViewState>('lobby');
  readonly loading = signal<boolean>(true);
  readonly starting = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);
  readonly meta = signal<QuizMetaResponse | null>(null);
  readonly selectedDeckId = signal<string>('all');

  readonly activeSession = signal<QuizStartResponse | null>(null);
  readonly currentIdx = signal<number>(0);
  readonly answers = signal<Record<string, number>>({});
  readonly secondsLeft = signal<number>(0);
  readonly elapsedSeconds = signal<number>(0);

  readonly results = signal<QuizSubmitResponse | null>(null);
  readonly onlyIncorrect = signal<boolean>(false);

  private timerHandle: ReturnType<typeof setInterval> | null = null;

  readonly currentQuestion = computed(() => {
    const sess = this.activeSession();
    if (!sess) return null;
    return sess.questions[this.currentIdx()] ?? null;
  });

  readonly answeredCount = computed(() => Object.keys(this.answers()).length);

  readonly incorrectCount = computed(
    () => (this.results()?.review ?? []).filter((r) => !r.isCorrect).length,
  );

  readonly filteredReview = computed(() => {
    const list = this.results()?.review ?? [];
    return this.onlyIncorrect() ? list.filter((r) => !r.isCorrect) : list;
  });

  ngOnInit(): void {
    this.loadMeta();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  loadMeta(): void {
    this.loading.set(true);
    this.api.getQuizMeta().subscribe({
      next: (data) => {
        this.meta.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  startAssessment(mode: 'short' | 'full'): void {
    this.starting.set(true);
    const deckId = mode === 'short' ? this.selectedDeckId() : 'all';
    this.api.startQuiz(mode, deckId).subscribe({
      next: (session) => {
        this.activeSession.set(session);
        this.currentIdx.set(0);
        this.answers.set({});
        this.results.set(null);
        this.onlyIncorrect.set(false);
        this.elapsedSeconds.set(0);
        this.secondsLeft.set(session.recommendedMinutes * 60);
        this.starting.set(false);
        this.view.set('active');
        this.startTimer();
      },
      error: () => this.starting.set(false),
    });
  }

  selectOption(questionId: string, optionIndex: number): void {
    this.answers.update((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  selectedFor(questionId: string): number {
    const val = this.answers()[questionId];
    return typeof val === 'number' ? val : -1;
  }

  prev(): void {
    if (this.currentIdx() > 0) {
      this.currentIdx.update((i) => i - 1);
    }
  }

  next(): void {
    const sess = this.activeSession();
    if (sess && this.currentIdx() < sess.totalQuestions - 1) {
      this.currentIdx.update((i) => i + 1);
    }
  }

  submitAssessment(): void {
    const sess = this.activeSession();
    if (!sess || this.submitting()) return;

    this.clearTimer();
    this.submitting.set(true);

    const ansMap = this.answers();
    const payload = {
      mode: sess.mode,
      deckId: sess.deckId,
      durationSeconds: this.elapsedSeconds(),
      answers: sess.questions.map((q) => ({
        questionId: q.id,
        selectedIndex: typeof ansMap[q.id] === 'number' ? ansMap[q.id] : -1,
      })),
    };

    this.api.submitQuiz(payload).subscribe({
      next: (res) => {
        this.results.set(res);
        this.submitting.set(false);
        this.view.set('results');
      },
      error: () => this.submitting.set(false),
    });
  }

  exitToLobby(): void {
    this.clearTimer();
    this.view.set('lobby');
    this.loadMeta();
  }

  optionLetter(idx: number): string {
    return ['A', 'B', 'C', 'D'][idx] || '?';
  }

  difficultyBadgeClass(diff: QuizDifficulty): string {
    if (diff === 'plain') return 'bg-emerald-100 text-emerald-800';
    if (diff === 'medium') return 'bg-amber-100 text-amber-800';
    return 'bg-red-100 text-red-800';
  }

  formatTime(totalSec: number): string {
    const s = Math.max(0, Math.floor(totalSec));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  private startTimer(): void {
    this.clearTimer();
    this.timerHandle = setInterval(() => {
      this.elapsedSeconds.update((e) => e + 1);
      const nextLeft = this.secondsLeft() - 1;
      if (nextLeft <= 0) {
        this.secondsLeft.set(0);
        this.submitAssessment();
      } else {
        this.secondsLeft.set(nextLeft);
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timerHandle) {
      clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }
}

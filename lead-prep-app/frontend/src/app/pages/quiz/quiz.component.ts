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

interface CheckedFeedback {
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
}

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
            <div class="mb-5">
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
                Choose a <strong>Short (20 Q)</strong> readiness check or a <strong>Full (50 Q)</strong> committee simulation.
              </p>
            </div>

            <!-- Show Correct Answer After Each Question Toggle -->
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6 flex items-center justify-between gap-4">
              <div>
                <div class="text-sm font-extrabold text-[#1A2B49]">
                  Show correct answer after each question
                </div>
                <div class="text-xs text-slate-500 mt-0.5">
                  {{
                    showCorrectAfter()
                      ? 'ON — After clicking Submit Answer, see immediately if you were right + explanation.'
                      : 'OFF — Exam mode: answers are hidden until you submit the entire assessment.'
                  }}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                [attr.aria-checked]="showCorrectAfter()"
                (click)="showCorrectAfter.set(!showCorrectAfter())"
                class="relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200"
                [class.bg-[#00A8E8]]="showCorrectAfter()"
                [class.bg-slate-300]="!showCorrectAfter()"
                style="width: 52px;"
              >
                <span
                  class="pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200"
                  [class.translate-x-6]="showCorrectAfter()"
                  [class.translate-x-0]="!showCorrectAfter()"
                ></span>
              </button>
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
                    Balanced draw of <strong>5 Plain</strong>, <strong>5 Medium</strong>, and <strong>10 Hard</strong> single-choice questions.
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
                    Comprehensive 50-question simulation across all domains:
                    <strong class="text-white">12 Plain</strong>,
                    <strong class="text-white">13 Medium</strong>, and
                    <strong class="text-white">25 Hard</strong> scenarios. Pass benchmark: <strong class="text-[#68D391]">80%+</strong>.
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
                  <h3 class="text-sm font-extrabold text-[#1A2B49]">Recent Quiz Attempts</h3>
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
          <!-- Quiz Header -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-4">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div>
                <div class="text-xs font-extrabold uppercase tracking-wider text-[#00A8E8]">
                  {{ sess.mode === 'full' ? 'Full Assessment (50 Q)' : 'Short Assessment (20 Q)' }}
                </div>
                <div class="text-sm font-extrabold text-[#1A2B49]">
                  Question {{ currentIdx() + 1 }} of {{ sess.totalQuestions }}
                  <span class="text-slate-400 font-semibold">· {{ submittedCount() }} submitted</span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="showCorrectAfter.set(!showCorrectAfter())"
                  class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition"
                  [class.bg-sky-50]="showCorrectAfter()"
                  [class.border-sky-300]="showCorrectAfter()"
                  [class.text-[#0369A1]]="showCorrectAfter()"
                  [class.bg-slate-50]="!showCorrectAfter()"
                  [class.border-slate-200]="!showCorrectAfter()"
                  [class.text-slate-500]="!showCorrectAfter()"
                >
                  Show Answer: {{ showCorrectAfter() ? 'ON' : 'OFF' }}
                </button>
                <span
                  class="px-3 py-1.5 rounded-lg font-mono text-xs font-extrabold"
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
                  class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold"
                >
                  Exit
                </button>
              </div>
            </div>

            <div class="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                class="h-full bg-[#00A8E8] transition-all duration-300"
                [style.width.%]="(submittedCount() / sess.totalQuestions) * 100"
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

              <div class="p-4 sm:p-7">
                <div class="flex flex-wrap items-center gap-2 mb-3.5">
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

                <h2 class="text-base sm:text-xl font-extrabold text-[#1A2B49] leading-snug mb-5">
                  {{ q.question }}
                </h2>

                <!-- 4 Single-Choice Options -->
                <div class="space-y-2.5">
                  @for (opt of q.options; track $index) {
                    <button
                      type="button"
                      (click)="selectDraftOption(q.id, $index)"
                      [disabled]="isChecked(q.id)"
                      class="w-full min-h-[52px] text-left p-3.5 sm:p-4 rounded-xl border-2 transition flex items-start gap-3"
                      [class]="optionCardClass(q.id, $index)"
                    >
                      <span
                        class="w-7 h-7 rounded-lg font-extrabold text-xs flex items-center justify-center shrink-0 transition"
                        [class]="optionBadgeClass(q.id, $index)"
                      >
                        {{ optionLetter($index) }}
                      </span>
                      <span class="text-sm font-medium text-slate-800 leading-relaxed pt-0.5">
                        {{ opt }}
                      </span>
                    </button>
                  }
                </div>

                <!-- Submit Answer Button directly below the 4 options -->
                <div class="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  @if (!isSubmitted(q.id)) {
                    <button
                      type="button"
                      (click)="submitCurrentAnswer()"
                      [disabled]="draftFor(q.id) === -1 || checkingAnswer()"
                      class="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-sm shadow-sm transition disabled:opacity-40"
                    >
                      {{ checkingAnswer() ? 'Checking...' : 'Submit Answer' }}
                    </button>
                  } @else {
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-xs font-extrabold text-slate-500">
                        Answer submitted
                      </span>
                      @if (currentIdx() < sess.totalQuestions - 1) {
                        <button
                          type="button"
                          (click)="next()"
                          class="px-5 py-2.5 rounded-xl bg-[#1A2B49] hover:bg-[#122038] text-white font-extrabold text-xs transition"
                        >
                          Next Question →
                        </button>
                      }
                    </div>
                  }

                  <button
                    type="button"
                    (click)="skipCurrent()"
                    class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 font-bold text-xs transition"
                  >
                    Skip Question
                  </button>
                </div>

                <!-- Instant Feedback Box (when Show Answer is ON and question was checked) -->
                @if (feedbackFor(q.id); as fb) {
                  <div
                    class="mt-4 rounded-xl border p-4 text-sm"
                    [class.bg-emerald-50]="fb.isCorrect"
                    [class.border-emerald-300]="fb.isCorrect"
                    [class.bg-red-50]="!fb.isCorrect"
                    [class.border-red-300]="!fb.isCorrect"
                  >
                    <div
                      class="font-extrabold text-xs uppercase tracking-wider mb-1"
                      [class.text-emerald-800]="fb.isCorrect"
                      [class.text-red-800]="!fb.isCorrect"
                    >
                      {{ fb.isCorrect ? '✓ Correct Answer!' : '✕ Incorrect — Correct Option is ' + optionLetter(fb.correctIndex) }}
                    </div>
                    <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {{ fb.explanation }}
                    </p>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Expanded Question Navigator (always expanded, finger-friendly grid) -->
          <div class="bg-white rounded-2xl border border-slate-200 p-4 mb-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span class="text-xs font-extrabold uppercase tracking-wider text-[#1A2B49]">
                Question Navigator ({{ sess.totalQuestions }})
              </span>
              <div class="flex flex-wrap items-center gap-2.5 text-[10px] font-bold text-slate-500">
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded bg-sky-200 inline-block"></i>Answered ({{ submittedCount() }})</span>
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded bg-amber-200 inline-block"></i>Skipped ({{ skippedCount() }})</span>
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded bg-slate-200 inline-block"></i>Left ({{ unansweredCount() }})</span>
              </div>
            </div>
            <div class="grid grid-cols-5 sm:grid-cols-10 gap-2">
              @for (item of sess.questions; track item.id; let i = $index) {
                <button
                  type="button"
                  (click)="currentIdx.set(i)"
                  class="h-10 rounded-xl text-xs font-extrabold transition border flex items-center justify-center"
                  [class]="navTileClass(item.id, i)"
                >
                  {{ i + 1 }}
                </button>
              }
            </div>
          </div>

          <!-- Assessment Navigation & Finish Bar -->
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              (click)="prev()"
              [disabled]="currentIdx() === 0"
              class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm disabled:opacity-40 transition"
            >
              ← Prev
            </button>

            <div class="flex flex-wrap items-center gap-2">
              @if (currentIdx() < sess.totalQuestions - 1) {
                <button
                  type="button"
                  (click)="next()"
                  class="px-5 py-2.5 rounded-xl bg-[#1A2B49] hover:bg-[#122038] text-white font-extrabold text-xs sm:text-sm transition"
                >
                  Next →
                </button>
              }
              <button
                type="button"
                (click)="requestSubmit()"
                [disabled]="submitting()"
                class="px-5 py-2.5 rounded-xl bg-[#2F855A] hover:bg-[#276749] text-white font-extrabold text-xs sm:text-sm shadow-sm transition disabled:opacity-60"
              >
                {{ submitting() ? 'Grading...' : 'Finish Assessment' }}
              </button>
            </div>
          </div>

          <!-- Incomplete Assessment Confirmation Modal -->
          @if (showIncompleteModal()) {
            <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6">
                <div class="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                  <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                </div>
                <h3 class="text-lg font-extrabold text-[#1A2B49]">Submit Incomplete Assessment?</h3>
                <p class="text-sm text-slate-600 mt-2 leading-relaxed">
                  You have submitted <strong>{{ submittedCount() }} of {{ sess.totalQuestions }}</strong> questions.
                  <strong>{{ unansweredCount() }}</strong> question(s) are still unanswered
                  @if (skippedCount() > 0) {
                    (including <strong>{{ skippedCount() }}</strong> skipped)
                  }
                  and will be graded as incorrect.
                </p>

                <div class="mt-6 flex flex-col sm:flex-row gap-2.5 justify-end">
                  <button
                    type="button"
                    (click)="jumpToFirstUnanswered()"
                    class="px-4 py-2.5 rounded-xl bg-[#1A2B49] hover:bg-[#122038] text-white font-extrabold text-xs transition"
                  >
                    Review Unanswered
                  </button>
                  <button
                    type="button"
                    (click)="confirmIncompleteSubmit()"
                    class="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs transition"
                  >
                    Submit Incomplete Anyway
                  </button>
                </div>
              </div>
            </div>
          }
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
            @for (item of filteredReview(); track item.id) {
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
  readonly checkingAnswer = signal<boolean>(false);
  readonly meta = signal<QuizMetaResponse | null>(null);
  readonly selectedDeckId = signal<string>('all');
  readonly showCorrectAfter = signal<boolean>(true);

  readonly activeSession = signal<QuizStartResponse | null>(null);
  readonly currentIdx = signal<number>(0);
  readonly draftSelections = signal<Record<string, number>>({});
  readonly submittedAnswers = signal<Record<string, number>>({});
  readonly checkedFeedback = signal<Record<string, CheckedFeedback>>({});
  readonly skippedIds = signal<Record<string, boolean>>({});
  readonly showIncompleteModal = signal<boolean>(false);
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

  readonly submittedCount = computed(() => Object.keys(this.submittedAnswers()).length);

  readonly skippedCount = computed(() => {
    const ans = this.submittedAnswers();
    const skipped = this.skippedIds();
    return Object.keys(skipped).filter((id) => skipped[id] && typeof ans[id] !== 'number').length;
  });

  readonly unansweredCount = computed(() => {
    const total = this.activeSession()?.totalQuestions ?? 0;
    return Math.max(0, total - this.submittedCount());
  });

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
        this.draftSelections.set({});
        this.submittedAnswers.set({});
        this.checkedFeedback.set({});
        this.skippedIds.set({});
        this.showIncompleteModal.set(false);
        this.results.set(null);
        this.onlyIncorrect.set(false);
        this.elapsedSeconds.set(0);
        this.secondsLeft.set(session.recommendedMinutes * 60);
        this.starting.set(false);
        this.view.set('active');
        this.startTimer();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: () => this.starting.set(false),
    });
  }

  selectDraftOption(questionId: string, optionIndex: number): void {
    if (this.isChecked(questionId)) return;
    this.draftSelections.update((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  draftFor(questionId: string): number {
    const sub = this.submittedAnswers()[questionId];
    const draft = this.draftSelections()[questionId];
    if (typeof draft === 'number') return draft;
    if (typeof sub === 'number') return sub;
    return -1;
  }

  isSubmitted(questionId: string): boolean {
    return typeof this.submittedAnswers()[questionId] === 'number';
  }

  isChecked(questionId: string): boolean {
    return Boolean(this.checkedFeedback()[questionId]);
  }

  feedbackFor(questionId: string): CheckedFeedback | null {
    return this.checkedFeedback()[questionId] ?? null;
  }

  submitCurrentAnswer(): void {
    const q = this.currentQuestion();
    const sess = this.activeSession();
    if (!q || !sess) return;

    const chosen = this.draftFor(q.id);
    if (chosen === -1) return;

    this.submittedAnswers.update((prev) => ({ ...prev, [q.id]: chosen }));
    if (this.skippedIds()[q.id]) {
      this.skippedIds.update((prev) => {
        const copy = { ...prev };
        delete copy[q.id];
        return copy;
      });
    }

    if (this.showCorrectAfter()) {
      this.checkingAnswer.set(true);
      this.api.checkQuizAnswer(q.id, chosen).subscribe({
        next: (res) => {
          this.checkedFeedback.update((prev) => ({
            ...prev,
            [q.id]: {
              isCorrect: res.isCorrect,
              correctIndex: res.correctIndex,
              explanation: res.explanation,
            },
          }));
          this.checkingAnswer.set(false);
        },
        error: () => this.checkingAnswer.set(false),
      });
    } else if (this.currentIdx() < sess.totalQuestions - 1) {
      this.next();
    }
  }

  skipCurrent(): void {
    const q = this.currentQuestion();
    const sess = this.activeSession();
    if (!q || !sess) return;

    if (!this.isSubmitted(q.id)) {
      this.skippedIds.update((prev) => ({ ...prev, [q.id]: true }));
    }

    const sub = this.submittedAnswers();
    for (let step = 1; step < sess.totalQuestions; step++) {
      const candidateIdx = (this.currentIdx() + step) % sess.totalQuestions;
      const candidate = sess.questions[candidateIdx];
      if (typeof sub[candidate.id] !== 'number') {
        this.currentIdx.set(candidateIdx);
        return;
      }
    }
    if (this.currentIdx() < sess.totalQuestions - 1) {
      this.currentIdx.update((i) => i + 1);
    }
  }

  optionCardClass(questionId: string, idx: number): string {
    const fb = this.feedbackFor(questionId);
    const chosen = this.draftFor(questionId);
    if (fb) {
      if (idx === fb.correctIndex) return 'border-emerald-500 bg-emerald-50';
      if (idx === chosen && !fb.isCorrect) return 'border-red-400 bg-red-50';
      return 'border-slate-200 bg-white opacity-70';
    }
    return chosen === idx
      ? 'border-[#00A8E8] bg-sky-50'
      : 'border-slate-200 hover:border-slate-300 bg-white';
  }

  optionBadgeClass(questionId: string, idx: number): string {
    const fb = this.feedbackFor(questionId);
    const chosen = this.draftFor(questionId);
    if (fb) {
      if (idx === fb.correctIndex) return 'bg-emerald-600 text-white';
      if (idx === chosen && !fb.isCorrect) return 'bg-red-600 text-white';
      return 'bg-slate-100 text-slate-500';
    }
    return chosen === idx ? 'bg-[#00A8E8] text-white' : 'bg-slate-100 text-slate-600';
  }

  navTileClass(questionId: string, index: number): string {
    if (index === this.currentIdx()) {
      return 'bg-[#1A2B49] text-white border-[#1A2B49] shadow-sm';
    }
    const fb = this.feedbackFor(questionId);
    if (fb) {
      return fb.isCorrect
        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
        : 'bg-red-100 text-red-800 border-red-300';
    }
    if (this.isSubmitted(questionId)) {
      return 'bg-sky-100 text-[#0077A8] border-sky-200';
    }
    if (this.skippedIds()[questionId]) {
      return 'bg-amber-100 text-amber-800 border-amber-300';
    }
    return 'bg-slate-50 text-slate-500 border-slate-200';
  }

  requestSubmit(): void {
    if (this.unansweredCount() > 0) {
      this.showIncompleteModal.set(true);
      return;
    }
    this.submitAssessment();
  }

  confirmIncompleteSubmit(): void {
    this.showIncompleteModal.set(false);
    this.submitAssessment();
  }

  jumpToFirstUnanswered(): void {
    this.showIncompleteModal.set(false);
    const sess = this.activeSession();
    if (!sess) return;
    const sub = this.submittedAnswers();
    const idx = sess.questions.findIndex((q) => typeof sub[q.id] !== 'number');
    if (idx !== -1) {
      this.currentIdx.set(idx);
    }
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

    const subMap = this.submittedAnswers();
    const payload = {
      mode: sess.mode,
      deckId: sess.deckId,
      durationSeconds: this.elapsedSeconds(),
      answers: sess.questions.map((q) => ({
        questionId: q.id,
        selectedIndex: typeof subMap[q.id] === 'number' ? subMap[q.id] : -1,
      })),
    };

    this.api.submitQuiz(payload).subscribe({
      next: (res) => {
        this.results.set(res);
        this.submitting.set(false);
        this.view.set('results');
        window.scrollTo({ top: 0, behavior: 'smooth' });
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

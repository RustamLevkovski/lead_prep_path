import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ClassOverview, ConfidenceDistribution, DeckSummary } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      @if (loading()) {
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <div class="w-10 h-10 border-4 border-[#00A8E8] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p class="text-sm font-semibold text-slate-500">Loading your EPAM Lead study decks...</p>
        </div>
      } @else if (error()) {
        <div class="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-700 text-sm font-medium">
          {{ error() }}
        </div>
      } @else {
        @if (overview(); as data) {
        <!-- Breadcrumbs (Brainscape-inspired) -->
        <div class="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-4">
          <span>Classes</span>
          <span>/</span>
          <span class="text-[#1A2B49]">{{ data.classTitle }}</span>
        </div>

        <!-- Class Hero Card (Mobile-First) -->
        <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6 sm:mb-8">
          <div class="p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
            <div class="flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
              <!-- Mobile top row: Ring + Title side-by-side -->
              <div class="flex items-center gap-4 sm:block w-full sm:w-auto">
                <div class="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0">
                  <svg class="w-20 h-20 sm:w-24 sm:h-24 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" stroke="#E2E8F0" stroke-width="10" fill="none" />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      stroke="#00A8E8"
                      stroke-width="10"
                      stroke-linecap="round"
                      fill="none"
                      [attr.stroke-dasharray]="ringCircumference"
                      [attr.stroke-dashoffset]="ringOffset()"
                      class="transition-all duration-500"
                    />
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center">
                    <span class="text-lg sm:text-xl font-extrabold text-[#1A2B49] leading-none">{{ data.overallMasteryPercent }}%</span>
                    <span class="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Mastery</span>
                  </div>
                </div>

                <div class="sm:hidden min-w-0 flex-1">
                  <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-[#00A8E8] mb-1">
                    EPAM L4 Assessment
                  </span>
                  <h1 class="text-xl font-extrabold text-[#1A2B49] tracking-tight leading-tight">
                    {{ data.classTitle }}
                  </h1>
                  <div class="text-[11px] font-semibold text-slate-500 mt-1">
                    {{ data.totalDecks }} Decks · {{ data.totalCards }} Cards
                  </div>
                </div>
              </div>

              <div class="w-full">
                <div class="hidden sm:inline-flex items-center gap-2 mb-1.5">
                  <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-sky-50 text-[#00A8E8]">
                    EPAM L4 Assessment
                  </span>
                  <span class="text-xs font-semibold text-slate-500">
                    {{ data.totalDecks }} Decks · {{ data.totalCards }} Cards · {{ data.totalGlossaryTerms }} Terms
                  </span>
                </div>
                <h1 class="hidden sm:block text-2xl sm:text-3xl font-extrabold text-[#1A2B49] tracking-tight">
                  {{ data.classTitle }}
                </h1>
                <p class="text-xs sm:text-sm text-slate-600 sm:mt-1 max-w-2xl">
                  {{ data.classSubtitle }}
                </p>

                <!-- Mobile-First 2x2 KPI Grid -> Desktop Inline Strip -->
                <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-4 mt-3.5 sm:mt-4 text-xs font-semibold text-slate-600">
                  <div class="flex items-center gap-1.5 bg-slate-50 sm:bg-transparent px-2.5 py-1.5 sm:p-0 rounded-lg">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#2F855A] shrink-0"></span>
                    <span><strong>{{ data.masteredCount }}</strong> Mastered</span>
                  </div>
                  <div class="flex items-center gap-1.5 bg-slate-50 sm:bg-transparent px-2.5 py-1.5 sm:p-0 rounded-lg">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#00A8E8] shrink-0"></span>
                    <span><strong>{{ data.studiedCount }}</strong>/{{ data.totalCards }} Studied</span>
                  </div>
                  <div class="flex items-center gap-1.5 bg-slate-50 sm:bg-transparent px-2.5 py-1.5 sm:p-0 rounded-lg">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#ED8936] shrink-0"></span>
                    <span><strong>{{ data.totalReviews }}</strong> Reviews</span>
                  </div>
                  <div class="flex items-center gap-1.5 bg-slate-50 sm:bg-transparent px-2.5 py-1.5 sm:p-0 rounded-lg">
                    <span class="w-2.5 h-2.5 rounded-full bg-[#6366F1] shrink-0"></span>
                    <span><strong>{{ data.streakDays }}d</strong> Streak</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Primary CTA (full-width thumb buttons on mobile) -->
            <div class="grid grid-cols-2 sm:flex lg:flex-col gap-2.5 shrink-0 w-full lg:w-auto">
              <a
                routerLink="/study/smart-mix"
                class="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-xs sm:text-sm shadow-sm transition"
              >
                <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
                <span>Smart Mix</span>
              </a>
              <a
                routerLink="/glossary"
                class="inline-flex items-center justify-center px-4 sm:px-5 py-3 sm:py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
              >
                Glossary ({{ data.totalGlossaryTerms }})
              </a>
            </div>
          </div>

          <!-- Overall Brainscape 1-5 Confidence Distribution Bar -->
          <div class="px-6 sm:px-8 py-4 bg-slate-50 border-t border-slate-200">
            <div class="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
              <span>Overall Confidence Distribution (1 = Not at all → 5 = Mastered)</span>
              <div class="hidden sm:flex items-center gap-3 text-[11px]">
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded-sm bg-[#2F855A] inline-block"></i>5: {{ data.overallDistribution[5] }}</span>
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded-sm bg-[#68D391] inline-block"></i>4: {{ data.overallDistribution[4] }}</span>
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded-sm bg-[#ECC94B] inline-block"></i>3: {{ data.overallDistribution[3] }}</span>
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded-sm bg-[#ED8936] inline-block"></i>2: {{ data.overallDistribution[2] }}</span>
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded-sm bg-[#E53E3E] inline-block"></i>1: {{ data.overallDistribution[1] }}</span>
                <span class="inline-flex items-center gap-1"><i class="w-2.5 h-2.5 rounded-sm bg-[#CBD5E1] inline-block"></i>New: {{ data.overallDistribution[0] }}</span>
              </div>
            </div>
            <div class="h-3 w-full rounded-full overflow-hidden bg-slate-200 flex">
              @for (seg of distributionSegments(data.overallDistribution, data.totalCards); track seg.level) {
                @if (seg.percent > 0) {
                  <div
                    class="h-full transition-all duration-500"
                    [style.width.%]="seg.percent"
                    [style.backgroundColor]="seg.color"
                    [title]="seg.title"
                  ></div>
                }
              }
            </div>
          </div>
        </section>

        <!-- Decks Section Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 class="text-lg font-extrabold text-[#1A2B49]">
              Decks in this Class ({{ filteredDecks().length }})
            </h2>
            <p class="text-xs text-slate-500">
              Each card uses the EPAM Lead structure: Question → What is it? → Why do we use it? → Interview Answer.
            </p>
          </div>
          <input
            type="search"
            [value]="searchQuery()"
            (input)="searchQuery.set($any($event.target).value)"
            placeholder="Filter decks by topic..."
            class="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
          />
        </div>

        <!-- Brainscape-style Vertical Deck List -->
        <div class="space-y-3">
          @for (deck of filteredDecks(); track deck.id) {
            <article class="bg-white rounded-2xl border border-slate-200 hover:border-[#00A8E8]/60 shadow-sm hover:shadow transition p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div class="flex items-start gap-4 min-w-0 flex-1">
                <!-- Deck Number Badge -->
                <div
                  class="w-11 h-11 rounded-xl font-extrabold text-sm text-white flex items-center justify-center shrink-0 shadow-sm"
                  [style.backgroundColor]="deck.accent"
                >
                  {{ deck.order < 10 ? '0' + deck.order : deck.order }}
                </div>

                <div class="min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="text-base font-extrabold text-[#1A2B49] truncate">
                      {{ deck.title }}
                    </h3>
                    <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-bold">
                      {{ deck.category }}
                    </span>
                  </div>
                  <p class="text-xs text-slate-600 mt-1 line-clamp-2">
                    {{ deck.description }}
                  </p>

                  <!-- Segmented Confidence Bar per Deck -->
                  <div class="mt-3 flex items-center gap-3">
                    <div class="h-2.5 flex-1 max-w-md rounded-full overflow-hidden bg-slate-200 flex">
                      @for (seg of distributionSegments(deck.distribution, deck.cardCount); track seg.level) {
                        @if (seg.percent > 0) {
                          <div
                            class="h-full transition-all duration-500"
                            [style.width.%]="seg.percent"
                            [style.backgroundColor]="seg.color"
                            [title]="seg.title"
                          ></div>
                        }
                      }
                    </div>
                    <span class="text-xs font-extrabold text-[#1A2B49] w-10 text-right">
                      {{ deck.masteryPercent }}%
                    </span>
                  </div>
                </div>
              </div>

              <!-- Deck Meta & Study CTA -->
              <div class="flex items-center justify-between md:justify-end gap-5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                <div class="text-left md:text-right">
                  <div class="text-sm font-extrabold text-[#1A2B49]">{{ deck.cardCount }} Cards</div>
                  <div class="text-[11px] font-semibold text-slate-500">
                    {{ deck.masteredCount }} mastered · {{ deck.studiedCount }} studied
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <a
                    [routerLink]="['/reader', deck.id]"
                    class="inline-flex items-center px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1A2B49] font-bold text-xs transition"
                  >
                    Read
                  </a>
                  <a
                    [routerLink]="['/study', deck.id]"
                    class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-bold text-xs shadow-sm transition"
                  >
                    Study
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </a>
                </div>
              </div>
            </article>
          }
        </div>
        }
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly overview = signal<ClassOverview | null>(null);
  readonly loading = signal<boolean>(true);
  readonly error = signal<string | null>(null);
  readonly searchQuery = signal<string>('');

  readonly ringCircumference = 2 * Math.PI * 42;
  readonly ringOffset = computed(() => {
    const pct = this.overview()?.overallMasteryPercent ?? 0;
    return this.ringCircumference * (1 - pct / 100);
  });

  readonly filteredDecks = computed<DeckSummary[]>(() => {
    const decks = this.overview()?.decks ?? [];
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return decks;
    return decks.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q),
    );
  });

  ngOnInit(): void {
    this.api.getClassOverview().subscribe({
      next: (data) => {
        this.overview.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load decks. Make sure the NestJS backend is running.');
        this.loading.set(false);
      },
    });
  }

  distributionSegments(dist: ConfidenceDistribution, total: number) {
    if (!total) return [];
    const levels: Array<{ level: keyof ConfidenceDistribution; color: string; label: string }> = [
      { level: 5, color: '#2F855A', label: 'Mastered (5)' },
      { level: 4, color: '#68D391', label: 'Almost mastered (4)' },
      { level: 3, color: '#ECC94B', label: 'Getting there (3)' },
      { level: 2, color: '#ED8936', label: 'Partially (2)' },
      { level: 1, color: '#E53E3E', label: 'Not at all (1)' },
      { level: 0, color: '#CBD5E1', label: 'Unseen' },
    ];
    return levels.map((item) => ({
      level: item.level,
      color: item.color,
      percent: (dist[item.level] / total) * 100,
      title: `${item.label}: ${dist[item.level]} cards`,
    }));
  }
}

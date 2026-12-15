import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { renderFlashcardMarkdown } from '../../core/markdown.util';
import { ReaderChapter, ReaderLibraryResponse } from '../../core/models';

@Component({
  selector: 'app-reader',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="ebook-top" class="max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 overflow-x-hidden">
      @if (loading()) {
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <div class="w-10 h-10 border-4 border-[#00A8E8] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p class="text-sm font-semibold text-slate-500">Loading EPAM Lead E-Book library...</p>
        </div>
      } @else {
        @if (library(); as lib) {
          <!-- ==================== TOP EXPANDED FINGER-FRIENDLY NAVIGATION ==================== -->
          <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-5">
            <div class="px-4 py-3.5 bg-slate-50/80 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#00A8E8] text-[11px] font-extrabold uppercase tracking-wider">
                  E-Book Chapters
                </span>
                <span class="text-xs font-bold text-slate-500">
                  {{ lib.totalChapters }} Guides · {{ lib.totalTopics }} Topics
                </span>
              </div>

              <button
                type="button"
                (click)="navExpanded.set(!navExpanded())"
                class="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-extrabold text-[#1A2B49] hover:border-[#00A8E8] transition"
              >
                {{ navExpanded() ? 'Hide Navigation ▲' : 'Show Chapters ▼' }}
              </button>
            </div>

            @if (navExpanded()) {
              <div class="p-3.5 sm:p-4 space-y-3.5">
                <input
                  type="search"
                  [value]="searchQuery()"
                  (input)="searchQuery.set($any($event.target).value)"
                  placeholder="Search chapters or topics..."
                  class="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
                />

                <!-- Large finger-friendly tappable chapter grid -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                  @for (ch of filteredChapters(); track ch.id) {
                    <button
                      type="button"
                      (click)="selectChapter(ch.id)"
                      class="min-h-[48px] text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2.5 transition border"
                      [class.bg-[#1A2B49]]="activeChapterId() === ch.id"
                      [class.text-white]="activeChapterId() === ch.id"
                      [class.border-[#1A2B49]]="activeChapterId() === ch.id"
                      [class.shadow-sm]="activeChapterId() === ch.id"
                      [class.bg-slate-50]="activeChapterId() !== ch.id"
                      [class.text-slate-800]="activeChapterId() !== ch.id"
                      [class.border-slate-200]="activeChapterId() !== ch.id"
                      [class.hover:border-[#00A8E8]]="activeChapterId() !== ch.id"
                    >
                      <span class="flex items-center gap-2.5 min-w-0">
                        <span
                          class="w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 text-white"
                          [style.backgroundColor]="ch.accent"
                        >
                          {{ ch.order }}
                        </span>
                        <span class="leading-snug">{{ ch.title }}</span>
                      </span>
                      <span class="text-[11px] font-mono opacity-75 shrink-0">{{ ch.topics.length }}</span>
                    </button>
                  }
                </div>

                <!-- Finger-friendly Topic Jump Chips for Active Chapter -->
                @if (activeChapter(); as currentCh) {
                  <div class="pt-3 border-t border-slate-100">
                    <div class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                      Jump to Section in Chapter {{ currentCh.order }}
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <button
                        type="button"
                        (click)="jumpToSection(currentCh.id, 'glossary')"
                        class="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition"
                        [class.bg-[#00A8E8]]="activeTopicId() === 'glossary'"
                        [class.text-white]="activeTopicId() === 'glossary'"
                        [class.border-[#00A8E8]]="activeTopicId() === 'glossary'"
                        [class.bg-sky-50]="activeTopicId() !== 'glossary'"
                        [class.text-[#0369A1]]="activeTopicId() !== 'glossary'"
                        [class.border-sky-200]="activeTopicId() !== 'glossary'"
                      >
                        Glossary ({{ currentCh.glossary.length }})
                      </button>
                      @for (t of currentCh.topics; track t.id) {
                        <button
                          type="button"
                          (click)="jumpToSection(currentCh.id, t.id)"
                          class="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition text-left"
                          [class.bg-[#00A8E8]]="activeTopicId() === t.id"
                          [class.text-white]="activeTopicId() === t.id"
                          [class.border-[#00A8E8]]="activeTopicId() === t.id"
                          [class.bg-white]="activeTopicId() !== t.id"
                          [class.text-slate-700]="activeTopicId() !== t.id"
                          [class.border-slate-200]="activeTopicId() !== t.id"
                        >
                          {{ t.order }}. {{ t.title }}
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </section>

          <!-- ==================== MAIN READING PANE ==================== -->
          @if (activeChapter(); as chapter) {
            <article class="max-w-4xl mx-auto min-w-0 w-full space-y-5 sm:space-y-6">
              <!-- Chapter Header Card -->
              <header class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div class="h-2 w-full" [style.backgroundColor]="chapter.accent"></div>
                <div class="p-4 sm:p-8">
                  <div class="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-semibold text-slate-500 mb-2">
                    <span>E-Book</span>
                    <span>/</span>
                    <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                      Chapter {{ chapter.order < 10 ? '0' + chapter.order : chapter.order }}
                    </span>
                    <span>·</span>
                    <span>{{ chapter.category }}</span>
                    <span>·</span>
                    <span>{{ chapter.topics.length }} Topics</span>
                  </div>

                  <h1 class="text-xl sm:text-3xl font-extrabold text-[#1A2B49] tracking-tight break-words">
                    {{ chapter.title }}
                  </h1>
                  <p class="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed break-words">
                    {{ chapter.description }}
                  </p>

                  <!-- Quick Study Actions for this Chapter -->
                  <div class="flex flex-wrap items-center gap-2.5 mt-5 pt-5 border-t border-slate-100">
                    <a
                      [routerLink]="['/study', chapter.id]"
                      class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-xs shadow-sm transition"
                    >
                      Practice FlashCards ({{ chapter.topics.length }})
                    </a>
                    <a
                      routerLink="/quiz"
                      class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1A2B49] font-bold text-xs transition"
                    >
                      Take Quiz Assessment
                    </a>
                  </div>
                </div>
              </header>

              <!-- Glossary Section -->
              @if (chapter.glossary.length > 0) {
                <section
                  id="glossary"
                  class="scroll-mt-24 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-7 min-w-0 overflow-hidden"
                >
                  <div class="flex items-center justify-between gap-2 mb-4">
                    <h2 class="text-lg font-extrabold text-[#1A2B49]">Chapter Glossary</h2>
                    <span class="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#00A8E8] text-[11px] font-bold">
                      {{ chapter.glossary.length }} Terms
                    </span>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-3">
                    @for (g of chapter.glossary; track g.term) {
                      <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                        <div class="text-sm font-extrabold text-[#1A2B49] mb-1">{{ g.term }}</div>
                        <div class="text-xs sm:text-sm text-slate-600 leading-relaxed">{{ g.definition }}</div>
                      </div>
                    }
                  </div>
                </section>
              }

              <!-- Full Topic Sections -->
              @for (topic of chapter.topics; track topic.id) {
                <section
                  [id]="topic.id"
                  class="scroll-mt-24 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-8 space-y-4 sm:space-y-5 min-w-0 overflow-hidden"
                >
                  <div class="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 sm:pb-4">
                    <div class="min-w-0">
                      <span class="text-[11px] font-mono font-bold text-slate-400">
                        {{ chapter.order }}.{{ topic.order }}
                      </span>
                      <h2 class="text-lg sm:text-xl font-extrabold text-[#1A2B49] leading-snug mt-0.5 break-words">
                        {{ topic.title }}
                      </h2>
                    </div>
                  </div>

                  @if (topic.whatIsIt) {
                    <div>
                      <div class="text-xs font-extrabold uppercase tracking-wider text-[#00A8E8] mb-2">
                        What is it?
                      </div>
                      <div class="card-md text-slate-800" [innerHTML]="renderMd(topic.whatIsIt)"></div>
                    </div>
                  }

                  @if (topic.whyWeUseIt) {
                    <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
                      <div class="text-xs font-extrabold uppercase tracking-wider text-indigo-600 mb-2">
                        Why do we use it? (Lead Perspective)
                      </div>
                      <div class="card-md text-slate-800" [innerHTML]="renderMd(topic.whyWeUseIt)"></div>
                    </div>
                  }

                  @if (topic.practiceMarkdown) {
                    <div>
                      <div class="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                        In Practice · Reference Matrix &amp; Architecture
                      </div>
                      <div class="card-md text-slate-800" [innerHTML]="renderMd(topic.practiceMarkdown)"></div>
                    </div>
                  }

                  @if (topic.interviewAnswer) {
                    <div class="rounded-xl bg-[#1A2B49] text-white p-5 border-l-4 border-[#00A8E8]">
                      <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#00A8E8] mb-1.5">
                        EPAM L4 Interview Answer
                      </div>
                      <p class="text-sm leading-relaxed text-slate-100 italic">
                        “{{ topic.interviewAnswer }}”
                      </p>
                    </div>
                  }
                </section>
              }

              <!-- Prev / Next Chapter Footer -->
              <nav class="grid sm:grid-cols-2 gap-3 pt-2">
                @if (prevChapter(); as prev) {
                  <button
                    type="button"
                    (click)="selectChapter(prev.id)"
                    class="text-left bg-white hover:border-[#00A8E8] rounded-2xl border border-slate-200 p-4 shadow-sm transition"
                  >
                    <div class="text-[11px] font-bold uppercase text-slate-400">← Previous Guide</div>
                    <div class="text-sm font-extrabold text-[#1A2B49] mt-0.5 truncate">
                      {{ prev.order }}. {{ prev.title }}
                    </div>
                  </button>
                } @else {
                  <div></div>
                }

                @if (nextChapter(); as next) {
                  <button
                    type="button"
                    (click)="selectChapter(next.id)"
                    class="text-right bg-white hover:border-[#00A8E8] rounded-2xl border border-slate-200 p-4 shadow-sm transition"
                  >
                    <div class="text-[11px] font-bold uppercase text-slate-400">Next Guide →</div>
                    <div class="text-sm font-extrabold text-[#1A2B49] mt-0.5 truncate">
                      {{ next.order }}. {{ next.title }}
                    </div>
                  </button>
                }
              </nav>
            </article>
          }
        }
      }
    </div>
  `,
})
export class ReaderComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal<boolean>(true);
  readonly library = signal<ReaderLibraryResponse | null>(null);
  readonly activeChapterId = signal<string>('');
  readonly activeTopicId = signal<string>('');
  readonly searchQuery = signal<string>('');
  readonly navExpanded = signal<boolean>(true);

  private readonly mdCache = new Map<string, string>();

  readonly filteredChapters = computed<ReaderChapter[]>(() => {
    const chapters = this.library()?.chapters ?? [];
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return chapters;
    return chapters
      .map((ch) => {
        const chapterMatches =
          ch.title.toLowerCase().includes(q) || ch.category.toLowerCase().includes(q);
        const matchingTopics = ch.topics.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.whatIsIt.toLowerCase().includes(q) ||
            t.interviewAnswer.toLowerCase().includes(q),
        );
        if (chapterMatches) return ch;
        if (matchingTopics.length > 0) return { ...ch, topics: matchingTopics };
        return null;
      })
      .filter((x): x is ReaderChapter => x !== null);
  });

  readonly activeChapter = computed<ReaderChapter | null>(() => {
    const chapters = this.library()?.chapters ?? [];
    if (!chapters.length) return null;
    return chapters.find((c) => c.id === this.activeChapterId()) ?? chapters[0];
  });

  readonly prevChapter = computed<ReaderChapter | null>(() => {
    const chapters = this.library()?.chapters ?? [];
    const idx = chapters.findIndex((c) => c.id === this.activeChapter()?.id);
    return idx > 0 ? chapters[idx - 1] : null;
  });

  readonly nextChapter = computed<ReaderChapter | null>(() => {
    const chapters = this.library()?.chapters ?? [];
    const idx = chapters.findIndex((c) => c.id === this.activeChapter()?.id);
    return idx >= 0 && idx < chapters.length - 1 ? chapters[idx + 1] : null;
  });

  ngOnInit(): void {
    // Always land cleanly at the top section of E-Book (e.g. when coming from Decks -> Read)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    this.api.getReaderLibrary().subscribe({
      next: (data) => {
        this.library.set(data);
        const routeChapterId = this.route.snapshot.paramMap.get('chapterId');
        const initialId =
          data.chapters.find((c) => c.id === routeChapterId)?.id || data.chapters[0]?.id || '';
        this.activeChapterId.set(initialId);
        this.loading.set(false);

        const fragment = this.route.snapshot.fragment;
        if (fragment) {
          this.activeTopicId.set(fragment);
          setTimeout(() => this.scrollToId(fragment), 120);
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      },
      error: () => this.loading.set(false),
    });

    this.route.paramMap.subscribe((params) => {
      const id = params.get('chapterId');
      if (id && this.library()) {
        this.activeChapterId.set(id);
        this.activeTopicId.set('');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    });
  }

  selectChapter(chapterId: string): void {
    this.activeChapterId.set(chapterId);
    this.activeTopicId.set('');
    void this.router.navigate(['/reader', chapterId]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  jumpToSection(chapterId: string, sectionId: string): void {
    const changedChapter = this.activeChapterId() !== chapterId;
    this.activeChapterId.set(chapterId);
    this.activeTopicId.set(sectionId);
    void this.router.navigate(['/reader', chapterId], { fragment: sectionId });
    setTimeout(() => this.scrollToId(sectionId), changedChapter ? 120 : 20);
  }

  renderMd(md: string): string {
    const cached = this.mdCache.get(md);
    if (cached !== undefined) return cached;
    const html = renderFlashcardMarkdown(md);
    this.mdCache.set(md, html);
    return html;
  }

  private scrollToId(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

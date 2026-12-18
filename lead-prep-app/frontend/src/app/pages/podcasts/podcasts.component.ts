import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { PodcastEpisode, PodcastProgress, PodcastsCatalogResponse } from '../../core/models';
import { PodcastPlayerService } from '../../core/podcast-player.service';

@Component({
  selector: 'app-podcasts',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      @if (loading()) {
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <div class="w-10 h-10 border-4 border-[#00A8E8] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p class="text-sm font-semibold text-slate-500">Loading EPAM Lead podcast library...</p>
        </div>
      } @else {
        @if (catalog(); as data) {
          <!-- Page Header -->
          <div class="mb-6">
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <span class="px-2.5 py-0.5 rounded-full bg-sky-50 text-[#00A8E8] text-xs font-bold uppercase tracking-wider">
                Cloud Audio · Synced Resume
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {{ data.totalEpisodes }} Episode(s)
              </span>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                {{ completedCount() }} / {{ data.totalEpisodes }} Listened
              </span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-[#1A2B49] tracking-tight">
              EPAM Lead (L4) Podcasts
            </h1>
            <p class="text-sm text-slate-600 mt-1">
              Full 12-episode EPAM Lead (L4) audio series with automatic pause-point resume synced across desktop &amp; iPhone via Cloud Firestore.
            </p>
          </div>

          @if (uploadStatus()) {
            <div class="mb-5 px-4 py-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-semibold">
              {{ uploadStatus() }}
            </div>
          }

          <!-- Continue Listening Banner (when user has a paused episode and player is idle) -->
          @if (!player.currentEpisode() && continueEpisode(); as resumeItem) {
            <section class="bg-gradient-to-r from-[#1A2B49] to-[#23395d] text-white rounded-2xl shadow-md p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="min-w-0">
                <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#00A8E8] mb-1">
                  Continue Listening · Paused at {{ player.formatTime(resumeItem.progress.positionSeconds) }}
                </div>
                <div class="text-base font-extrabold text-white truncate">{{ resumeItem.episode.title }}</div>
                <div class="mt-2 h-1.5 w-full max-w-sm bg-white/15 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-[#00A8E8]"
                    [style.width.%]="progressPercent(resumeItem.progress, resumeItem.episode)"
                  ></div>
                </div>
              </div>
              <button
                type="button"
                (click)="player.playEpisode(resumeItem.episode)"
                class="px-5 py-3 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-xs shadow-sm transition shrink-0"
              >
                ▶ Resume from {{ player.formatTime(resumeItem.progress.positionSeconds) }}
              </button>
            </section>
          }

          <!-- Active Now Playing Card -->
          @if (player.currentEpisode(); as active) {
            <section class="bg-[#1A2B49] text-white rounded-2xl shadow-lg p-5 sm:p-6 mb-6 border border-white/10">
              <div class="flex items-start justify-between gap-3 mb-4">
                <div class="min-w-0">
                  <div class="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#00A8E8] mb-1">
                    <span>{{ player.isPlaying() ? 'Now Playing' : 'Paused (Progress Saved)' }}</span>
                    <span>·</span>
                    <span>Ep {{ active.episodeNumber }}</span>
                  </div>
                  <h2 class="text-base sm:text-lg font-extrabold text-white leading-snug">
                    {{ active.title }}
                  </h2>
                  <p class="text-xs text-slate-300 mt-0.5 truncate">{{ active.seasonTitle }}</p>
                </div>

                <button
                  type="button"
                  (click)="player.cycleSpeed()"
                  class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-mono font-extrabold text-white shrink-0 transition"
                  title="Playback speed"
                >
                  {{ player.playbackRate() }}x
                </button>
              </div>

              @if (player.error()) {
                <div class="mb-4 px-3.5 py-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-100 text-xs">
                  {{ player.error() }}
                </div>
              }

              <!-- Scrubber -->
              <div class="mb-4">
                <input
                  type="range"
                  min="0"
                  [max]="player.duration() || 100"
                  [value]="player.currentTime()"
                  (input)="player.seekTo(+$any($event.target).value)"
                  class="w-full accent-[#00A8E8] cursor-pointer"
                />
                <div class="flex justify-between text-[11px] font-mono text-slate-300 mt-1">
                  <span>{{ player.formatTime(player.currentTime()) }}</span>
                  <span>{{ player.formatTime(player.duration()) }}</span>
                </div>
              </div>

              <!-- Transport Controls -->
              <div class="flex items-center justify-center gap-4 sm:gap-6">
                <button
                  type="button"
                  (click)="player.skipBy(-15)"
                  class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold transition"
                >
                  -15s
                </button>
                <button
                  type="button"
                  (click)="player.togglePlay()"
                  class="w-14 h-14 rounded-full bg-[#00A8E8] hover:bg-[#0090C8] text-white flex items-center justify-center shadow-lg transition"
                >
                  @if (player.isLoading()) {
                    <span class="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  } @else if (player.isPlaying()) {
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                    </svg>
                  } @else {
                    <svg class="w-6 h-6 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  }
                </button>
                <button
                  type="button"
                  (click)="player.skipBy(30)"
                  class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold transition"
                >
                  +30s
                </button>
              </div>
            </section>
          }

          <!-- Search Bar -->
          @if (data.totalEpisodes > 1) {
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  (click)="langFilter.set('all')"
                  class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition"
                  [class.bg-[#1A2B49]]="langFilter() === 'all'"
                  [class.text-white]="langFilter() === 'all'"
                  [class.bg-white]="langFilter() !== 'all'"
                  [class.text-slate-600]="langFilter() !== 'all'"
                  [class.border]="langFilter() !== 'all'"
                  [class.border-slate-200]="langFilter() !== 'all'"
                >
                  All ({{ data.totalEpisodes }})
                </button>
                @if (data.englishCount > 0) {
                  <button
                    type="button"
                    (click)="langFilter.set('en')"
                    class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition"
                    [class.bg-[#00A8E8]]="langFilter() === 'en'"
                    [class.text-white]="langFilter() === 'en'"
                    [class.bg-white]="langFilter() !== 'en'"
                    [class.text-slate-600]="langFilter() !== 'en'"
                    [class.border]="langFilter() !== 'en'"
                    [class.border-slate-200]="langFilter() !== 'en'"
                  >
                    English ({{ data.englishCount }})
                  </button>
                }
                @if (data.russianCount > 0) {
                  <button
                    type="button"
                    (click)="langFilter.set('ru')"
                    class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition"
                    [class.bg-indigo-600]="langFilter() === 'ru'"
                    [class.text-white]="langFilter() === 'ru'"
                    [class.bg-white]="langFilter() !== 'ru'"
                    [class.text-slate-600]="langFilter() !== 'ru'"
                    [class.border]="langFilter() !== 'ru'"
                    [class.border-slate-200]="langFilter() !== 'ru'"
                  >
                    Russian ({{ data.russianCount }})
                  </button>
                }
              </div>

              <input
                type="search"
                [value]="searchQuery()"
                (input)="searchQuery.set($any($event.target).value)"
                placeholder="Search episodes or topics..."
                class="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
              />
            </div>
          }

          <!-- Episodes Grouped by Season -->
          <div class="space-y-6">
            @for (group of groupedSeasons(); track group.seasonTitle) {
              <section>
                <h2 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                  {{ group.seasonTitle }}
                </h2>

                <div class="space-y-3">
                  @for (ep of group.episodes; track ep.id) {
                    @if (episodeProgress(ep); as prog) {
                      <article
                        class="bg-white rounded-2xl border shadow-sm transition p-4 sm:p-5"
                        [class.border-[#00A8E8]]="player.currentEpisode()?.id === ep.id"
                        [class.border-slate-200]="player.currentEpisode()?.id !== ep.id"
                      >
                        <div class="flex items-start gap-3.5 sm:gap-4">
                          <!-- Play / Pause Button -->
                          <button
                            type="button"
                            (click)="player.playEpisode(ep)"
                            class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition text-white"
                            [class.bg-[#00A8E8]]="player.currentEpisode()?.id === ep.id"
                            [class.bg-[#1A2B49]]="player.currentEpisode()?.id !== ep.id"
                            [class.hover:bg-[#00A8E8]]="player.currentEpisode()?.id !== ep.id"
                            [attr.aria-label]="'Play ' + ep.title"
                          >
                            @if (player.currentEpisode()?.id === ep.id && player.isPlaying()) {
                              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                              </svg>
                            } @else {
                              <svg class="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            }
                          </button>

                          <div class="min-w-0 flex-1">
                            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
                              <div class="flex flex-wrap items-center gap-2">
                                <span class="px-2 py-0.5 rounded bg-sky-50 text-[#00A8E8] text-[10px] font-extrabold uppercase">
                                  {{ ep.language.toUpperCase() }} · Ep {{ ep.episodeNumber }}
                                </span>
                                <span class="text-[11px] font-mono text-slate-400">
                                  ~{{ ep.estimatedMinutes }} min · {{ ep.sizeMB }} MB
                                </span>
                                @if (prog.completed) {
                                  <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                                    ✓ Completed
                                  </span>
                                } @else if (prog.positionSeconds > 3) {
                                  <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold font-mono">
                                    Resume {{ player.formatTime(prog.positionSeconds) }}
                                  </span>
                                }
                              </div>

                              <!-- Admin direct MP3 upload to Firebase Storage -->
                              @if (auth.isAdmin()) {
                                <label class="cursor-pointer px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold transition">
                                  <span>{{ uploadingId() === ep.id ? 'Uploading ' + uploadPercent() + '%' : 'Upload MP3' }}</span>
                                  <input
                                    type="file"
                                    accept="audio/mpeg,.mp3"
                                    class="hidden"
                                    [disabled]="uploadingId() !== null"
                                    (change)="onUploadFile(ep, $event)"
                                  />
                                </label>
                              }
                            </div>

                            <h3 class="text-sm sm:text-base font-extrabold text-[#1A2B49] leading-snug">
                              {{ ep.title }}
                            </h3>
                            <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                              {{ ep.description }}
                            </p>

                            <!-- Visual Resume Progress Bar -->
                            @if (prog.positionSeconds > 3 || prog.completed) {
                              <div class="mt-2.5 flex items-center gap-2.5">
                                <div class="h-1.5 flex-1 max-w-xs bg-slate-200 rounded-full overflow-hidden">
                                  <div
                                    class="h-full transition-all"
                                    [class.bg-emerald-500]="prog.completed"
                                    [class.bg-[#00A8E8]]="!prog.completed"
                                    [style.width.%]="progressPercent(prog, ep)"
                                  ></div>
                                </div>
                                <span class="text-[10px] font-mono font-bold text-slate-400">
                                  {{ progressPercent(prog, ep) }}%
                                </span>
                              </div>
                            }

                            @if (ep.hasTranscript) {
                              <details class="mt-3 rounded-xl bg-slate-50 border border-slate-200">
                                <summary class="px-3.5 py-2 cursor-pointer text-[11px] font-bold text-[#00A8E8] select-none">
                                  Read Full Transcript
                                </summary>
                                <div class="px-4 pb-4 pt-2 border-t border-slate-200 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                                  {{ ep.transcript }}
                                </div>
                              </details>
                            }
                          </div>
                        </div>
                      </article>
                    }
                  }
                </div>
              </section>
            }
          </div>
        }
      }
    </div>
  `,
})
export class PodcastsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  readonly player = inject(PodcastPlayerService);

  readonly loading = signal<boolean>(true);
  readonly catalog = signal<PodcastsCatalogResponse | null>(null);
  readonly langFilter = signal<'all' | 'en' | 'ru'>('all');
  readonly searchQuery = signal<string>('');
  readonly uploadingId = signal<string | null>(null);
  readonly uploadPercent = signal<number>(0);
  readonly uploadStatus = signal<string | null>(null);

  readonly completedCount = computed(() => {
    const eps = this.catalog()?.episodes ?? [];
    return eps.filter((ep) => this.player.getEffectiveProgress(ep).completed).length;
  });

  readonly continueEpisode = computed(() => {
    const eps = this.catalog()?.episodes ?? [];
    const inProgress = eps
      .map((episode) => ({ episode, progress: this.player.getEffectiveProgress(episode) }))
      .filter((x) => !x.progress.completed && x.progress.positionSeconds > 3)
      .sort((a, b) => Date.parse(b.progress.updatedAt || '0') - Date.parse(a.progress.updatedAt || '0'));
    return inProgress[0] ?? null;
  });

  readonly groupedSeasons = computed(() => {
    const episodes = this.catalog()?.episodes ?? [];
    const lang = this.langFilter();
    const q = this.searchQuery().trim().toLowerCase();

    const filtered = episodes.filter((ep) => {
      if (lang !== 'all' && ep.language !== lang) return false;
      if (!q) return true;
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.description.toLowerCase().includes(q) ||
        ep.seasonTitle.toLowerCase().includes(q)
      );
    });

    const map = new Map<string, PodcastEpisode[]>();
    for (const ep of filtered) {
      const list = map.get(ep.seasonTitle) || [];
      list.push(ep);
      map.set(ep.seasonTitle, list);
    }

    return Array.from(map.entries()).map(([seasonTitle, list]) => ({
      seasonTitle,
      episodes: list,
    }));
  });

  ngOnInit(): void {
    this.api.getPodcastsCatalog().subscribe({
      next: (data) => {
        this.catalog.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  episodeProgress(ep: PodcastEpisode): PodcastProgress {
    return this.player.getEffectiveProgress(ep);
  }

  progressPercent(prog: PodcastProgress, ep: PodcastEpisode): number {
    if (prog.completed) return 100;
    const dur = prog.durationSeconds || ep.estimatedMinutes * 60;
    if (!dur) return 0;
    return Math.min(99, Math.round((prog.positionSeconds / dur) * 100));
  }

  async onUploadFile(ep: PodcastEpisode, event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.uploadingId.set(ep.id);
    this.uploadPercent.set(0);
    this.uploadStatus.set(null);

    try {
      await this.player.uploadEpisodeAudio(ep, file, (pct) => this.uploadPercent.set(pct));
      this.uploadStatus.set(`Uploaded "${ep.fileName}" to Firebase Storage (${ep.storagePath})! Ready to play.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      this.uploadStatus.set(`Firebase Storage upload failed: ${msg}`);
    } finally {
      this.uploadingId.set(null);
      input.value = '';
    }
  }
}

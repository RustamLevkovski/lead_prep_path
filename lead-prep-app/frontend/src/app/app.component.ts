import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './core/auth.service';
import { PodcastPlayerService } from './core/podcast-player.service';
import { PwaService } from './core/pwa.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (auth.isAuthorized()) {
      <header class="sticky top-0 z-30 bg-[#1A2B49] text-white shadow-md pt-[env(safe-area-inset-top)]">
        <!-- ROW 1: Brand + Account Controls (never wraps) -->
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a routerLink="/" class="flex items-center gap-2.5 font-extrabold text-lg tracking-tight shrink-0 whitespace-nowrap">
            <span class="w-8 h-8 rounded-lg bg-[#00A8E8] flex items-center justify-center shadow-sm shrink-0">
              <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h10M4 17h16" />
              </svg>
            </span>
            <span>Lead<span class="text-[#00A8E8]">Scape</span></span>
            <span class="hidden sm:inline-block text-[11px] font-semibold text-slate-300 border-l border-white/20 pl-2.5 ml-0.5">
              EPAM L4 Prep
            </span>
          </a>

          <div class="flex items-center gap-2.5 sm:gap-3 shrink-0">
            @if (pwa.canInstall()) {
              <button
                type="button"
                (click)="pwa.promptInstall()"
                class="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#00A8E8] hover:bg-[#0090C8] text-white transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" />
                </svg>
                <span>Install</span>
              </button>
            }

            @if (auth.profile(); as user) {
              <div class="flex items-center gap-2.5 shrink-0">
                <div class="hidden sm:block text-right leading-tight">
                  <div class="text-xs font-bold text-white whitespace-nowrap">{{ user.name }}</div>
                  <div class="text-[11px] text-slate-300 whitespace-nowrap">{{ user.email }}</div>
                </div>
                @if (user.picture) {
                  <img
                    [src]="user.picture"
                    [alt]="user.name"
                    referrerpolicy="no-referrer"
                    class="w-8 h-8 rounded-full border-2 border-white/25 object-cover shrink-0"
                  />
                } @else {
                  <div class="w-8 h-8 rounded-full bg-[#00A8E8] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {{ user.name.charAt(0).toUpperCase() }}
                  </div>
                }
              </div>
            }

            <button
              type="button"
              (click)="auth.logout()"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          </div>
        </div>

        <!-- ROW 2: Desktop Navigation Sub-Bar (single-line, zero wrapping, hidden on mobile < md) -->
        <div class="hidden md:block bg-[#122038] border-t border-white/10">
          <nav
            aria-label="Primary Navigation"
            class="max-w-6xl mx-auto px-4 sm:px-6 h-11 flex items-center gap-1.5 overflow-x-auto text-xs font-bold"
          >
            <a
              routerLink="/"
              routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
              [routerLinkActiveOptions]="{ exact: true }"
              class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
            >
              Class &amp; Decks
            </a>
            <a
              routerLink="/study/smart-mix"
              routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
              class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
            >
              Smart Mix
            </a>
            <a
              routerLink="/quiz"
              routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
              class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
            >
              Quiz (400 Q)
            </a>
            <a
              routerLink="/reader"
              routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
              class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
            >
              E-Book
            </a>
            <a
              routerLink="/podcasts"
              routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
              class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
            >
              Podcasts
            </a>
            <a
              routerLink="/glossary"
              routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
              class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
            >
              Glossary
            </a>
            <a
              routerLink="/cards"
              routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
              class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
            >
              Question Bank
            </a>
            @if (auth.isAdmin()) {
              <a
                routerLink="/whitelist"
                routerLinkActive="bg-[#00A8E8] text-white shadow-sm"
                class="px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition whitespace-nowrap shrink-0"
              >
                Whitelist
              </a>
            }
          </nav>
        </div>
      </header>

      <!-- iOS Safari Install Banner -->
      @if (pwa.showIosTip()) {
        <div class="md:hidden bg-sky-50 border-b border-sky-200 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-sky-900">
          <span>
            Install <strong>LeadScape</strong> on iPhone: tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.
          </span>
          <button
            type="button"
            (click)="pwa.dismissIosTip()"
            class="text-sky-700 font-bold shrink-0 px-2 py-0.5 rounded hover:bg-sky-100"
          >
            ✕
          </button>
        </div>
      }
    }

    <main
      class="min-h-[calc(100vh-6.25rem)] overflow-x-hidden"
      [class.pb-24]="auth.isAuthorized()"
      [class.md:pb-0]="true"
    >
      <router-outlet />
    </main>

    <!-- Persistent Global Podcast Mini-Player (visible across all pages except /podcasts & /study) -->
    @if (auth.isAuthorized() && player.currentEpisode(); as ep) {
      @if (!isPodcastsRoute() && !isStudyRoute()) {
        <div class="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-4 inset-x-3 md:left-auto md:right-6 md:w-96 z-40 bg-[#1A2B49] text-white rounded-2xl shadow-2xl border border-white/15 px-3.5 py-2.5 flex items-center gap-3">
          <button
            type="button"
            (click)="player.togglePlay()"
            class="w-9 h-9 rounded-full bg-[#00A8E8] hover:bg-[#0090C8] text-white flex items-center justify-center shrink-0 transition"
            [attr.aria-label]="player.isPlaying() ? 'Pause' : 'Play'"
          >
            @if (player.isPlaying()) {
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
              </svg>
            } @else {
              <svg class="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            }
          </button>

          <a routerLink="/podcasts" class="min-w-0 flex-1">
            <div class="text-xs font-extrabold text-white truncate">{{ ep.title }}</div>
            <div class="text-[10px] font-mono text-slate-300">
              {{ player.formatTime(player.currentTime()) }} / {{ player.formatTime(player.duration()) }} · {{ player.playbackRate() }}x
            </div>
          </a>

          <button
            type="button"
            (click)="player.closePlayer()"
            class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 text-xs font-bold shrink-0"
            aria-label="Close mini-player"
          >
            ✕
          </button>
        </div>
      }
    }

    <!-- Mobile Bottom Navigation Panel (always visible < 768px on all authenticated pages including Study) -->
    @if (auth.isAuthorized()) {
      <nav
        aria-label="Mobile Bottom Navigation"
        class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#1A2B49] text-slate-300 border-t border-white/15 shadow-[0_-6px_24px_rgba(15,23,42,0.28)] pb-[env(safe-area-inset-bottom)]"
      >
        <div class="grid grid-cols-5 h-16">
          <a
            routerLink="/"
            routerLinkActive="text-[#00A8E8] bg-white/10"
            [routerLinkActiveOptions]="{ exact: true }"
            class="flex flex-col items-center justify-center text-[11px] font-bold gap-1 transition"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>Decks</span>
          </a>

          <a
            routerLink="/study/smart-mix"
            routerLinkActive="text-[#00A8E8] bg-white/10"
            class="flex flex-col items-center justify-center text-[11px] font-bold gap-1 transition"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Study</span>
          </a>

          <a
            routerLink="/quiz"
            routerLinkActive="text-[#00A8E8] bg-white/10"
            class="flex flex-col items-center justify-center text-[11px] font-bold gap-1 transition"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <span>Quiz</span>
          </a>

          <a
            routerLink="/reader"
            routerLinkActive="text-[#00A8E8] bg-white/10"
            class="flex flex-col items-center justify-center text-[11px] font-bold gap-1 transition"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span>E-Book</span>
          </a>

          <a
            routerLink="/podcasts"
            routerLinkActive="text-[#00A8E8] bg-white/10"
            class="flex flex-col items-center justify-center text-[11px] font-bold gap-1 transition"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
            </svg>
            <span>Podcasts</span>
          </a>
        </div>
      </nav>
    }
  `,
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly pwa = inject(PwaService);
  readonly player = inject(PodcastPlayerService);
  private readonly router = inject(Router);

  readonly isStudyRoute = signal<boolean>(false);
  readonly isPodcastsRoute = signal<boolean>(false);

  constructor() {
    this.syncRouteFlags(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.syncRouteFlags(e.urlAfterRedirects);
      });
  }

  private syncRouteFlags(url: string): void {
    this.isStudyRoute.set(url.startsWith('/study'));
    this.isPodcastsRoute.set(url.startsWith('/podcasts'));
  }
}

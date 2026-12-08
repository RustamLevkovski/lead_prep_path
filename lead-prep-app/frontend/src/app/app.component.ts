import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './core/auth.service';
import { PwaService } from './core/pwa.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (auth.isAuthorized()) {
      <header class="sticky top-0 z-30 bg-[#1A2B49] text-white shadow-sm border-b border-white/10 pt-[env(safe-area-inset-top)]">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div class="flex items-center gap-6">
            <a routerLink="/" class="flex items-center gap-2.5 font-extrabold text-base sm:text-lg tracking-tight">
              <span class="w-8 h-8 rounded-lg bg-[#00A8E8] flex items-center justify-center shadow-sm">
                <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h10M4 17h16" />
                </svg>
              </span>
              <span>Lead<span class="text-[#00A8E8]">Scape</span></span>
            </a>

            <nav class="hidden sm:flex items-center gap-1 text-sm font-semibold">
              <a
                routerLink="/"
                routerLinkActive="bg-white/15 text-white"
                [routerLinkActiveOptions]="{ exact: true }"
                class="px-3 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                Class &amp; Decks
              </a>
              <a
                routerLink="/study/smart-mix"
                routerLinkActive="bg-white/15 text-white"
                class="px-3 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                Smart Mix
              </a>
              <a
                routerLink="/quiz"
                routerLinkActive="bg-white/15 text-white"
                class="px-3 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                Quiz (400 Q)
              </a>
              <a
                routerLink="/reader"
                routerLinkActive="bg-white/15 text-white"
                class="px-3 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                E-Book
              </a>
              <a
                routerLink="/glossary"
                routerLinkActive="bg-white/15 text-white"
                class="px-3 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                Glossary
              </a>
              <a
                routerLink="/cards"
                routerLinkActive="bg-white/15 text-white"
                class="px-3 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                Question Bank
              </a>
              @if (auth.isAdmin()) {
                <a
                  routerLink="/whitelist"
                  routerLinkActive="bg-white/15 text-white"
                  class="px-3 py-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition"
                >
                  Whitelist
                </a>
              }
            </nav>
          </div>

          <div class="flex items-center gap-2 sm:gap-3">
            @if (pwa.canInstall()) {
              <button
                type="button"
                (click)="pwa.promptInstall()"
                class="px-2.5 py-1.5 rounded-md text-xs font-bold bg-[#00A8E8] hover:bg-[#0090C8] text-white transition flex items-center gap-1"
              >
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" />
                </svg>
                <span>Install</span>
              </button>
            }

            @if (auth.profile(); as user) {
              <div class="hidden md:flex items-center gap-2.5 text-right">
                <div>
                  <div class="text-xs font-bold text-white leading-tight">{{ user.name }}</div>
                  <div class="text-[11px] text-slate-300 leading-tight">{{ user.email }}</div>
                </div>
                @if (user.picture) {
                  <img
                    [src]="user.picture"
                    [alt]="user.name"
                    referrerpolicy="no-referrer"
                    class="w-8 h-8 rounded-full border border-white/25 object-cover"
                  />
                } @else {
                  <div class="w-8 h-8 rounded-full bg-[#00A8E8] text-white font-bold text-xs flex items-center justify-center">
                    {{ user.name.charAt(0).toUpperCase() }}
                  </div>
                }
              </div>
            }
            <button
              type="button"
              (click)="auth.logout()"
              class="px-3 py-1.5 rounded-md text-xs font-semibold bg-white/10 hover:bg-white/20 text-white transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <!-- iOS Safari Install Banner -->
      @if (pwa.showIosTip()) {
        <div class="sm:hidden bg-sky-50 border-b border-sky-200 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-sky-900">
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
      class="min-h-[calc(100vh-4rem)]"
      [class.pb-20]="auth.isAuthorized() && !isStudyRoute()"
      [class.sm:pb-0]="true"
    >
      <router-outlet />
    </main>

    <!-- Native-style Mobile Bottom Tab Bar (hidden on Study view so 1-5 Confidence Bar owns bottom thumb zone) -->
    @if (auth.isAuthorized() && !isStudyRoute()) {
      <nav
        aria-label="Mobile Navigation"
        class="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
      >
        <div class="grid grid-cols-5">
          <a
            routerLink="/"
            routerLinkActive="text-[#00A8E8]"
            [routerLinkActiveOptions]="{ exact: true }"
            class="flex flex-col items-center justify-center py-2.5 text-slate-500 text-[10px] font-bold gap-1"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>Decks</span>
          </a>

          <a
            routerLink="/study/smart-mix"
            routerLinkActive="text-[#00A8E8]"
            class="flex flex-col items-center justify-center py-2.5 text-slate-500 text-[10px] font-bold gap-1"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Study</span>
          </a>

          <a
            routerLink="/quiz"
            routerLinkActive="text-[#00A8E8]"
            class="flex flex-col items-center justify-center py-2.5 text-slate-500 text-[10px] font-bold gap-1"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <span>Quiz</span>
          </a>

          <a
            routerLink="/reader"
            routerLinkActive="text-[#00A8E8]"
            class="flex flex-col items-center justify-center py-2.5 text-slate-500 text-[10px] font-bold gap-1"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <span>E-Book</span>
          </a>

          <a
            routerLink="/cards"
            routerLinkActive="text-[#00A8E8]"
            class="flex flex-col items-center justify-center py-2.5 text-slate-500 text-[10px] font-bold gap-1"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span>Bank</span>
          </a>
        </div>
      </nav>
    }
  `,
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly pwa = inject(PwaService);
  private readonly router = inject(Router);

  readonly isStudyRoute = signal<boolean>(false);

  constructor() {
    this.isStudyRoute.set(this.router.url.startsWith('/study'));
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.isStudyRoute.set(e.urlAfterRedirects.startsWith('/study'));
      });
  }
}

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (auth.isAuthorized()) {
      <header class="sticky top-0 z-30 bg-[#1A2B49] text-white shadow-sm border-b border-white/10">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <a routerLink="/" class="flex items-center gap-2.5 font-extrabold text-lg tracking-tight">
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

          <div class="flex items-center gap-3">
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
    }

    <main class="min-h-[calc(100vh-4rem)]">
      <router-outlet />
    </main>
  `,
})
export class AppComponent {
  readonly auth = inject(AuthService);
}

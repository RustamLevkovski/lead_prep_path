import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-[#1A2B49] flex flex-col justify-center items-center px-4 py-12">
      <!-- Brand Header -->
      <div class="flex items-center gap-3 mb-8 text-white">
        <span class="w-11 h-11 rounded-xl bg-[#00A8E8] flex items-center justify-center shadow-lg">
          <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h10M4 17h16" />
          </svg>
        </span>
        <div>
          <div class="text-2xl font-extrabold tracking-tight leading-none">
            Lead<span class="text-[#00A8E8]">Scape</span>
          </div>
          <div class="text-xs text-slate-300 mt-0.5">EPAM Lead (L4) Adaptive Flashcards</div>
        </div>
      </div>

      <!-- Auth Card -->
      <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <!-- Brainscape 1-5 Spectrum Accent Strip -->
        <div class="h-2 w-full grid grid-cols-5">
          <div class="bg-[#E53E3E]"></div>
          <div class="bg-[#ED8936]"></div>
          <div class="bg-[#ECC94B]"></div>
          <div class="bg-[#68D391]"></div>
          <div class="bg-[#2F855A]"></div>
        </div>

        <div class="p-8">
          @if (auth.accessState() === 'loading') {
            <div class="py-8 text-center">
              <div class="w-10 h-10 border-4 border-[#00A8E8] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p class="text-sm font-semibold text-slate-600">Verifying Google session &amp; whitelist...</p>
            </div>
          } @else if (auth.accessState() === 'denied') {
            <div class="text-center">
              <div class="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
                <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                </svg>
              </div>
              <h1 class="text-xl font-extrabold text-slate-900 mb-2">Access Restricted</h1>
              <p class="text-sm text-slate-600 mb-4">
                This EPAM Lead Prep workspace is restricted to approved Google accounts on the whitelist.
              </p>

              @if (auth.deniedEmail()) {
                <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-semibold mb-6">
                  {{ auth.deniedEmail() }}
                </div>
              }

              <div class="space-y-3">
                <button
                  type="button"
                  (click)="auth.signInWithGoogle()"
                  [disabled]="auth.busy()"
                  class="w-full py-2.5 px-4 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-bold text-sm transition"
                >
                  Try Another Google Account
                </button>
                <button
                  type="button"
                  (click)="auth.logout()"
                  class="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition"
                >
                  Sign Out
                </button>
              </div>
            </div>
          } @else {
            <div class="text-center mb-7">
              <span class="inline-block px-3 py-1 rounded-full bg-sky-50 text-[#00A8E8] text-xs font-bold uppercase tracking-wider mb-3">
                Whitelist-Only Access
              </span>
              <h1 class="text-2xl font-extrabold text-slate-900 tracking-tight">
                Master Your L4 Assessment
              </h1>
              <p class="text-sm text-slate-600 mt-2">
                10 structured decks, 92 Lead-level flashcards with <strong>What is it?</strong>, <strong>Why do we use it?</strong>, and <strong>Interview Answers</strong> powered by 1–5 confidence repetition.
              </p>
            </div>

            @if (auth.errorMessage()) {
              <div class="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {{ auth.errorMessage() }}
              </div>
            }

            <button
              type="button"
              (click)="auth.signInWithGoogle()"
              [disabled]="auth.busy()"
              class="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white hover:bg-slate-50 border-2 border-slate-200 hover:border-[#00A8E8] text-slate-800 font-bold text-sm shadow-sm transition disabled:opacity-60"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
                <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"/>
                <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
              </svg>
              <span>{{ auth.busy() ? 'Signing in with Google...' : 'Continue with Google' }}</span>
            </button>

            <p class="mt-6 text-center text-[11px] text-slate-400">
              Secured by Firebase Authentication (<span class="font-mono">aurora-arena-poc</span>) &amp; NestJS server-side email whitelist enforcement.
            </p>
          }
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      if (this.auth.isAuthorized()) {
        void this.router.navigateByUrl('/');
      }
    });
  }
}

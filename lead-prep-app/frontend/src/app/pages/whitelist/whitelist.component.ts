import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { WhitelistEntry } from '../../core/models';

@Component({
  selector: 'app-whitelist',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div class="mb-6">
        <span class="inline-block px-2.5 py-0.5 rounded-full bg-sky-50 text-[#00A8E8] text-xs font-bold uppercase tracking-wider mb-2">
          Admin Access Control
        </span>
        <h1 class="text-2xl font-extrabold text-[#1A2B49]">Google Account Whitelist</h1>
        <p class="text-sm text-slate-600 mt-1">
          Only verified Google accounts listed below are permitted to access the EPAM Lead Prep decks and API.
        </p>
      </div>

      <!-- Add Email Form -->
      <form
        (ngSubmit)="addEmail()"
        class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="email"
          name="newEmail"
          [ngModel]="newEmail()"
          (ngModelChange)="newEmail.set($event)"
          required
          placeholder="colleague@gmail.com"
          class="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
        />
        <button
          type="submit"
          [disabled]="busy()"
          class="px-5 py-2.5 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-sm transition disabled:opacity-60"
        >
          Add to Whitelist
        </button>
      </form>

      @if (feedback()) {
        <div class="mb-5 px-4 py-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
          {{ feedback() }}
        </div>
      }

      <!-- Entries List -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        @for (entry of entries(); track entry.email) {
          <div class="px-5 py-3.5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full bg-[#2F855A] shrink-0"></span>
              <span class="font-mono text-sm font-semibold text-[#1A2B49] truncate">{{ entry.email }}</span>
              @if (entry.isAdmin) {
                <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase">
                  Admin
                </span>
              }
              <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-bold uppercase">
                {{ entry.source }}
              </span>
            </div>

            @if (entry.source === 'dynamic') {
              <button
                type="button"
                (click)="removeEmail(entry.email)"
                class="text-xs font-bold text-red-600 hover:text-red-800 transition"
              >
                Remove
              </button>
            } @else {
              <span class="text-[11px] text-slate-400">Pinned in .env</span>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class WhitelistComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly entries = signal<WhitelistEntry[]>([]);
  readonly newEmail = signal<string>('');
  readonly busy = signal<boolean>(false);
  readonly feedback = signal<string | null>(null);

  ngOnInit(): void {
    this.api.getWhitelist().subscribe({
      next: (res) => this.entries.set(res.entries),
    });
  }

  addEmail(): void {
    const email = this.newEmail().trim();
    if (!email) return;
    this.busy.set(true);
    this.feedback.set(null);

    this.api.addWhitelistEmail(email).subscribe({
      next: (res) => {
        this.entries.set(res.entries);
        this.newEmail.set('');
        this.feedback.set(`Added ${email} to the approved whitelist.`);
        this.busy.set(false);
      },
      error: (err) => {
        this.feedback.set(err?.error?.message || 'Failed to add email.');
        this.busy.set(false);
      },
    });
  }

  removeEmail(email: string): void {
    this.api.removeWhitelistEmail(email).subscribe({
      next: (res) => {
        this.entries.set(res.entries);
        this.feedback.set(`Removed ${email} from the whitelist.`);
      },
    });
  }
}

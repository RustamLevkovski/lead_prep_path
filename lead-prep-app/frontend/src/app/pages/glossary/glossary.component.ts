import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { GlossaryResponse } from '../../core/models';

@Component({
  selector: 'app-glossary',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-extrabold text-[#1A2B49]">EPAM Lead Glossary</h1>
          <p class="text-sm text-slate-600 mt-1">
            Fast terminology lookup across all 10 assessment domains ({{ data()?.total ?? 0 }} terms).
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-2.5">
          <select
            [value]="selectedDeck()"
            (change)="onDeckChange($any($event.target).value)"
            class="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
          >
            <option value="all">All 10 Decks</option>
            @for (d of data()?.decks ?? []; track d.id) {
              <option [value]="d.id">{{ d.order }}. {{ d.title }}</option>
            }
          </select>

          <input
            type="search"
            [value]="query()"
            (input)="onQueryChange($any($event.target).value)"
            placeholder="Search term or concept..."
            class="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
          />
        </div>
      </div>

      @if (loading()) {
        <div class="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading glossary...
        </div>
      } @else {
        <div class="grid sm:grid-cols-2 gap-3.5">
          @for (item of data()?.items ?? []; track item.term + item.deckId) {
            <div class="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-[#00A8E8]/50 transition">
              <div class="flex items-start justify-between gap-2 mb-1.5">
                <h2 class="font-extrabold text-[#1A2B49] text-sm">{{ item.term }}</h2>
                <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-bold shrink-0">
                  {{ item.category }}
                </span>
              </div>
              <p class="text-xs text-slate-600 leading-relaxed">{{ item.definition }}</p>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class GlossaryComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly data = signal<GlossaryResponse | null>(null);
  readonly loading = signal<boolean>(true);
  readonly query = signal<string>('');
  readonly selectedDeck = signal<string>('all');

  ngOnInit(): void {
    this.fetch();
  }

  onQueryChange(val: string): void {
    this.query.set(val);
    this.fetch();
  }

  onDeckChange(val: string): void {
    this.selectedDeck.set(val);
    this.fetch();
  }

  private fetch(): void {
    this.api.getGlossary(this.query(), this.selectedDeck()).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}

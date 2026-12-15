import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { renderFlashcardMarkdown } from '../../core/markdown.util';

interface BankCardItem {
  id: string;
  deckId: string;
  deckTitle: string;
  question: string;
  whatIsIt: string;
  whyWeUseIt: string;
  interviewAnswer: string;
  isCustom?: boolean;
  createdBy?: string;
}

@Component({
  selector: 'app-cards-bank',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            Cloud Firestore Synced
          </span>
          <h1 class="text-2xl font-extrabold text-[#1A2B49]">
            Question &amp; Flashcard Bank ({{ total() }})
          </h1>
          <p class="text-sm text-slate-600 mt-1">
            Browse all Lead-level flashcards or add custom assessment questions stored in Cloud Firestore.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            (click)="syncBaseToFirestore()"
            [disabled]="seeding()"
            class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition disabled:opacity-60"
          >
            {{ seeding() ? 'Syncing Firestore...' : 'Sync Base to Firestore' }}
          </button>
          <button
            type="button"
            (click)="showForm.set(!showForm())"
            class="px-4 py-2 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-xs shadow-sm transition"
          >
            {{ showForm() ? 'Close Editor' : '+ Add Question / Flashcard' }}
          </button>
        </div>
      </div>

      @if (statusMsg()) {
        <div class="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {{ statusMsg() }}
        </div>
      }

      @if (showForm()) {
        <form
          (ngSubmit)="createCard()"
          class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6 space-y-4"
        >
          <h2 class="text-base font-extrabold text-[#1A2B49]">New Question / Flashcard (Saved to Firestore)</h2>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Deck</label>
              <select
                name="deckId"
                [ngModel]="formDeckId()"
                (ngModelChange)="formDeckId.set($event)"
                required
                class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
              >
                @for (d of decks(); track d.id) {
                  <option [value]="d.id">{{ d.order }}. {{ d.title }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Question / Topic Title</label>
              <input
                type="text"
                name="question"
                [ngModel]="formQuestion()"
                (ngModelChange)="formQuestion.set($event)"
                required
                placeholder="e.g., How do you design an idempotent payment API?"
                class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
              />
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">What is it?</label>
              <textarea
                name="whatIsIt"
                rows="3"
                [ngModel]="formWhatIsIt()"
                (ngModelChange)="formWhatIsIt.set($event)"
                required
                placeholder="Clear definition + mental model..."
                class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
              ></textarea>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Why do we use it? (Lead Perspective)</label>
              <textarea
                name="whyWeUseIt"
                rows="3"
                [ngModel]="formWhyWeUseIt()"
                (ngModelChange)="formWhyWeUseIt.set($event)"
                required
                placeholder="Trade-offs, blast radius, business/team impact..."
                class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
              ></textarea>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">EPAM L4 Interview Answer</label>
            <textarea
              name="interviewAnswer"
              rows="2"
              [ngModel]="formInterviewAnswer()"
              (ngModelChange)="formInterviewAnswer.set($event)"
              required
              placeholder="2–3 crisp sentences ready to speak to the assessment committee..."
              class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
            ></textarea>
          </div>

          <div class="flex justify-end gap-2">
            <button
              type="button"
              (click)="showForm.set(false)"
              class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="saving()"
              class="px-5 py-2 rounded-xl bg-[#00A8E8] hover:bg-[#0090C8] text-white font-extrabold text-xs disabled:opacity-60"
            >
              {{ saving() ? 'Saving to Firestore...' : 'Save Flashcard' }}
            </button>
          </div>
        </form>
      }

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-3 mb-5">
        <select
          [value]="selectedDeck()"
          (change)="onDeckFilter($any($event.target).value)"
          class="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
        >
          <option value="all">All 10 Decks</option>
          @for (d of decks(); track d.id) {
            <option [value]="d.id">{{ d.order }}. {{ d.title }}</option>
          }
        </select>

        <input
          type="search"
          [value]="query()"
          (input)="onQuery($any($event.target).value)"
          placeholder="Search questions, explanations, or interview answers..."
          class="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8E8]"
        />
      </div>

      <!-- Cards List -->
      <div class="space-y-3">
        @for (card of cards(); track card.id) {
          <details class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group">
            <summary class="px-5 py-4 cursor-pointer list-none flex items-center justify-between gap-4 hover:bg-slate-50 transition">
              <div class="min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold">
                    {{ card.deckTitle }}
                  </span>
                  @if (card.isCustom) {
                    <span class="px-2 py-0.5 rounded bg-sky-50 text-[#00A8E8] text-[10px] font-bold">
                      Custom · Firestore
                    </span>
                  }
                </div>
                <div class="font-extrabold text-[#1A2B49] text-sm">{{ card.question }}</div>
              </div>

              <div class="flex items-center gap-3 shrink-0">
                @if (card.isCustom) {
                  <button
                    type="button"
                    (click)="$event.stopPropagation(); deleteCard(card.id)"
                    class="text-xs font-bold text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                }
                <span class="text-xs font-bold text-[#00A8E8]">Expand</span>
              </div>
            </summary>

            <div class="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-100 space-y-4 text-sm text-slate-700">
              <div>
                <div class="text-xs font-extrabold uppercase text-[#00A8E8] mb-1.5">What is it?</div>
                <div class="card-md" [innerHTML]="renderMd(card.whatIsIt)"></div>
              </div>
              <div>
                <div class="text-xs font-extrabold uppercase text-indigo-600 mb-1.5">Why do we use it?</div>
                <div class="card-md" [innerHTML]="renderMd(card.whyWeUseIt)"></div>
              </div>
              <div class="rounded-xl bg-[#1A2B49] text-slate-100 p-4 border-l-4 border-[#00A8E8]">
                <div class="font-extrabold uppercase text-[#00A8E8] text-[10px] mb-1">Interview Answer</div>
                <p class="text-xs sm:text-sm italic leading-relaxed">“{{ card.interviewAnswer }}”</p>
              </div>
            </div>
          </details>
        }
      </div>
    </div>
  `,
})
export class CardsBankComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly cards = signal<BankCardItem[]>([]);
  readonly decks = signal<Array<{ id: string; title: string; order: number }>>([]);
  readonly total = signal<number>(0);
  readonly query = signal<string>('');
  readonly selectedDeck = signal<string>('all');
  readonly showForm = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly seeding = signal<boolean>(false);
  readonly statusMsg = signal<string | null>(null);

  readonly formDeckId = signal<string>('01-architecture-system-design');
  readonly formQuestion = signal<string>('');
  readonly formWhatIsIt = signal<string>('');
  readonly formWhyWeUseIt = signal<string>('');
  readonly formInterviewAnswer = signal<string>('');
  private readonly mdCache = new Map<string, string>();

  renderMd(md: string): string {
    const cached = this.mdCache.get(md);
    if (cached !== undefined) return cached;
    const html = renderFlashcardMarkdown(md);
    this.mdCache.set(md, html);
    return html;
  }

  ngOnInit(): void {
    this.load();
  }

  onDeckFilter(val: string): void {
    this.selectedDeck.set(val);
    this.load();
  }

  onQuery(val: string): void {
    this.query.set(val);
    this.load();
  }

  load(): void {
    this.api.listCards(this.query(), this.selectedDeck()).subscribe({
      next: (res) => {
        this.cards.set(res.cards);
        this.decks.set(res.decks);
        this.total.set(res.total);
      },
    });
  }

  createCard(): void {
    if (!this.formQuestion().trim()) return;
    this.saving.set(true);
    this.statusMsg.set(null);

    this.api
      .createCard({
        deckId: this.formDeckId(),
        question: this.formQuestion(),
        whatIsIt: this.formWhatIsIt(),
        whyWeUseIt: this.formWhyWeUseIt(),
        interviewAnswer: this.formInterviewAnswer(),
      })
      .subscribe({
        next: (res) => {
          this.formQuestion.set('');
          this.formWhatIsIt.set('');
          this.formWhyWeUseIt.set('');
          this.formInterviewAnswer.set('');
          this.showForm.set(false);
          this.saving.set(false);
          this.statusMsg.set(
            res.syncedToFirestore
              ? 'Flashcard saved to Cloud Firestore (leadPrepCards)!'
              : 'Flashcard added locally (check Firestore rules for cloud sync).',
          );
          this.load();
        },
        error: () => {
          this.saving.set(false);
        },
      });
  }

  deleteCard(cardId: string): void {
    this.api.deleteCard(cardId).subscribe({
      next: () => {
        this.statusMsg.set('Custom flashcard removed from Cloud Firestore.');
        this.load();
      },
    });
  }

  syncBaseToFirestore(): void {
    this.seeding.set(true);
    this.statusMsg.set(null);
    this.api.seedFirestore().subscribe({
      next: (res) => {
        this.seeding.set(false);
        this.statusMsg.set(
          `Synced to Cloud Firestore: ${res.decksSeeded} decks, ${res.cardsSeeded} flashcards, ${res.glossarySeeded} glossary terms.`,
        );
      },
      error: () => {
        this.seeding.set(false);
        this.statusMsg.set('Firestore sync failed — verify Firestore rules allow authenticated writes.');
      },
    });
  }
}

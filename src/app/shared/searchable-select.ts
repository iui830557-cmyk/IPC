import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-searchable-select',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative block w-full',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'close()',
  },
  template: `
    <button
      type="button"
      [attr.id]="inputId() || null"
      (click)="toggle()"
      [class]="
        'w-full rounded-[10px] border bg-white pl-3 pr-8 text-left flex items-center justify-between transition-colors cursor-pointer focus:outline-none ' +
        heightClass() +
        ' ' +
        (open() ? 'border-[#0D74FF]' : 'border-[#E2E6EE]')
      "
      [attr.aria-expanded]="open()"
      aria-haspopup="listbox"
    >
      <span
        [class]="
          'truncate text-[12.5px] ' +
          (value() ? 'text-[#111827] font-medium' : 'text-[#4B5563]')
        "
      >
        {{ value() || placeholder() }}
      </span>
      <mat-icon
        [class]="
          '!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150 ' +
          (open() ? 'rotate-180 text-[#0D74FF]' : '')
        "
      >
        keyboard_arrow_down
      </mat-icon>
    </button>

    @if (open()) {
      <div
        class="absolute left-0 top-full mt-1.5 w-full min-w-[215px] rounded-xl border border-[#EAEDF2] bg-white shadow-[0_12px_28px_rgba(15,23,42,0.12)] p-3 z-40"
        role="listbox"
      >
        <div class="relative mb-2">
          <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            search
          </mat-icon>
          <input
            type="text"
            [value]="searchQuery()"
            (input)="onSearchInput($event)"
            [placeholder]="searchPlaceholder()"
            class="w-full h-9 rounded-lg border border-[#E2E6EE] bg-white pl-9 pr-3 text-[12.5px] text-[#111827] placeholder:text-[#4B5563] focus:outline-none focus:border-[#0D74FF]"
          />
        </div>

        <div class="max-h-[210px] overflow-y-auto space-y-0.5 pr-0.5">
          @for (item of filteredOptions(); track item) {
            <button
              type="button"
              (click)="selectOption(item)"
              [class]="
                'w-full text-left px-2 py-2 rounded-lg text-[13.5px] transition-colors cursor-pointer flex items-center justify-between ' +
                (value() === item
                  ? 'bg-[#EFF6FF] text-[#0D74FF] font-semibold'
                  : 'text-[#111827] hover:bg-[#F8FAFC]')
              "
              role="option"
              [attr.aria-selected]="value() === item"
            >
              <span class="truncate">{{ item }}</span>
              @if (value() === item) {
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#0D74FF] shrink-0">check</mat-icon>
              }
            </button>
          } @empty {
            <div class="px-2 py-3 text-[12px] text-[#7E869A] text-center">No matches found</div>
          }
        </div>
      </div>
    }
  `,
})
export class SearchableSelect {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly options = input.required<string[]>();
  readonly placeholder = input('Select...');
  readonly value = input('');
  readonly inputId = input('');
  readonly searchPlaceholder = input('Search for...');
  readonly heightClass = input('h-10');

  readonly valueChange = output<string>();

  readonly open = signal(false);
  readonly searchQuery = signal('');

  readonly filteredOptions = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.options();
    if (!q) return list;
    return list.filter((opt) => opt.toLowerCase().includes(q));
  });

  toggle(): void {
    const next = !this.open();
    this.open.set(next);
    if (!next) {
      this.searchQuery.set('');
    }
  }

  close(): void {
    if (this.open()) {
      this.open.set(false);
      this.searchQuery.set('');
    }
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
  }

  selectOption(item: string): void {
    const nextValue = this.value() === item ? '' : item;
    this.valueChange.emit(nextValue);
    this.open.set(false);
    this.searchQuery.set('');
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) return;
    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.open.set(false);
      this.searchQuery.set('');
    }
  }
}

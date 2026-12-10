import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

type PickerMode = 'day' | 'month' | 'year';

interface SimpleDate {
  year: number;
  month: number; // 0-11
  day: number; // 1-31
}

interface SimpleMonth {
  year: number;
  month: number; // 0-11
}

interface CalendarCell {
  date: SimpleDate;
  inCurrentMonth: boolean;
  key: number;
}

@Component({
  selector: 'app-date-range-picker',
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
      aria-haspopup="dialog"
    >
      <span
        [class]="
          'truncate text-[12.5px] ' +
          (value() ? 'text-[#111827] font-medium' : 'text-[#9CA3AF]')
        "
      >
        {{ value() || placeholder() }}
      </span>
      <mat-icon
        class="!text-[16px] !w-[16px] !h-[16px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
      >
        calendar_today
      </mat-icon>
    </button>

    @if (open()) {
      <div
        [class]="
          'absolute top-full mt-1.5 w-[312px] rounded-xl border border-[#EAEDF2] bg-white shadow-[0_12px_28px_rgba(15,23,42,0.14)] p-3.5 z-50 ' +
          (align() === 'right' ? 'right-0' : 'left-0')
        "
        role="dialog"
        aria-label="Select Date Duration"
      >
        <!-- Granularity Switcher: Day / Month / Year -->
        <div class="p-1 bg-[#F4F6F9] rounded-xl grid grid-cols-3 gap-1">
          <button
            type="button"
            (click)="setMode('day')"
            [class]="
              'py-1.5 rounded-lg text-[11.5px] font-semibold transition-all cursor-pointer ' +
              (mode() === 'day'
                ? 'bg-white text-[#1E2B58] shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                : 'text-[#6B7280] hover:text-[#111827]')
            "
          >
            Day
          </button>
          <button
            type="button"
            (click)="setMode('month')"
            [class]="
              'py-1.5 rounded-lg text-[11.5px] font-semibold transition-all cursor-pointer ' +
              (mode() === 'month'
                ? 'bg-white text-[#1E2B58] shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                : 'text-[#6B7280] hover:text-[#111827]')
            "
          >
            Month
          </button>
          <button
            type="button"
            (click)="setMode('year')"
            [class]="
              'py-1.5 rounded-lg text-[11.5px] font-semibold transition-all cursor-pointer ' +
              (mode() === 'year'
                ? 'bg-white text-[#1E2B58] shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                : 'text-[#6B7280] hover:text-[#111827]')
            "
          >
            Year
          </button>
        </div>

        <!-- Duration (From - To) Summary -->
        <div class="mt-2.5 grid grid-cols-2 gap-2">
          <div class="rounded-lg border border-[#E2E6EE] bg-[#F8FAFC] px-2.5 py-1.5">
            <div class="text-[10px] font-medium text-[#7E869A] uppercase tracking-wide">From</div>
            <div class="text-[11.5px] font-semibold text-[#111827] tabular-nums truncate">
              {{ fromLabel() || 'Select start' }}
            </div>
          </div>
          <div class="rounded-lg border border-[#E2E6EE] bg-[#F8FAFC] px-2.5 py-1.5">
            <div class="text-[10px] font-medium text-[#7E869A] uppercase tracking-wide">To</div>
            <div class="text-[11.5px] font-semibold text-[#111827] tabular-nums truncate">
              {{ toLabel() || 'Select end' }}
            </div>
          </div>
        </div>

        @if (durationLabel(); as dur) {
          <div class="mt-1.5 text-center text-[11px] font-semibold text-[#0D74FF]">
            Duration: {{ dur }}
          </div>
        }

        <!-- DAY MODE -->
        @if (mode() === 'day') {
          <div class="mt-3">
            <div class="flex items-center justify-between pb-2.5 border-b border-[#F1F3F7]">
              <button
                type="button"
                (click)="shiftViewMonth(-1)"
                class="w-7 h-7 rounded-lg hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center cursor-pointer"
                aria-label="Previous month"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chevron_left</mat-icon>
              </button>

              <div class="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#334155]">
                <button
                  type="button"
                  (click)="setMode('month')"
                  class="px-1.5 py-0.5 rounded hover:bg-[#EFF6FF] hover:text-[#0D74FF] transition-colors cursor-pointer"
                >
                  {{ fullMonths[viewMonth()] }}
                </button>
                <button
                  type="button"
                  (click)="setMode('year')"
                  class="px-1.5 py-0.5 rounded hover:bg-[#EFF6FF] hover:text-[#0D74FF] transition-colors cursor-pointer tabular-nums"
                >
                  {{ viewYear() }}
                </button>
              </div>

              <button
                type="button"
                (click)="shiftViewMonth(1)"
                class="w-7 h-7 rounded-lg hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center cursor-pointer"
                aria-label="Next month"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chevron_right</mat-icon>
              </button>
            </div>

            <!-- Weekday Headers -->
            <div class="grid grid-cols-7 text-center text-[11.5px] font-bold text-[#111827] mt-2.5 mb-1">
              @for (wd of weekdays; track wd) {
                <div class="py-1">{{ wd }}</div>
              }
            </div>

            <!-- Day Cells -->
            <div class="grid grid-cols-7 gap-y-0.5 text-center">
              @for (cell of calendarCells(); track cell.key) {
                <button
                  type="button"
                  (click)="selectDay(cell.date)"
                  [class]="dayCellClass(cell)"
                >
                  {{ cell.date.day }}
                </button>
              }
            </div>
          </div>
        }

        <!-- MONTH MODE -->
        @if (mode() === 'month') {
          <div class="mt-3">
            <div class="flex items-center justify-between pb-2.5 border-b border-[#F1F3F7]">
              <button
                type="button"
                (click)="shiftViewYear(-1)"
                class="w-7 h-7 rounded-lg hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center cursor-pointer"
                aria-label="Previous year"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chevron_left</mat-icon>
              </button>

              <button
                type="button"
                (click)="setMode('year')"
                class="px-2 py-0.5 rounded text-[13.5px] font-semibold text-[#334155] hover:bg-[#EFF6FF] hover:text-[#0D74FF] transition-colors tabular-nums cursor-pointer"
              >
                {{ viewYear() }}
              </button>

              <button
                type="button"
                (click)="shiftViewYear(1)"
                class="w-7 h-7 rounded-lg hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center cursor-pointer"
                aria-label="Next year"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chevron_right</mat-icon>
              </button>
            </div>

            <div class="grid grid-cols-3 gap-2 mt-3">
              @for (m of shortMonths; track m; let idx = $index) {
                <button
                  type="button"
                  (click)="selectMonth(idx)"
                  [class]="monthCellClass(idx)"
                >
                  {{ m }}
                </button>
              }
            </div>
          </div>
        }

        <!-- YEAR MODE -->
        @if (mode() === 'year') {
          <div class="mt-3">
            <div class="flex items-center justify-between pb-2.5 border-b border-[#F1F3F7]">
              <button
                type="button"
                (click)="shiftDecade(-10)"
                class="w-7 h-7 rounded-lg hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center cursor-pointer"
                aria-label="Previous decade"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chevron_left</mat-icon>
              </button>

              <span class="text-[13.5px] font-semibold text-[#334155] tabular-nums">
                {{ decadeStart() }} - {{ decadeStart() + 9 }}
              </span>

              <button
                type="button"
                (click)="shiftDecade(10)"
                class="w-7 h-7 rounded-lg hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center cursor-pointer"
                aria-label="Next decade"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chevron_right</mat-icon>
              </button>
            </div>

            <div class="grid grid-cols-2 gap-2 mt-3">
              @for (yr of decadeYears(); track yr) {
                <button
                  type="button"
                  (click)="selectYear(yr)"
                  [class]="yearCellClass(yr)"
                >
                  {{ yr }}
                </button>
              }
            </div>
          </div>
        }

        <!-- Footer Actions -->
        <div class="mt-3 pt-2.5 border-t border-[#F1F3F7] flex items-center justify-between text-[12px]">
          <button
            type="button"
            (click)="selectToday()"
            class="font-semibold text-[#0D74FF] hover:text-[#0A62DC] cursor-pointer"
          >
            Today
          </button>
          <div class="flex items-center gap-3">
            <button
              type="button"
              (click)="clearSelection()"
              class="font-semibold text-[#0D74FF] hover:text-[#0A62DC] cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              (click)="close()"
              class="px-3 py-1 rounded-lg bg-[#0D74FF] hover:bg-[#0A62DC] text-white font-semibold cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class DateRangePicker {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly value = input('');
  readonly placeholder = input('Date');
  readonly inputId = input('');
  readonly heightClass = input('h-10');
  readonly align = input<'left' | 'right'>('right');

  readonly valueChange = output<string>();

  readonly open = signal(false);
  readonly mode = signal<PickerMode>('day');

  // Calendar viewport state
  readonly viewYear = signal(2024);
  readonly viewMonth = signal(0); // January 2024 matching dashboard seed dates
  readonly decadeStart = signal(2020);

  // Day duration state
  readonly dayFrom = signal<SimpleDate | null>(null);
  readonly dayTo = signal<SimpleDate | null>(null);

  // Month duration state
  readonly monthFrom = signal<SimpleMonth | null>(null);
  readonly monthTo = signal<SimpleMonth | null>(null);

  // Year duration state
  readonly yearFrom = signal<number | null>(null);
  readonly yearTo = signal<number | null>(null);

  readonly weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  readonly shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  readonly fullMonths = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  readonly decadeYears = computed(() =>
    Array.from({ length: 10 }, (_, i) => this.decadeStart() + i)
  );

  readonly calendarCells = computed<CalendarCell[]>(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells: CalendarCell[] = [];

    for (let i = firstWeekday - 1; i >= 0; i--) {
      const prevMonth = month === 0 ? 11 : month - 1;
      const prevYear = month === 0 ? year - 1 : year;
      const d = { year: prevYear, month: prevMonth, day: prevMonthDays - i };
      cells.push({ date: d, inCurrentMonth: false, key: this.dayKey(d) });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = { year, month, day };
      cells.push({ date: d, inCurrentMonth: true, key: this.dayKey(d) });
    }

    const remaining = 42 - cells.length;
    for (let day = 1; day <= remaining; day++) {
      const nextMonth = month === 11 ? 0 : month + 1;
      const nextYear = month === 11 ? year + 1 : year;
      const d = { year: nextYear, month: nextMonth, day };
      cells.push({ date: d, inCurrentMonth: false, key: this.dayKey(d) });
    }

    return cells;
  });

  readonly fromLabel = computed(() => {
    const m = this.mode();
    if (m === 'day') {
      const f = this.dayFrom();
      return f ? this.formatDay(f) : '';
    }
    if (m === 'month') {
      const f = this.monthFrom();
      return f ? `${this.shortMonths[f.month]} ${f.year}` : '';
    }
    const yf = this.yearFrom();
    return yf !== null ? String(yf) : '';
  });

  readonly toLabel = computed(() => {
    const m = this.mode();
    if (m === 'day') {
      const t = this.dayTo();
      return t ? this.formatDay(t) : '';
    }
    if (m === 'month') {
      const t = this.monthTo();
      return t ? `${this.shortMonths[t.month]} ${t.year}` : '';
    }
    const yt = this.yearTo();
    return yt !== null ? String(yt) : '';
  });

  readonly durationLabel = computed(() => {
    const m = this.mode();
    if (m === 'day') {
      const f = this.dayFrom();
      const t = this.dayTo();
      if (!f || !t) return '';
      const msPerDay = 86400000;
      const start = Date.UTC(f.year, f.month, f.day);
      const end = Date.UTC(t.year, t.month, t.day);
      const days = Math.round((end - start) / msPerDay) + 1;
      return `${days} ${days === 1 ? 'day' : 'days'}`;
    }
    if (m === 'month') {
      const f = this.monthFrom();
      const t = this.monthTo();
      if (!f || !t) return '';
      const months = (t.year - f.year) * 12 + (t.month - f.month) + 1;
      return `${months} ${months === 1 ? 'month' : 'months'}`;
    }
    const yf = this.yearFrom();
    const yt = this.yearTo();
    if (yf === null || yt === null) return '';
    const years = yt - yf + 1;
    return `${years} ${years === 1 ? 'year' : 'years'}`;
  });

  constructor() {
    effect(() => {
      const current = this.value().trim();
      if (!current) {
        this.resetInternalRanges();
        return;
      }
      this.syncFromValue(current);
    });
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    if (this.open()) {
      this.open.set(false);
    }
  }

  setMode(next: PickerMode): void {
    this.mode.set(next);
    if (next === 'year') {
      this.decadeStart.set(Math.floor(this.viewYear() / 10) * 10);
    }
  }

  shiftViewMonth(delta: number): void {
    const total = this.viewYear() * 12 + this.viewMonth() + delta;
    this.viewYear.set(Math.floor(total / 12));
    this.viewMonth.set(((total % 12) + 12) % 12);
  }

  shiftViewYear(delta: number): void {
    this.viewYear.update((y) => y + delta);
  }

  shiftDecade(delta: number): void {
    this.decadeStart.update((d) => d + delta);
  }

  selectDay(picked: SimpleDate): void {
    this.viewYear.set(picked.year);
    this.viewMonth.set(picked.month);

    const currentFrom = this.dayFrom();
    const currentTo = this.dayTo();

    if (!currentFrom || currentTo) {
      this.dayFrom.set(picked);
      this.dayTo.set(null);
      this.valueChange.emit(this.formatDay(picked));
      return;
    }

    if (this.dayKey(picked) < this.dayKey(currentFrom)) {
      this.dayFrom.set(picked);
      this.dayTo.set(currentFrom);
      this.valueChange.emit(`${this.formatDay(picked)} - ${this.formatDay(currentFrom)}`);
    } else {
      this.dayTo.set(picked);
      this.valueChange.emit(`${this.formatDay(currentFrom)} - ${this.formatDay(picked)}`);
    }
  }

  selectMonth(monthIdx: number): void {
    const picked: SimpleMonth = { year: this.viewYear(), month: monthIdx };
    const currentFrom = this.monthFrom();
    const currentTo = this.monthTo();

    if (!currentFrom || currentTo) {
      this.monthFrom.set(picked);
      this.monthTo.set(null);
      this.valueChange.emit(`${this.shortMonths[picked.month]} ${picked.year}`);
      return;
    }

    if (this.monthKey(picked) < this.monthKey(currentFrom)) {
      this.monthFrom.set(picked);
      this.monthTo.set(currentFrom);
      this.valueChange.emit(
        `${this.shortMonths[picked.month]} ${picked.year} - ${this.shortMonths[currentFrom.month]} ${currentFrom.year}`
      );
    } else {
      this.monthTo.set(picked);
      this.valueChange.emit(
        `${this.shortMonths[currentFrom.month]} ${currentFrom.year} - ${this.shortMonths[picked.month]} ${picked.year}`
      );
    }
  }

  selectYear(yr: number): void {
    this.viewYear.set(yr);
    const currentFrom = this.yearFrom();
    const currentTo = this.yearTo();

    if (currentFrom === null || currentTo !== null) {
      this.yearFrom.set(yr);
      this.yearTo.set(null);
      this.valueChange.emit(String(yr));
      return;
    }

    if (yr < currentFrom) {
      this.yearFrom.set(yr);
      this.yearTo.set(currentFrom);
      this.valueChange.emit(`${yr} - ${currentFrom}`);
    } else {
      this.yearTo.set(yr);
      this.valueChange.emit(`${currentFrom} - ${yr}`);
    }
  }

  selectToday(): void {
    const now = new Date();
    const today: SimpleDate = {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
    };
    this.viewYear.set(today.year);
    this.viewMonth.set(today.month);
    this.decadeStart.set(Math.floor(today.year / 10) * 10);

    const m = this.mode();
    if (m === 'day') {
      this.dayFrom.set(today);
      this.dayTo.set(today);
      this.valueChange.emit(`${this.formatDay(today)} - ${this.formatDay(today)}`);
    } else if (m === 'month') {
      const cur: SimpleMonth = { year: today.year, month: today.month };
      this.monthFrom.set(cur);
      this.monthTo.set(cur);
      this.valueChange.emit(`${this.shortMonths[cur.month]} ${cur.year}`);
    } else {
      this.yearFrom.set(today.year);
      this.yearTo.set(today.year);
      this.valueChange.emit(String(today.year));
    }
  }

  clearSelection(): void {
    this.resetInternalRanges();
    this.valueChange.emit('');
  }

  dayCellClass(cell: CalendarCell): string {
    const f = this.dayFrom();
    const t = this.dayTo();
    const fk = f ? this.dayKey(f) : -1;
    const tk = t ? this.dayKey(t) : -1;
    const isStart = fk === cell.key;
    const isEnd = tk === cell.key;
    const inRange = fk !== -1 && tk !== -1 && cell.key > fk && cell.key < tk;

    const base = 'h-8 w-full text-[12px] font-medium flex items-center justify-center transition-colors cursor-pointer tabular-nums ';
    if (isStart || isEnd) {
      return `${base}rounded-full bg-[#0D74FF] text-white font-semibold`;
    }
    if (inRange) {
      return `${base}bg-[#EFF6FF] text-[#1E2B58] font-semibold`;
    }
    if (!cell.inCurrentMonth) {
      return `${base}rounded-full text-[#94A3B8] hover:bg-[#F8FAFC]`;
    }
    return `${base}rounded-full text-[#111827] hover:bg-[#EFF6FF] hover:text-[#0D74FF]`;
  }

  monthCellClass(monthIdx: number): string {
    const key = this.monthKey({ year: this.viewYear(), month: monthIdx });
    const f = this.monthFrom();
    const t = this.monthTo();
    const fk = f ? this.monthKey(f) : -1;
    const tk = t ? this.monthKey(t) : -1;
    const isEndpoint = key === fk || key === tk;
    const inRange = fk !== -1 && tk !== -1 && key > fk && key < tk;

    const base = 'h-9 rounded-lg text-[12.5px] font-medium transition-colors cursor-pointer ';
    if (isEndpoint) {
      return `${base}bg-[#0D74FF] text-white font-semibold`;
    }
    if (inRange) {
      return `${base}bg-[#EFF6FF] text-[#1E2B58] font-semibold`;
    }
    return `${base}text-[#111827] hover:bg-[#F1F5FF] hover:text-[#0D74FF]`;
  }

  yearCellClass(yr: number): string {
    const f = this.yearFrom();
    const t = this.yearTo();
    const isEndpoint = yr === f || yr === t;
    const inRange = f !== null && t !== null && yr > f && yr < t;

    const base = 'h-9 rounded-lg text-[12.5px] font-medium tabular-nums transition-colors cursor-pointer ';
    if (isEndpoint) {
      return `${base}bg-[#0D74FF] text-white font-semibold`;
    }
    if (inRange) {
      return `${base}bg-[#EFF6FF] text-[#1E2B58] font-semibold`;
    }
    return `${base}text-[#111827] hover:bg-[#F1F5FF] hover:text-[#0D74FF]`;
  }

  onDocumentClick(event: Event): void {
    if (!this.open()) return;
    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.open.set(false);
    }
  }

  private resetInternalRanges(): void {
    this.dayFrom.set(null);
    this.dayTo.set(null);
    this.monthFrom.set(null);
    this.monthTo.set(null);
    this.yearFrom.set(null);
    this.yearTo.set(null);
  }

  private dayKey(d: SimpleDate): number {
    return d.year * 10000 + d.month * 100 + d.day;
  }

  private monthKey(m: SimpleMonth): number {
    return m.year * 12 + m.month;
  }

  private formatDay(d: SimpleDate): string {
    const dd = String(d.day).padStart(2, '0');
    const mm = String(d.month + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.year}`;
  }

  private syncFromValue(raw: string): void {
    const parts = raw.split(/\s*-\s*/);
    const start = this.parseDay(parts[0]);
    if (!start) {
      return;
    }
    const end = parts[1] ? this.parseDay(parts[1]) : null;
    this.mode.set('day');
    this.dayFrom.set(start);
    this.dayTo.set(end);
    this.viewYear.set(start.year);
    this.viewMonth.set(start.month);
  }

  private parseDay(text: string): SimpleDate | null {
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
    if (!match) {
      return null;
    }
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = Number(match[3]);
    if (month < 0 || month > 11 || day < 1 || day > 31) {
      return null;
    }
    return { year, month, day };
  }
}

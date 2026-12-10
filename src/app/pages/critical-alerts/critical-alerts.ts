import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CriticalAlertRecord, HealthTrackStore } from '../../data/health-track.store';
import { DarkTooltip } from '../../shared/dark-tooltip';
import { DateRangePicker } from '../../shared/date-range-picker';

type AlertSortField =
  | 'ruleName'
  | 'hospital'
  | 'division'
  | 'surveyName'
  | 'questionAndAnswer'
  | 'surveyorName'
  | 'raisedAt';

@Component({
  selector: 'app-critical-alerts-page',
  imports: [ReactiveFormsModule, MatIconModule, DarkTooltip, DateRangePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <!-- Top Filter Bar Card -->
      <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <form [formGroup]="filterForm" class="flex flex-wrap items-center gap-3 flex-1">
          <div class="relative w-full sm:w-[220px]">
            <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </mat-icon>
            <input
              type="text"
              formControlName="search"
              (input)="onSearchChange(filterForm.controls.search.value)"
              placeholder="Search for..."
              aria-label="Search critical alerts"
              class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-9 pr-3 text-[12.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0D74FF]"
            />
          </div>

          <div class="relative w-full sm:w-[240px]">
            <select
              formControlName="ruleName"
              (change)="onRuleChange(filterForm.controls.ruleName.value)"
              aria-label="Filter by alert type"
              class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-8 text-[12.5px] text-[#111827] appearance-none focus:outline-none focus:border-[#0D74FF]"
            >
              <option value="">All</option>
              @for (rule of ruleOptions(); track rule) {
                <option [value]="rule">{{ rule }}</option>
              }
            </select>
            <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
              keyboard_arrow_down
            </mat-icon>
          </div>

          <div class="w-full sm:w-[220px]">
            <app-date-range-picker
              inputId="critical-alerts-date"
              placeholder="dd/mm/yyyy - dd/mm/yyyy"
              [value]="dateFilter()"
              (valueChange)="onDateChange($event)"
              align="left"
            />
          </div>
        </form>

        <button
          type="button"
          (click)="resetFilters()"
          class="w-9 h-9 rounded-lg text-[#0D74FF] hover:bg-[#EFF6FF] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title="Reset filters"
          aria-label="Reset filters"
        >
          <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">refresh</mat-icon>
        </button>
      </div>

      <!-- Flat Alerts Table Card -->
      <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('ruleName')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Alert</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('hospital')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Facility</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('division')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Division</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('surveyName')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Survey</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('questionAndAnswer')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Question and answer</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('surveyorName')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Surveyor</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('raisedAt')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Date</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
              @for (item of pagedRows(); track item.id) {
                <tr class="hover:bg-[#F8FAFC] transition-colors">
                  <td class="py-3.5 px-4 font-medium">
                    <app-dark-tooltip [text]="item.ruleName" [onlyWhenTruncated]="true" [placement]="$first ? 'bottom' : 'top'">
                      <span class="block max-w-[200px] truncate cursor-default">{{ item.ruleName }}</span>
                    </app-dark-tooltip>
                  </td>
                  <td class="py-3.5 px-4 text-[#374151]">
                    <app-dark-tooltip [text]="item.hospital" [onlyWhenTruncated]="true" [placement]="$first ? 'bottom' : 'top'">
                      <span class="block max-w-[155px] truncate cursor-default">{{ item.hospital }}</span>
                    </app-dark-tooltip>
                  </td>
                  <td class="py-3.5 px-4 text-[#374151]">
                    <app-dark-tooltip [text]="item.division" [onlyWhenTruncated]="true" [placement]="$first ? 'bottom' : 'top'">
                      <span class="block max-w-[140px] truncate cursor-default">{{ item.division }}</span>
                    </app-dark-tooltip>
                  </td>
                  <td class="py-3.5 px-4 text-[#374151]">
                    <app-dark-tooltip [text]="item.surveyName" [onlyWhenTruncated]="true" [placement]="$first ? 'bottom' : 'top'">
                      <span class="block max-w-[160px] truncate cursor-default">{{ item.surveyName }}</span>
                    </app-dark-tooltip>
                  </td>
                  <td class="py-3.5 px-4 text-[#374151]">
                    <app-dark-tooltip
                      [text]="formatQuestionAndAnswer(item)"
                      [onlyWhenTruncated]="true"
                      [placement]="$first ? 'bottom' : 'top'"
                    >
                      <span class="block max-w-[250px] truncate cursor-default">{{ formatQuestionAndAnswer(item) }}</span>
                    </app-dark-tooltip>
                  </td>
                  <td class="py-3.5 px-4 text-[#374151]">
                    <app-dark-tooltip [text]="item.surveyorName" [onlyWhenTruncated]="true" [placement]="$first ? 'bottom' : 'top'">
                      <span class="block max-w-[130px] truncate cursor-default">{{ item.surveyorName }}</span>
                    </app-dark-tooltip>
                  </td>
                  <td class="py-3.5 px-4 tabular-nums text-[#374151] whitespace-nowrap">{{ item.raisedAt }}</td>
                  <td class="py-3.5 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      (click)="openSurvey(item)"
                      class="text-[#0D74FF] hover:text-[#0A62DC] underline font-medium cursor-pointer"
                    >
                      Survey
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="py-10 text-center text-[13px] text-[#7E869A]">
                    No critical alerts match your search criteria.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination Footer -->
        <div class="px-5 py-3.5 border-t border-[#F1F3F7] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#6B7280]">
          <div class="flex items-center gap-2.5">
            <span>Show</span>
            <select
              [value]="pageSize()"
              (change)="onPageSizeChange($event)"
              aria-label="Rows per page"
              class="h-7 px-2 rounded-md border border-[#E2E6EE] bg-white text-[#111827] font-medium focus:outline-none focus:border-[#0D74FF]"
            >
              <option value="10">10</option>
              <option value="5">5</option>
            </select>
            <span class="text-[#94A3B8]">
              Showing data {{ pagedRows().length }} entities of {{ sortedRows().length }} entities
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              (click)="prevPage()"
              [disabled]="safePage() <= 1"
              class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-default"
              aria-label="Previous page"
            >
              &lsaquo;
            </button>
            @for (page of pageNumbers(); track page) {
              <button
                type="button"
                (click)="goToPage(page)"
                [class]="
                  'w-7 h-7 rounded-md text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer ' +
                  (safePage() === page
                    ? 'bg-[#0D74FF] text-white'
                    : 'border border-[#E2E6EE] text-[#4B5563] hover:bg-slate-50')
                "
              >
                {{ page }}
              </button>
            }
            <button
              type="button"
              (click)="nextPage()"
              [disabled]="safePage() >= totalPages()"
              class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-default"
              aria-label="Next page"
            >
              &rsaquo;
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CriticalAlertsPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);

  readonly searchTerm = signal('');
  readonly ruleFilter = signal('');
  readonly dateFilter = signal('');
  readonly sortField = signal<AlertSortField>('raisedAt');
  readonly sortAsc = signal(false);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    ruleName: new FormControl('', { nonNullable: true }),
  });

  readonly ruleOptions = computed(() => this.store.getCriticalAlertRuleNames());

  readonly filteredRows = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const rule = this.ruleFilter().trim();
    const dateRange = this.store.parseDateRange(this.dateFilter());

    return this.store.getSortedCriticalAlerts().filter((item) => {
      if (rule && item.ruleName !== rule) {
        return false;
      }

      if (dateRange) {
        const key = this.store.parseDisplayDateKey(item.raisedAt);
        if (key === null || key < dateRange.start || key > dateRange.end) {
          return false;
        }
      }

      if (query) {
        const haystack = [
          item.ruleName,
          item.hospital,
          item.division,
          item.surveyName,
          item.questionText,
          item.answer,
          item.surveyorName,
          item.raisedAt,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }

      return true;
    });
  });

  readonly sortedRows = computed(() => {
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    return [...this.filteredRows()].sort((a, b) => {
      if (field === 'raisedAt') {
        const ka = this.store.parseDisplayDateKey(a.raisedAt) ?? 0;
        const kb = this.store.parseDisplayDateKey(b.raisedAt) ?? 0;
        return (ka - kb) * dir;
      }
      if (field === 'questionAndAnswer') {
        return (
          this.formatQuestionAndAnswer(a).localeCompare(this.formatQuestionAndAnswer(b)) * dir
        );
      }
      return String(a[field]).localeCompare(String(b[field])) * dir;
    });
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.sortedRows().length / this.pageSize()))
  );

  readonly safePage = computed(() => Math.min(this.activePage(), this.totalPages()));

  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1)
  );

  readonly pagedRows = computed(() => {
    const start = (this.safePage() - 1) * this.pageSize();
    return this.sortedRows().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.store.breadcrumbs.set(['Reports', 'Overview', 'Critical alerts']);
    this.store.headerAction.set(null);
  }

  formatQuestionAndAnswer(item: CriticalAlertRecord): string {
    return `${item.questionText} = ${item.answer}`;
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.activePage.set(1);
  }

  onRuleChange(value: string): void {
    this.ruleFilter.set(value);
    this.activePage.set(1);
  }

  onDateChange(value: string): void {
    this.dateFilter.set(value);
    this.activePage.set(1);
  }

  toggleSort(field: AlertSortField): void {
    if (this.sortField() === field) {
      this.sortAsc.update((v) => !v);
    } else {
      this.sortField.set(field);
      this.sortAsc.set(field !== 'raisedAt');
    }
    this.activePage.set(1);
  }

  onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.pageSize.set(Number(target.value) || 10);
    this.activePage.set(1);
  }

  resetFilters(): void {
    this.filterForm.reset({ search: '', ruleName: '' });
    this.searchTerm.set('');
    this.ruleFilter.set('');
    this.dateFilter.set('');
    this.activePage.set(1);
  }

  goToPage(page: number): void {
    this.activePage.set(Math.min(Math.max(1, page), this.totalPages()));
  }

  prevPage(): void {
    this.goToPage(this.safePage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.safePage() + 1);
  }

  openSurvey(alert: CriticalAlertRecord): void {
    this.router.navigate(['/survey-details', alert.surveyId], {
      queryParams: { alert: alert.id },
    });
  }
}

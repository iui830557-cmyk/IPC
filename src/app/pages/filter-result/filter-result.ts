import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  EMPTY_OVERVIEW_FILTER,
  HealthTrackStore,
  OverviewFilterState,
  OverviewSurveyRecord,
} from '../../data/health-track.store';
import { DarkTooltip } from '../../shared/dark-tooltip';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';

type FilterSortField = 'surveyName' | 'surveyorName' | 'submittedAt' | 'relatedTo';

@Component({
  selector: 'app-filter-result-page',
  imports: [ReactiveFormsModule, MatIconModule, DarkTooltip, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid grid-cols-1 xl:grid-cols-[1fr_272px] gap-4 items-start">
      <!-- Filtered Surveys Table Card -->
      <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden min-w-0">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                <th class="py-3.5 px-3.5 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('surveyName')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Show Surveys</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-3.5 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('surveyorName')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Surveyor</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-3.5 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('submittedAt')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Submitted at</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-3.5 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('relatedTo')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Related to</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-3.5 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
              @if (isLoading()) {
                <tr>
                  <td colspan="5" class="py-14 px-5 text-center">
                    <div class="inline-flex items-center gap-2.5 text-[13px] text-[#6B7280]">
                      <span class="w-4 h-4 rounded-full border-2 border-[#0D74FF]/25 border-t-[#0D74FF] animate-spin"></span>
                      <span>Loading surveys...</span>
                    </div>
                  </td>
                </tr>
              } @else {
                @for (row of pagedRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-3.5 font-medium">
                      <app-dark-tooltip
                        [text]="row.surveyName"
                        [placement]="$first ? 'bottom' : 'top'"
                        [onlyWhenTruncated]="true"
                      >
                        <span class="block max-w-[175px] truncate cursor-default">{{ row.surveyName }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 text-[#374151]">
                      <app-dark-tooltip
                        [text]="row.surveyorName"
                        [placement]="$first ? 'bottom' : 'top'"
                        [onlyWhenTruncated]="true"
                      >
                        <span class="block max-w-[160px] truncate cursor-default">{{ row.surveyorName }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 whitespace-nowrap text-[#374151] tabular-nums">{{ row.submittedAt }}</td>
                    <td class="py-3.5 px-3.5 text-[#374151]">
                      <app-dark-tooltip
                        [text]="relatedTo(row)"
                        [placement]="$first ? 'bottom' : 'top'"
                        [onlyWhenTruncated]="true"
                      >
                        <span class="block max-w-[235px] truncate cursor-default">{{ relatedTo(row) }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 text-center">
                      <button
                        type="button"
                        (click)="openSurveyDetails()"
                        class="w-7 h-7 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                        title="View survey"
                        aria-label="View survey"
                      >
                        <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">visibility</mat-icon>
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="py-14 px-5 text-center">
                      <div class="flex flex-col items-center justify-center gap-2.5">
                        <p class="text-[13.5px] font-medium text-[#4B5563]">No surveys match the selected filters</p>
                        <button
                          type="button"
                          (click)="resetFilters()"
                          class="px-3.5 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] text-[12.5px] font-medium transition-colors cursor-pointer"
                        >
                          Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                }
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
              class="h-7 px-2 rounded-md border border-[#E2E6EE] bg-white text-[#111827] font-medium focus:outline-none focus:border-[#0D74FF]"
            >
              <option value="10">10</option>
              <option value="5">5</option>
            </select>
            <span class="text-[#94A3B8]">
              Showing data {{ isLoading() ? 0 : pagedRows().length }} entities of {{ isLoading() ? 0 : sortedRows().length }} entities
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              (click)="prevPage()"
              [disabled]="activePage() <= 1 || isLoading()"
              class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer disabled:opacity-45 disabled:cursor-default"
              aria-label="Previous page"
            >
              &lsaquo;
            </button>
            @for (item of pageNumbers(); track $index) {
              @if (item === 'ellipsis') {
                <span class="px-1 text-[#94A3B8]">...</span>
              } @else {
                <button
                  type="button"
                  (click)="goToPage(item)"
                  [disabled]="isLoading()"
                  [class]="
                    'w-7 h-7 rounded-md text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer ' +
                    (activePage() === item
                      ? 'bg-[#0D74FF] text-white'
                      : 'border border-[#E2E6EE] text-[#4B5563] hover:bg-slate-50')
                  "
                >
                  {{ item }}
                </button>
              }
            }
            <button
              type="button"
              (click)="nextPage()"
              [disabled]="activePage() >= totalPages() || isLoading()"
              class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer disabled:opacity-45 disabled:cursor-default"
              aria-label="Next page"
            >
              &rsaquo;
            </button>
          </div>
        </div>
      </div>

      <!-- Right Filter Panel -->
      <aside class="bg-white rounded-2xl border border-[#EAEDF2] p-4 flex flex-col justify-between min-h-[540px]">
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-[14px] font-bold text-[#1E2B58]">Filter</h2>
            <button
              type="button"
              (click)="resetFilters()"
              class="text-[11.5px] font-medium text-[#0D74FF] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <form [formGroup]="filterForm" (ngSubmit)="applyFilter()" class="space-y-3.5">
            <div>
              <label for="filter-date" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Date</label>
              <app-date-range-picker
                inputId="filter-date"
                placeholder="dd/mm/yyyy - dd/mm/yyyy"
                [value]="dateValue()"
                (valueChange)="onDateChange($event)"
              />
            </div>

            <div>
              <label for="filter-sector" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Sector</label>
              <app-searchable-select
                inputId="filter-sector"
                placeholder="Enter sector name..."
                [options]="sectorOptions()"
                [value]="sectorValue()"
                (valueChange)="onSectorChange($event)"
              />
            </div>

            <div>
              <label for="filter-governorate" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Governorate</label>
              <app-searchable-select
                inputId="filter-governorate"
                placeholder="Enter governorate name..."
                [options]="governorateOptions()"
                [value]="governorateValue()"
                (valueChange)="onGovernorateChange($event)"
              />
            </div>

            <div>
              <label for="filter-facility" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Facilities</label>
              <app-searchable-select
                inputId="filter-facility"
                placeholder="Enter facilities name..."
                [options]="facilityOptions()"
                [value]="facilityValue()"
                (valueChange)="onFacilityChange($event)"
              />
            </div>

            <div>
              <label for="filter-surveyor" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Surveyor</label>
              <app-searchable-select
                inputId="filter-surveyor"
                placeholder="Enter surveyor name..."
                [options]="surveyorOptions()"
                [value]="surveyorValue()"
                (valueChange)="onSurveyorChange($event)"
              />
            </div>

            <div class="pt-12">
              <button
                type="submit"
                class="w-full h-10 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[13px] font-medium transition-colors cursor-pointer"
              >
                Apply Filter
              </button>
            </div>
          </form>
        </div>
      </aside>
    </div>

    @if (selectedSurvey(); as active) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <button
          type="button"
          (click)="selectedSurvey.set(null)"
          class="fixed inset-0 bg-slate-900/35 cursor-default"
          aria-label="Close modal"
        ></button>
        <div class="relative z-10 bg-white rounded-2xl border border-[#EAEDF2] max-w-md w-full p-5 shadow-xl">
          <div class="flex items-center justify-between">
            <h3 class="text-[16px] font-bold text-[#1E2B58]">Filtered Survey Details</h3>
            <button
              type="button"
              (click)="selectedSurvey.set(null)"
              class="w-7 h-7 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center text-[#64748B] cursor-pointer"
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
            </button>
          </div>
          <div class="mt-4 space-y-2.5 text-[13px]">
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Survey</span>
              <span class="font-semibold text-[#111827]">{{ active.surveyName }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Surveyor</span>
              <span class="font-medium text-[#111827]">{{ active.surveyorName }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Submitted at</span>
              <span class="font-medium text-[#111827] tabular-nums">{{ active.submittedAt }}</span>
            </div>
            <div class="flex justify-between py-1.5">
              <span class="text-[#7E869A]">Related to</span>
              <span class="font-medium text-[#111827]">{{ relatedTo(active) }}</span>
            </div>
          </div>
          <div class="mt-5 flex justify-end">
            <button
              type="button"
              (click)="selectedSurvey.set(null)"
              class="px-4 py-2 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[12.5px] font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class FilterResultPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private queryTimer: ReturnType<typeof setTimeout> | null = null;

  readonly sortField = signal<FilterSortField>('submittedAt');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);
  readonly isLoading = signal(false);
  readonly selectedSurvey = signal<OverviewSurveyRecord | null>(null);

  readonly sectorValue = signal(EMPTY_OVERVIEW_FILTER.sector);
  readonly governorateValue = signal(EMPTY_OVERVIEW_FILTER.governorate);
  readonly facilityValue = signal(EMPTY_OVERVIEW_FILTER.facility);
  readonly surveyorValue = signal(EMPTY_OVERVIEW_FILTER.surveyor);
  readonly dateValue = signal(EMPTY_OVERVIEW_FILTER.date);

  readonly appliedFilter = signal<OverviewFilterState>({ ...EMPTY_OVERVIEW_FILTER });

  readonly sectorOptions = computed(() => this.store.getSectorOptions(this.dateValue()));
  readonly governorateOptions = computed(() =>
    this.store.getGovernorateOptions(this.dateValue(), this.sectorValue())
  );
  readonly facilityOptions = computed(() =>
    this.store.getFacilityOptions(this.dateValue(), this.sectorValue(), this.governorateValue())
  );
  readonly surveyorOptions = computed(() =>
    this.store.getSurveyorOptions(
      this.dateValue(),
      this.sectorValue(),
      this.governorateValue(),
      this.facilityValue()
    )
  );

  readonly filterForm = new FormGroup({
    date: new FormControl(EMPTY_OVERVIEW_FILTER.date, { nonNullable: true }),
    sector: new FormControl(EMPTY_OVERVIEW_FILTER.sector, { nonNullable: true }),
    governorate: new FormControl(EMPTY_OVERVIEW_FILTER.governorate, { nonNullable: true }),
    facility: new FormControl(EMPTY_OVERVIEW_FILTER.facility, { nonNullable: true }),
    surveyor: new FormControl(EMPTY_OVERVIEW_FILTER.surveyor, { nonNullable: true }),
  });

  readonly filteredRows = computed(() =>
    this.store.getFilteredSurveys(this.appliedFilter())
  );

  readonly sortedRows = computed(() => {
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;
    return [...this.filteredRows()].sort((a, b) => {
      if (field === 'submittedAt') {
        const ka = this.store.parseDisplayDateKey(a.submittedAt);
        const kb = this.store.parseDisplayDateKey(b.submittedAt);
        if (ka !== null && kb !== null) {
          return (ka - kb) * dir;
        }
      }
      if (field === 'relatedTo') {
        return this.relatedTo(a).localeCompare(this.relatedTo(b)) * dir;
      }
      return a[field].localeCompare(b[field]) * dir;
    });
  });

  relatedTo(row: OverviewSurveyRecord): string {
    return `${row.governorate} - ${row.facility}`;
  }

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.sortedRows().length / this.pageSize()))
  );

  readonly pagedRows = computed(() => {
    const size = this.pageSize();
    const page = Math.min(this.activePage(), this.totalPages());
    const start = (page - 1) * size;
    return this.sortedRows().slice(start, start + size);
  });

  readonly pageNumbers = computed<(number | 'ellipsis')[]>(() => {
    const total = this.totalPages();
    const current = Math.min(this.activePage(), total);
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) {
      pages.push('ellipsis');
    }
    for (let p = start; p <= end; p++) {
      pages.push(p);
    }
    if (end < total - 1) {
      pages.push('ellipsis');
    }
    pages.push(total);
    return pages;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.queryTimer !== null) {
        clearTimeout(this.queryTimer);
        this.queryTimer = null;
      }
      this.store.overviewFilter.set({ ...EMPTY_OVERVIEW_FILTER });
    });
  }

  ngOnInit(): void {
    this.store.breadcrumbs.set(['Reports', 'Overview']);
    this.store.headerAction.set(null);

    const saved = this.store.overviewFilter();
    this.setFormValues(saved);
    this.appliedFilter.set({ ...saved });
    this.activePage.set(1);
  }

  onDateChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: value,
      sector: this.sectorValue(),
      governorate: this.governorateValue(),
      facility: this.facilityValue(),
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onSectorChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: this.dateValue(),
      sector: value,
      governorate: this.governorateValue(),
      facility: this.facilityValue(),
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onGovernorateChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: this.dateValue(),
      sector: this.sectorValue(),
      governorate: value,
      facility: this.facilityValue(),
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onFacilityChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: this.dateValue(),
      sector: this.sectorValue(),
      governorate: this.governorateValue(),
      facility: value,
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onSurveyorChange(value: string): void {
    this.surveyorValue.set(value);
    this.filterForm.controls.surveyor.setValue(value);
  }

  toggleSort(field: FilterSortField): void {
    if (this.sortField() === field) {
      this.sortAsc.update((v) => !v);
    } else {
      this.sortField.set(field);
      this.sortAsc.set(true);
    }
  }

  onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.pageSize.set(Number(target.value) || 10);
    this.activePage.set(1);
  }

  goToPage(page: number): void {
    const clamped = Math.max(1, Math.min(page, this.totalPages()));
    this.activePage.set(clamped);
  }

  prevPage(): void {
    this.activePage.update((p) => (p > 1 ? p - 1 : 1));
  }

  nextPage(): void {
    this.activePage.update((p) => (p < this.totalPages() ? p + 1 : this.totalPages()));
  }

  applyFilter(): void {
    const val = this.filterForm.getRawValue();
    this.runQuery({
      sector: val.sector,
      governorate: val.governorate,
      facility: val.facility,
      surveyor: val.surveyor,
      date: val.date,
    });
  }

  resetFilters(): void {
    this.setFormValues(EMPTY_OVERVIEW_FILTER);
    this.runQuery({ ...EMPTY_OVERVIEW_FILTER });
  }

  openSurveyDetails(): void {
    this.router.navigateByUrl('/survey-details');
  }

  private setFormValues(state: OverviewFilterState): void {
    this.sectorValue.set(state.sector);
    this.governorateValue.set(state.governorate);
    this.facilityValue.set(state.facility);
    this.surveyorValue.set(state.surveyor);
    this.dateValue.set(state.date);
    this.filterForm.setValue({
      sector: state.sector,
      governorate: state.governorate,
      facility: state.facility,
      surveyor: state.surveyor,
      date: state.date,
    });
  }

  private runQuery(nextFilter: OverviewFilterState): void {
    if (this.queryTimer !== null) {
      clearTimeout(this.queryTimer);
      this.queryTimer = null;
    }

    this.isLoading.set(true);
    this.activePage.set(1);
    this.store.overviewFilter.set({ ...nextFilter });

    this.queryTimer = setTimeout(() => {
      this.queryTimer = null;
      this.appliedFilter.set({ ...nextFilter });
      this.activePage.set(1);
      this.isLoading.set(false);
    }, 140);
  }
}

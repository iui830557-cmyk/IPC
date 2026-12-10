import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HealthTrackStore, SurveyorDetailRow } from '../../data/health-track.store';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';
import { TooltipPortalService } from '../../shared/tooltip-portal.service';

type DetailSortField =
  | 'survey'
  | 'submission'
  | 'completed'
  | 'pending'
  | 'expired'
  | 'average'
  | 'lastSubmission';

@Component({
  selector: 'app-surveyor-survey-details-page',
  imports: [ReactiveFormsModule, MatIconModule, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (chartMode()) {
        <!-- Chart View: Top 2-column (Surveys Average + Total Surveys) & Bottom (Survey Status Completed vs Expired) -->
        <div class="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-4 items-stretch">
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2 class="text-[18px] font-bold text-[#111827]">Surveys Average</h2>
              <div class="w-[145px]">
                <app-date-range-picker
                  [value]="avgDate()"
                  (valueChange)="avgDate.set($event)"
                  heightClass="h-9"
                />
              </div>
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-[#4B5563]">
              @for (bar of averageBars; track bar.legendLabel) {
                <div class="inline-flex items-center gap-1.5">
                  <span class="w-3.5 h-3.5 rounded-[4px] shrink-0" [style.backgroundColor]="bar.color"></span>
                  <span>{{ bar.legendLabel }}</span>
                </div>
              }
            </div>

            <div class="mt-6 overflow-x-auto">
              <div class="min-w-[540px] relative pt-2 pb-1">
                <div class="flex">
                  <div class="w-11 pr-2.5 flex flex-col justify-between text-right text-[11px] text-[#6B7280] tabular-nums h-[250px] -mt-2">
                    @for (tick of percentTicks; track tick) {
                      <span>{{ tick }}</span>
                    }
                  </div>
                  <div class="flex-1 grid grid-cols-10 gap-2.5 items-end h-[250px] px-2">
                    @for (bar of averageBars; track bar.xLabel) {
                      <div class="h-full flex flex-col justify-end items-center relative">
                        <button
                          type="button"
                          (mouseenter)="onChartBarEnter($event, bar.legendLabel + ': ' + bar.value + '%')"
                          (mouseleave)="onChartBarLeave()"
                          (focus)="onChartBarEnter($event, bar.legendLabel + ': ' + bar.value + '%')"
                          (blur)="onChartBarLeave()"
                          class="w-5 sm:w-6 rounded-t-[4px] hover:opacity-85 transition-opacity cursor-pointer"
                          [style.height.%]="bar.value"
                          [style.backgroundColor]="bar.color"
                          [attr.aria-label]="bar.legendLabel + ': ' + bar.value + '%'"
                        ></button>
                      </div>
                    }
                  </div>
                </div>
                <div class="flex mt-2.5">
                  <div class="w-11 shrink-0"></div>
                  <div class="flex-1 grid grid-cols-10 gap-1.5 px-2 text-center">
                    @for (bar of averageBars; track bar.xLabel) {
                      <span class="text-[10.5px] font-medium text-[#111827] truncate">{{ bar.xLabel }}</span>
                    }
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5 flex flex-col justify-between">
            <h2 class="text-[18px] font-bold text-[#111827]">Total Surveys</h2>
            <div class="my-4 flex items-center justify-center">
              <svg class="w-[205px] h-[205px]" viewBox="0 0 240 240" role="img" aria-label="Total surveys ratio">
                <g transform="translate(0, -3)">
                  <path d="M 120 120 L 32.84 84.79 A 94 94 0 0 1 211.21 97.26 Z" fill="#ECC94B" />
                  <text x="123.6" y="68.1" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="18" font-weight="700">40%</text>
                </g>
                <g transform="translate(0, 3)">
                  <path d="M 120 120 L 211.21 97.26 A 94 94 0 1 1 32.84 84.79 Z" fill="#14A34A" />
                  <text x="117.1" y="161.9" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="18" font-weight="700">60%</text>
                </g>
              </svg>
            </div>
            <div class="space-y-2 text-[12px] text-[#4B5563]">
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#14A34A] shrink-0"></span>
                <span>Completed</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#ECC94B] shrink-0"></span>
                <span>Pending</span>
              </div>
            </div>
          </section>
        </div>

        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-[18px] font-bold text-[#111827]">Survey Status</h2>
            <div class="w-[145px]">
              <app-date-range-picker
                [value]="statusDate()"
                (valueChange)="statusDate.set($event)"
                heightClass="h-9"
              />
            </div>
          </div>

          <div class="mt-4 flex flex-wrap items-center gap-4 text-[11.5px] text-[#4B5563]">
            <div class="inline-flex items-center gap-1.5">
              <span class="w-3.5 h-3.5 rounded-[4px] bg-[#14A34A] shrink-0"></span>
              <span>Completed</span>
            </div>
            <div class="inline-flex items-center gap-1.5">
              <span class="w-3.5 h-3.5 rounded-[4px] bg-[#DC2626] shrink-0"></span>
              <span>Expired</span>
            </div>
          </div>

          <div class="mt-6 overflow-x-auto">
            <div class="min-w-[700px] relative pt-2 pb-1">
              <div class="flex">
                <div class="w-11 pr-2.5 flex flex-col justify-between text-right text-[11px] text-[#6B7280] tabular-nums h-[250px] -mt-2">
                  @for (tick of countTicks; track tick) {
                    <span>{{ tick }}</span>
                  }
                </div>
                <div class="flex-1 grid grid-cols-10 gap-2.5 items-end h-[250px] px-2">
                  @for (item of store.surveyorExpiredPairedBars; track item.label + $index) {
                    <div class="h-full flex items-end justify-center gap-1 relative">
                      <button
                        type="button"
                        (mouseenter)="onChartBarEnter($event, item.label + ' (Completed): ' + item.completed)"
                        (mouseleave)="onChartBarLeave()"
                        (focus)="onChartBarEnter($event, item.label + ' (Completed): ' + item.completed)"
                        (blur)="onChartBarLeave()"
                        class="w-5 sm:w-6 rounded-t-[4px] bg-[#14A34A] hover:opacity-85 transition-opacity cursor-pointer"
                        [style.height.%]="item.completed"
                        [attr.aria-label]="item.label + ' Completed: ' + item.completed"
                      ></button>
                      <button
                        type="button"
                        (mouseenter)="onChartBarEnter($event, item.label + ' (Expired): ' + item.expired)"
                        (mouseleave)="onChartBarLeave()"
                        (focus)="onChartBarEnter($event, item.label + ' (Expired): ' + item.expired)"
                        (blur)="onChartBarLeave()"
                        class="w-3.5 sm:w-4 rounded-t-[4px] bg-[#DC2626] hover:opacity-85 transition-opacity cursor-pointer"
                        [style.height.%]="item.expired"
                        [attr.aria-label]="item.label + ' Expired: ' + item.expired"
                      ></button>
                    </div>
                  }
                </div>
              </div>
              <div class="flex mt-2.5">
                <div class="w-11 shrink-0"></div>
                <div class="flex-1 grid grid-cols-10 gap-2 px-2 text-center">
                  @for (item of store.surveyorExpiredPairedBars; track item.label + $index) {
                    <span class="text-[10.5px] font-medium text-[#111827] truncate">{{ item.label }}</span>
                  }
                </div>
              </div>
            </div>
          </div>
        </section>
      } @else {
        <!-- Filter Bar -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <form [formGroup]="filterForm" class="flex flex-wrap items-center gap-2.5 flex-1">
            <div class="relative w-full sm:w-[190px]">
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </mat-icon>
              <input
                type="text"
                formControlName="search"
                (input)="searchTerm.set(filterForm.controls.search.value)"
                placeholder="Search for..."
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-9 pr-3 text-[12.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0D74FF]"
              />
            </div>

            <div class="w-full sm:w-[145px]">
              <app-searchable-select
                placeholder="Sector"
                [options]="['Curative Sector', 'Preventive Sector']"
                [value]="filterForm.controls.sector.value"
                (valueChange)="filterForm.controls.sector.setValue($event)"
              />
            </div>

            <div class="w-full sm:w-[165px]">
              <app-searchable-select
                placeholder="Governorate"
                [options]="['Cairo', 'Giza', 'governorate 3', 'governorate 4']"
                [value]="filterForm.controls.governorate.value"
                (valueChange)="filterForm.controls.governorate.setValue($event)"
              />
            </div>

            <div class="w-full sm:w-[155px]">
              <app-searchable-select
                placeholder="Facility"
                [options]="['Kasr Al-Aini Hospital']"
                [value]="filterForm.controls.facility.value"
                (valueChange)="filterForm.controls.facility.setValue($event)"
              />
            </div>

            <div class="w-full sm:w-[145px]">
              <app-date-range-picker
                [value]="filterForm.controls.date.value"
                (valueChange)="filterForm.controls.date.setValue($event)"
              />
            </div>
          </form>

          <button
            type="button"
            (click)="resetFilters()"
            class="w-9 h-9 rounded-lg text-[#0D74FF] hover:bg-[#EFF6FF] inline-flex items-center justify-center transition-colors cursor-pointer"
            title="Reset filters"
            aria-label="Reset filters"
          >
            <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">refresh</mat-icon>
          </button>
        </div>

        <!-- Survey Detail Metrics Table (Survivors_Resuls_504060b7.png) -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('survey')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Survey</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('completed')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Completed</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('pending')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Pending</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('average')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Average</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('lastSubmission')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Last Submission</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-4 font-medium whitespace-nowrap">{{ row.survey }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.completed }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.pending }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.average }}%</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151] whitespace-nowrap">{{ row.lastSubmission }}</td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openSubmissions(row)"
                        class="text-[#0D74FF] hover:text-[#0A62DC] underline font-medium cursor-pointer"
                      >
                        Details
                      </button>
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
                class="h-7 px-2 rounded-md border border-[#E2E6EE] bg-white text-[#111827] font-medium focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="10">10</option>
                <option value="5">5</option>
              </select>
              <span class="text-[#94A3B8]">Showing data 3 entities of 256K entities</span>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (click)="activePage.set(1)"
                class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer"
                aria-label="Previous page"
              >
                &lsaquo;
              </button>
              @for (page of [1, 3, 4, 5]; track page) {
                <button
                  type="button"
                  (click)="activePage.set(page)"
                  [class]="
                    'w-7 h-7 rounded-md text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer ' +
                    (activePage() === page
                      ? 'bg-[#0D74FF] text-white'
                      : 'border border-[#E2E6EE] text-[#4B5563] hover:bg-slate-50')
                  "
                >
                  {{ page }}
                </button>
              }
              <span class="px-1 text-[#94A3B8]">...</span>
              <button
                type="button"
                (click)="activePage.set(40)"
                [class]="
                  'w-7 h-7 rounded-md text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer ' +
                  (activePage() === 40
                    ? 'bg-[#0D74FF] text-white'
                    : 'border border-[#E2E6EE] text-[#4B5563] hover:bg-slate-50')
                "
              >
                40
              </button>
              <button
                type="button"
                (click)="nextPage()"
                class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer"
                aria-label="Next page"
              >
                &rsaquo;
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class SurveyorSurveyDetailsPage implements OnInit {
  readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);
  private readonly portal = inject(TooltipPortalService);
  private readonly destroyRef = inject(DestroyRef);

  readonly chartMode = signal(false);
  readonly searchTerm = signal('');
  readonly sortField = signal<DetailSortField>('survey');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);
  readonly avgDate = signal('');
  readonly statusDate = signal('');

  readonly countTicks = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
  readonly percentTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];

  readonly averageBars = [
    { legendLabel: 'Survey 1', xLabel: 'Patient S...', value: 47, color: '#001B44' },
    { legendLabel: 'Survey 2', xLabel: 'Survey 2...', value: 80, color: '#003366' },
    { legendLabel: 'Survey 3', xLabel: 'Survey 3...', value: 53, color: '#00558E' },
    { legendLabel: 'Survey 4', xLabel: 'Survey 4...', value: 65, color: '#5D8BA6' },
    { legendLabel: 'Survey 5', xLabel: 'Survey 5...', value: 36, color: '#B5CCE0' },
    { legendLabel: 'Survey 6', xLabel: 'Survey 6...', value: 100, color: '#0E3958' },
    { legendLabel: 'Survey 7', xLabel: 'Survey 7...', value: 8, color: '#0A548E' },
    { legendLabel: 'Survey 8', xLabel: 'Survey 8...', value: 93, color: '#29B29B' },
    { legendLabel: 'Survey 9', xLabel: 'Survey 9...', value: 25, color: '#ECD054' },
    { legendLabel: 'Survey 10', xLabel: 'Survey 1...', value: 51, color: '#ED583B' },
  ];

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    sector: new FormControl('', { nonNullable: true }),
    governorate: new FormControl('', { nonNullable: true }),
    facility: new FormControl('', { nonNullable: true }),
    date: new FormControl('', { nonNullable: true }),
  });

  readonly visibleRows = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.surveyorDetailRows.filter(
      (row) => !query || row.survey.toLowerCase().includes(query)
    );

    return [...filtered]
      .sort((a, b) => {
        const valA = a[field];
        const valB = b[field];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return (valA - valB) * dir;
        }
        return String(valA).localeCompare(String(valB)) * dir;
      })
      .slice(0, this.pageSize());
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.portal.hide(this);
    });
  }

  onChartBarEnter(event: Event, text: string): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) {
      return;
    }
    this.portal.scheduleShow(this, target, text, {
      placement: 'top',
      delayMs: 150,
    });
  }

  onChartBarLeave(): void {
    this.portal.hide(this);
  }

  ngOnInit(): void {
    this.store.breadcrumbs.set([
      'Reports',
      'Surveyor Statistics',
      'Hassan Mohamed',
      'Survey 1',
    ]);
    this.syncHeaderAction();
  }

  toggleChartMode(): void {
    this.chartMode.update((v) => !v);
    this.syncHeaderAction();
  }

  private syncHeaderAction(): void {
    this.store.headerAction.set({
      label: this.chartMode() ? 'Show Table' : 'Show Chart',
      icon: this.chartMode() ? 'table_chart' : 'bar_chart',
      action: () => this.toggleChartMode(),
    });
  }

  toggleSort(field: DetailSortField): void {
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
  }

  nextPage(): void {
    this.activePage.update((p) => p + 1);
  }

  resetFilters(): void {
    this.filterForm.reset({ search: '', sector: '', governorate: '', facility: '', date: '' });
    this.searchTerm.set('');
  }

  openSubmissions(row: SurveyorDetailRow): void {
    void row;
    this.router.navigateByUrl('/surveyor-statistics/submissions');
  }
}

import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HealthTrackStore, SectorSurveySubmissionRow } from '../../data/health-track.store';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';

type SubmissionSortField = 'survey' | 'surveyor' | 'submittedAt' | 'status' | 'percentage';

@Component({
  selector: 'app-sector-survey-submissions-page',
  imports: [ReactiveFormsModule, MatIconModule, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (chartMode()) {
        <!-- Survey Submission Pie Chart Card (Sector_Level-stat-1_e1c1c139.png) -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <h2 class="text-[18px] font-bold text-[#111827]">Survey Submission</h2>

          <div class="mt-4 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 py-6">
            <svg class="w-[230px] h-[230px] shrink-0" viewBox="0 0 240 240" role="img" aria-label="Survey submission status ratio">
              <!-- Top Gold 40% Wedge (Pending) -->
              <g transform="translate(0, -3)">
                <path
                  d="M 120 120 L 32.84 84.79 A 94 94 0 0 1 211.21 97.26 Z"
                  fill="#ECC94B"
                  class="transition-opacity hover:opacity-90 cursor-pointer"
                />
                <text
                  x="123.6"
                  y="68.1"
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill="#FFFFFF"
                  font-size="18"
                  font-weight="700"
                >
                  40%
                </text>
              </g>

              <!-- Bottom Green 60% Wedge (Completed) -->
              <g transform="translate(0, 3)">
                <path
                  d="M 120 120 L 211.21 97.26 A 94 94 0 1 1 32.84 84.79 Z"
                  fill="#14A34A"
                  class="transition-opacity hover:opacity-90 cursor-pointer"
                />
                <text
                  x="117.1"
                  y="161.9"
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill="#FFFFFF"
                  font-size="18"
                  font-weight="700"
                >
                  60%
                </text>
              </g>
            </svg>

            <div class="space-y-2.5 text-[12.5px] text-[#4B5563]">
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#14A34A] shrink-0"></span>
                <span>Completed</span>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#ECC94B] shrink-0"></span>
                <span>Pending</span>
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
                [options]="['Sector 1', 'Sector 2']"
                [value]="filterForm.controls.sector.value"
                (valueChange)="filterForm.controls.sector.setValue($event)"
              />
            </div>

            <div class="w-full sm:w-[165px]">
              <app-searchable-select
                placeholder="Governorate"
                [options]="['Governorate 1', 'Cairo', 'Giza']"
                [value]="filterForm.controls.governorate.value"
                (valueChange)="filterForm.controls.governorate.setValue($event)"
              />
            </div>

            <div class="w-full sm:w-[145px]">
              <app-searchable-select
                placeholder="Facility"
                [options]="['Facility 1', 'Facility 2']"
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

        <!-- Survey Submissions Table -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('survey')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Survey</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('surveyor')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Surveyor</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('submittedAt')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Submitted at</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('status')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Status</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('percentage')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Percentage</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-5 font-medium whitespace-nowrap">{{ row.survey }}</td>
                    <td class="py-3.5 px-5 text-[#374151] whitespace-nowrap">{{ row.surveyor }}</td>
                    <td class="py-3.5 px-5 text-[#374151] tabular-nums whitespace-nowrap">{{ row.submittedAt }}</td>
                    <td class="py-3.5 px-5 whitespace-nowrap">
                      <span
                        [class]="
                          'inline-flex items-center px-3 py-1 rounded-full text-[11.5px] font-medium ' +
                          (row.status === 'Completed'
                            ? 'bg-[#E8F8EE] text-[#10B981]'
                            : 'bg-[#FEF6E6] text-[#F59E0B]')
                        "
                      >
                        {{ row.status }}
                      </span>
                    </td>
                    <td class="py-3.5 px-5 tabular-nums font-medium">{{ row.percentage }}%</td>
                    <td class="py-3.5 px-5">
                      <div class="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          (click)="toggleChartMode()"
                          class="w-7 h-7 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                          title="Show survey submission chart"
                          aria-label="Show survey submission chart"
                        >
                          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">pie_chart_outline</mat-icon>
                        </button>
                        <button
                          type="button"
                          (click)="openSurveyDetailsPage()"
                          class="w-7 h-7 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                          title="View submission"
                          aria-label="View submission"
                        >
                          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">visibility</mat-icon>
                        </button>
                      </div>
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

    @if (selectedRow(); as row) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <button
          type="button"
          (click)="selectedRow.set(null)"
          class="fixed inset-0 bg-slate-900/35 cursor-default"
          aria-label="Close modal"
        ></button>
        <div class="relative z-10 bg-white rounded-2xl border border-[#EAEDF2] max-w-md w-full p-5 shadow-xl">
          <div class="flex items-center justify-between">
            <h3 class="text-[16px] font-bold text-[#1E2B58]">Survey Submission Details</h3>
            <button
              type="button"
              (click)="selectedRow.set(null)"
              class="w-7 h-7 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center text-[#64748B] cursor-pointer"
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
            </button>
          </div>
          <div class="mt-4 space-y-2.5 text-[13px]">
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Survey</span>
              <span class="font-semibold text-[#111827]">{{ row.survey }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Surveyor</span>
              <span class="font-medium text-[#111827]">{{ row.surveyor }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Submitted at</span>
              <span class="font-medium text-[#111827] tabular-nums">{{ row.submittedAt }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Status</span>
              <span class="font-semibold text-[#111827]">{{ row.status }}</span>
            </div>
            <div class="flex justify-between py-1.5">
              <span class="text-[#7E869A]">Percentage</span>
              <span class="font-bold text-[#0D74FF] tabular-nums">{{ row.percentage }}%</span>
            </div>
          </div>
          <div class="mt-5 flex justify-end">
            <button
              type="button"
              (click)="selectedRow.set(null)"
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
export class SectorSurveySubmissionsPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);

  readonly chartMode = signal(false);
  readonly searchTerm = signal('');
  readonly sortField = signal<SubmissionSortField>('submittedAt');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);
  readonly selectedRow = signal<SectorSurveySubmissionRow | null>(null);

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

    const filtered = this.store.sectorSurveySubmissions.filter(
      (row) =>
        !query ||
        row.survey.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query)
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

  ngOnInit(): void {
    this.syncHeader();
  }

  toggleChartMode(): void {
    this.chartMode.update((v) => !v);
    this.syncHeader();
  }

  private syncHeader(): void {
    if (this.chartMode()) {
      this.store.breadcrumbs.set([
        'Reports',
        'Sector Level',
        'Governorate 1',
        'Facilities',
        'Facility 1',
        'Survey 1',
      ]);
      this.store.headerAction.set({
        label: 'Show Table',
        icon: 'table_chart',
        action: () => this.toggleChartMode(),
      });
    } else {
      this.store.breadcrumbs.set([
        'Reports',
        'Sector Level',
        'Governorate 1',
        'Facilities',
        'Facility 1',
        'Survey 1',
      ]);
      this.store.headerAction.set(null);
    }
  }

  toggleSort(field: SubmissionSortField): void {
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

  openSurveyDetailsPage(): void {
    this.router.navigateByUrl('/survey-details');
  }
}

import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HealthTrackStore, SurveyorSummaryRow } from '../../data/health-track.store';
import { DarkTooltip } from '../../shared/dark-tooltip';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';
import { BarChartDatum, SectorBarChartCard } from '../../shared/sector-bar-chart-card';

type SummarySortField =
  | 'surveyor'
  | 'role'
  | 'submission'
  | 'completed'
  | 'pending'
  | 'relatedTo'
  | 'average'
  | 'lastSubmission';

@Component({
  selector: 'app-surveyor-statistics-page',
  imports: [ReactiveFormsModule, MatIconModule, SectorBarChartCard, DarkTooltip, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (chartMode()) {
        <!-- Top Bar Chart: Surveyors Average (Survivors_Results-stat_e2c5e6f3.png) -->
        <app-sector-bar-chart-card
          title="Surveyors Average"
          [bars]="surveyorBars"
          [isPercent]="true"
          [yTicks]="percentTicks"
        />

        <!-- Bottom Card: Roles 6-Slice Pie Chart -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <h2 class="text-[18px] font-bold text-[#111827]">Roles</h2>

          <div class="mt-4 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 py-5">
            <svg class="w-[235px] h-[235px] shrink-0" viewBox="0 0 240 240" role="img" aria-label="Surveyor roles distribution">
              <!-- Super Admin: 33.41% (#001B44) slightly separated top-right -->
              <g transform="translate(3, -1)">
                <path
                  d="M 120 120 L 116.7 25.1 A 95 95 0 0 1 202.3 167.5 Z"
                  fill="#001B44"
                  class="transition-opacity hover:opacity-90 cursor-pointer"
                />
                <text x="163" y="104" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="14" font-weight="700">
                  33.41%
                </text>
              </g>

              <!-- Hospital Authority: 12.5% (#0E3958) bottom-right -->
              <path
                d="M 120 120 L 201.3 169.2 A 95 95 0 0 1 143 212.2 Z"
                fill="#0E3958"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text
                x="159"
                y="171"
                text-anchor="middle"
                dominant-baseline="central"
                fill="#FFFFFF"
                font-size="13"
                font-weight="700"
                transform="rotate(52 159 171)"
              >
                12.5%
              </text>

              <!-- Authority: 9.44% (#B5CCE0) bottom -->
              <path
                d="M 120 120 L 143 212.2 A 95 95 0 0 1 85.9 208.7 Z"
                fill="#B5CCE0"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text
                x="116"
                y="181"
                text-anchor="middle"
                dominant-baseline="central"
                fill="#FFFFFF"
                font-size="12.5"
                font-weight="700"
                transform="rotate(-87 116 181)"
              >
                9.44%
              </text>

              <!-- Hospitals: 12.5% (#5D8BA6) bottom-left -->
              <path
                d="M 120 120 L 85.9 208.7 A 95 95 0 0 1 31.9 157.1 Z"
                fill="#5D8BA6"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text
                x="82"
                y="165"
                text-anchor="middle"
                dominant-baseline="central"
                fill="#FFFFFF"
                font-size="13"
                font-weight="700"
                transform="rotate(-48 82 165)"
              >
                12.5%
              </text>

              <!-- Health Division: 9.77% (#00558E) mid-left -->
              <path
                d="M 120 120 L 31.9 157.1 A 95 95 0 0 1 29.7 90.6 Z"
                fill="#00558E"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text x="64" y="124" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="13" font-weight="700">
                9.77%
              </text>

              <!-- Health Directorate: 15.92% (#003366) top-left -->
              <path
                d="M 120 120 L 29.7 90.6 A 95 95 0 0 1 116.7 25.1 Z"
                fill="#003366"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text
                x="86"
                y="74"
                text-anchor="middle"
                dominant-baseline="central"
                fill="#FFFFFF"
                font-size="13"
                font-weight="700"
                transform="rotate(55 86 74)"
              >
                15.92%
              </text>
            </svg>

            <!-- 3x2 Legend -->
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-[12px] text-[#4B5563]">
              <div class="inline-flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#001B44] shrink-0"></span>
                <span>Super Admin</span>
              </div>
              <div class="inline-flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#003366] shrink-0"></span>
                <span>Health Directorate</span>
              </div>
              <div class="inline-flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#00558E] shrink-0"></span>
                <span>Health Division</span>
              </div>
              <div class="inline-flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#5D8BA6] shrink-0"></span>
                <span>Hospitals</span>
              </div>
              <div class="inline-flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#B5CCE0] shrink-0"></span>
                <span>Authority</span>
              </div>
              <div class="inline-flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#0E3958] shrink-0"></span>
                <span>Hospital Authority</span>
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
                [options]="sectorOptions"
                [value]="sectorFilter()"
                (valueChange)="onSectorChange($event)"
              />
            </div>

            <div class="w-full sm:w-[165px]">
              <app-searchable-select
                placeholder="Governorate"
                [options]="governorateOptions"
                [value]="governorateFilter()"
                (valueChange)="onGovernorateChange($event)"
              />
            </div>

            <div class="w-full sm:w-[155px]">
              <app-searchable-select
                placeholder="Facility"
                [options]="facilityOptions"
                [value]="facilityFilter()"
                (valueChange)="onFacilityChange($event)"
              />
            </div>

            <div class="w-full sm:w-[145px]">
              <app-date-range-picker
                [value]="dateFilter()"
                (valueChange)="onDateChange($event)"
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

        <!-- Surveyor Statistics Table (Survivors_Results_4395af1d.png) -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('surveyor')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Surveyor</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('role')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Role</span>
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
                    <button type="button" (click)="toggleSort('relatedTo')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Related To</span>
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
                    <td class="py-3.5 px-4 font-medium whitespace-nowrap">{{ row.surveyor }}</td>
                    <td class="py-3.5 px-4 text-[#374151] whitespace-nowrap">{{ row.role }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.completed }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.pending }}</td>
                    <td class="py-3.5 px-4 text-[#374151] whitespace-nowrap">
                      <app-dark-tooltip text="Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital" [placement]="$first ? 'bottom' : 'top'">
                        <span class="cursor-default">{{ row.relatedTo }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.average }}%</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151] whitespace-nowrap">{{ row.lastSubmission }}</td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openSurveyorSurveys(row)"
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
export class SurveyorStatisticsPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);

  readonly sectorOptions = ['Curative Sector', 'Preventive Sector'];
  readonly governorateOptions = ['Cairo', 'Giza', 'governorate 3', 'governorate 4', 'governorate 5'];
  readonly facilityOptions = ['Kasr Al-Aini Hospital'];

  readonly chartMode = signal(false);
  readonly searchTerm = signal('');
  readonly sectorFilter = signal('');
  readonly governorateFilter = signal('');
  readonly facilityFilter = signal('');
  readonly dateFilter = signal('');
  readonly sortField = signal<SummarySortField>('surveyor');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

  readonly percentTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];

  readonly surveyorBars: BarChartDatum[] = this.store.sectorStandardBars.map((b, i) => ({
    legendLabel: `Surveyor ${i + 1}`,
    xLabel: `Surveyor ${i + 1}`,
    value: b.value,
    color: b.color,
  }));

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    sector: new FormControl('', { nonNullable: true }),
    governorate: new FormControl('', { nonNullable: true }),
    facility: new FormControl('', { nonNullable: true }),
    date: new FormControl('', { nonNullable: true }),
  });

  readonly visibleRows = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const sector = this.sectorFilter();
    const gov = this.governorateFilter();
    const fac = this.facilityFilter();
    const dateQ = this.dateFilter().trim().toLowerCase();
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.surveyorSummaryRows.filter((row) => {
      const mQ =
        !query ||
        row.surveyor.toLowerCase().includes(query) ||
        row.role.toLowerCase().includes(query) ||
        row.relatedTo.toLowerCase().includes(query);
      const mS = !sector || row.sector === sector;
      const mG = !gov || row.governorate === gov;
      const mF = !fac || row.facility === fac;
      const mD = !dateQ || row.lastSubmission.toLowerCase().includes(dateQ);
      return mQ && mS && mG && mF && mD;
    });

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
    this.store.breadcrumbs.set(['Reports', 'Surveyor Statistics']);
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

  toggleSort(field: SummarySortField): void {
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
    this.sectorFilter.set('');
    this.governorateFilter.set('');
    this.facilityFilter.set('');
    this.dateFilter.set('');
  }

  onSectorChange(value: string): void {
    this.sectorFilter.set(value);
    this.filterForm.controls.sector.setValue(value);
  }

  onGovernorateChange(value: string): void {
    this.governorateFilter.set(value);
    this.filterForm.controls.governorate.setValue(value);
  }

  onFacilityChange(value: string): void {
    this.facilityFilter.set(value);
    this.filterForm.controls.facility.setValue(value);
  }

  onDateChange(value: string): void {
    this.dateFilter.set(value);
    this.filterForm.controls.date.setValue(value);
  }

  openSurveyorSurveys(row: SurveyorSummaryRow): void {
    void row;
    this.router.navigateByUrl('/surveyor-statistics/surveys');
  }
}

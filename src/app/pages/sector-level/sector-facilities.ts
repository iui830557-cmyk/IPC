import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FacilityRow, HealthTrackStore } from '../../data/health-track.store';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';
import { BarChartDatum, SectorBarChartCard } from '../../shared/sector-bar-chart-card';

type FacilitySortField =
  | 'facility'
  | 'totalSurveys'
  | 'submission'
  | 'average'
  | 'vsTarget'
  | 'status';

@Component({
  selector: 'app-sector-facilities-page',
  imports: [ReactiveFormsModule, MatIconModule, SectorBarChartCard, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (chartMode()) {
        <app-sector-bar-chart-card
          title="Facilities Submission"
          [bars]="facilityBars"
        />
        <app-sector-bar-chart-card
          title="Facilities Average"
          [bars]="facilityBars"
          [isPercent]="true"
          [yTicks]="percentTicks"
        />
        <app-sector-bar-chart-card
          title="VS Target"
          [bars]="vsTargetBars"
          [maxValue]="2"
          [yTicks]="targetTicks"
        />

        <!-- Status Split Pie Chart Card (42% Below Target / 58% Meet Target) -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <h2 class="text-[18px] font-bold text-[#111827]">Status</h2>

          <div class="mt-4 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 py-4">
            <svg class="w-[230px] h-[230px] shrink-0" viewBox="0 0 240 240" role="img" aria-label="Facility target status breakdown">
              <!-- Top Red/Coral 42% Wedge -->
              <g transform="translate(0, -3)">
                <path
                  d="M 120 120 L 34.13 81.77 A 94 94 0 0 1 213.67 112.13 Z"
                  fill="#EE5438"
                  class="transition-opacity hover:opacity-90 cursor-pointer"
                />
                <text
                  x="128.7"
                  y="68.7"
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill="#FFFFFF"
                  font-size="18"
                  font-weight="700"
                >
                  42%
                </text>
              </g>

              <!-- Bottom Green 58% Wedge -->
              <g transform="translate(0, 3)">
                <path
                  d="M 120 120 L 213.67 112.13 A 94 94 0 1 1 34.13 81.77 Z"
                  fill="#14A34A"
                  class="transition-opacity hover:opacity-90 cursor-pointer"
                />
                <text
                  x="113"
                  y="161.4"
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill="#FFFFFF"
                  font-size="18"
                  font-weight="700"
                >
                  58%
                </text>
              </g>
            </svg>

            <div class="space-y-2.5 text-[12.5px] text-[#4B5563]">
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#EE5438] shrink-0"></span>
                <span>Below Target</span>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#14A34A] shrink-0"></span>
                <span>Meet Target</span>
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
                [options]="['Facility 1', 'Facility 2', 'Facility 3']"
                [value]="facilityFilter()"
                (valueChange)="onFacilityChange($event)"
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

        <!-- Facilities Table -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('facility')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Facilities</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('totalSurveys')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Total Surveys</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('submission')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Submission</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('average')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Average</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('vsTarget')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>VS Target</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('status')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Status</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-4 font-medium whitespace-nowrap">{{ row.facility }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.totalSurveys }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.submission }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.average }}%</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.vsTarget }}</td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span
                        [class]="
                          'inline-flex items-center px-3 py-1 rounded-full text-[11.5px] font-medium ' +
                          (row.status === 'Meets target'
                            ? 'bg-[#E8F8EE] text-[#10B981]'
                            : 'bg-[#FEE2E2] text-[#EF4444]')
                        "
                      >
                        {{ row.status }}
                      </span>
                    </td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openFacilitySurveys(row)"
                        class="text-[#0D74FF] hover:text-[#0A62DC] underline font-medium cursor-pointer"
                      >
                        Survey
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
export class SectorFacilitiesPage implements OnInit {
  readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);

  readonly chartMode = signal(false);
  readonly searchTerm = signal('');
  readonly facilityFilter = signal('');
  readonly sortField = signal<FacilitySortField>('facility');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

  readonly percentTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];
  readonly targetTicks = ['2', '1.8', '1.6', '1.4', '1.2', '1.0', '0.8', '0.6', '0.4', '0.2', '0'];

  readonly facilityBars: BarChartDatum[] = this.store.sectorStandardBars.map((b, i) => ({
    legendLabel: `Facility ${i + 1}`,
    xLabel: `Facility ${i + 1}`,
    value: b.value,
    color: i === 9 ? '#2E3460' : b.color,
  }));

  readonly vsTargetBars: BarChartDatum[] = this.store.facilityTargetBars.map((b) => ({
    legendLabel: b.label,
    xLabel: b.label,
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
    const fac = this.facilityFilter();
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.facilityRows.filter((row) => {
      const mQ =
        !query ||
        row.facility.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query);
      const mF = !fac || row.facility === fac;
      return mQ && mF;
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
    this.store.breadcrumbs.set(['Reports', 'Sector Level', 'Governorate 1', 'Facilities']);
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

  toggleSort(field: FacilitySortField): void {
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
    this.facilityFilter.set('');
  }

  onFacilityChange(value: string): void {
    this.facilityFilter.set(value);
    this.filterForm.controls.facility.setValue(value);
  }

  openFacilitySurveys(row: FacilityRow): void {
    void row;
    this.router.navigateByUrl('/sector-level/facility-surveys');
  }
}

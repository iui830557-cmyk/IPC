import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { GovernorateRow, HealthTrackStore } from '../../data/health-track.store';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';
import { BarChartDatum, SectorBarChartCard } from '../../shared/sector-bar-chart-card';

type GovSortField =
  | 'governorate'
  | 'totalHospitals'
  | 'submission'
  | 'average'
  | 'facilitiesBelowTarget';

@Component({
  selector: 'app-sector-governorate-page',
  imports: [ReactiveFormsModule, MatIconModule, SectorBarChartCard, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (chartMode()) {
        <app-sector-bar-chart-card
          title="Governorate Submission"
          [bars]="submissionBars"
        />
        <app-sector-bar-chart-card
          title="Governorate Average"
          [bars]="averageBars"
          [isPercent]="true"
          [yTicks]="percentTicks"
        />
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
                [options]="govOptions"
                [value]="govFilter()"
                (valueChange)="onGovChange($event)"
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

        <!-- Governorate Table -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('governorate')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Governorate</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('totalHospitals')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Total Hospitals</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('submission')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Submission</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('average')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Average</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('facilitiesBelowTarget')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Facilities Below Target</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-5 font-medium whitespace-nowrap">{{ row.governorate }}</td>
                    <td class="py-3.5 px-5 tabular-nums text-[#374151]">{{ row.totalHospitals }}</td>
                    <td class="py-3.5 px-5 tabular-nums text-[#374151]">{{ row.submission }}</td>
                    <td class="py-3.5 px-5 tabular-nums text-[#374151]">{{ row.average }}%</td>
                    <td class="py-3.5 px-5 tabular-nums text-[#374151] whitespace-nowrap">{{ row.facilitiesBelowTarget }}</td>
                    <td class="py-3.5 px-5 whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openFacilities(row)"
                        class="text-[#0D74FF] hover:text-[#0A62DC] underline font-medium cursor-pointer"
                      >
                        Facility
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
export class SectorGovernoratePage implements OnInit {
  readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);

  readonly govOptions = this.store.governorateRows.map((g) => g.governorate);
  readonly chartMode = signal(false);
  readonly searchTerm = signal('');
  readonly govFilter = signal('');
  readonly sortField = signal<GovSortField>('governorate');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

  readonly percentTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];

  readonly submissionBars: BarChartDatum[] = this.store.sectorStandardBars.map((b, i) => ({
    legendLabel: `Governorate ${i + 1}`,
    xLabel: `Governorate ${i + 1}`,
    value: b.value,
    color: b.color,
  }));

  readonly averageBars: BarChartDatum[] = this.submissionBars;

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    sector: new FormControl('', { nonNullable: true }),
    governorate: new FormControl('', { nonNullable: true }),
    facility: new FormControl('', { nonNullable: true }),
    date: new FormControl('', { nonNullable: true }),
  });

  readonly visibleRows = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const gov = this.govFilter();
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.governorateRows.filter((row) => {
      const mQ = !query || row.governorate.toLowerCase().includes(query);
      const mG = !gov || row.governorate === gov;
      return mQ && mG;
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
    this.store.breadcrumbs.set(['Reports', 'Sector Level', 'Governorate']);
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

  toggleSort(field: GovSortField): void {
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
    this.govFilter.set('');
  }

  onGovChange(value: string): void {
    this.govFilter.set(value);
    this.filterForm.controls.governorate.setValue(value);
  }

  openFacilities(row: GovernorateRow): void {
    void row;
    this.router.navigateByUrl('/sector-level/facilities');
  }
}

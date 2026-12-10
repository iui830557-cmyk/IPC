import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HealthTrackStore, SurveyorSurveySummaryRow } from '../../data/health-track.store';
import { BarChartDatum, SectorBarChartCard } from '../../shared/sector-bar-chart-card';

type SurveyorSurveySortField = 'survey' | 'totalSubmission' | 'average';

@Component({
  selector: 'app-surveyor-surveys-page',
  imports: [ReactiveFormsModule, MatIconModule, SectorBarChartCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (chartMode()) {
        <!-- Surveys Submission & Surveys Average Charts (Visit_Results-Directorate-stat-1_7ee3dd09.png) -->
        <app-sector-bar-chart-card
          title="Surveys Submission"
          [bars]="surveyBars"
        />
        <app-sector-bar-chart-card
          title="Surveys Average"
          [bars]="surveyBars"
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

            <div class="relative w-full sm:w-[135px]">
              <select
                formControlName="sector"
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-8 text-[12.5px] text-[#4B5563] appearance-none focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="">Sector</option>
                <option value="Curative Sector">Curative Sector</option>
              </select>
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                keyboard_arrow_down
              </mat-icon>
            </div>

            <div class="relative w-full sm:w-[155px]">
              <select
                formControlName="governorate"
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-8 text-[12.5px] text-[#4B5563] appearance-none focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="">Governorate</option>
                <option value="Cairo">Cairo</option>
              </select>
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                keyboard_arrow_down
              </mat-icon>
            </div>

            <div class="relative w-full sm:w-[135px]">
              <select
                formControlName="facility"
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-8 text-[12.5px] text-[#4B5563] appearance-none focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="">Facility</option>
                <option value="Kasr Al-Aini Hospital">Kasr Al-Aini Hospital</option>
              </select>
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                keyboard_arrow_down
              </mat-icon>
            </div>

            <div class="relative w-full sm:w-[135px]">
              <input
                type="text"
                formControlName="date"
                placeholder="Date"
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-9 text-[12.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0D74FF]"
              />
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                calendar_today
              </mat-icon>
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

        <!-- Surveyor Surveys Summary Table -->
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
                    <button type="button" (click)="toggleSort('totalSubmission')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Total Submission</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('average')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Average</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-5 font-medium whitespace-nowrap">{{ row.survey }}</td>
                    <td class="py-3.5 px-5 tabular-nums text-[#374151]">{{ row.totalSubmission }}</td>
                    <td class="py-3.5 px-5 tabular-nums text-[#374151]">{{ row.average }}%</td>
                    <td class="py-3.5 px-5 whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openSurveyDetails(row)"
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
export class SurveyorSurveysPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);

  readonly chartMode = signal(false);
  readonly searchTerm = signal('');
  readonly sortField = signal<SurveyorSurveySortField>('survey');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

  readonly percentTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];

  readonly surveyBars: BarChartDatum[] = this.store.sectorStandardBars.map((b, i) => ({
    legendLabel: i === 0 ? 'Patient Satisfaction' : `Survey ${i + 1}`,
    xLabel: this.store.surveyStatusPairedBars[i].label,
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
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.surveyorSurveySummaryRows.filter(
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

  ngOnInit(): void {
    this.store.breadcrumbs.set(['Reports', 'Surveyor Statistics', 'Hassan Mohamed']);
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

  toggleSort(field: SurveyorSurveySortField): void {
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

  openSurveyDetails(row: SurveyorSurveySummaryRow): void {
    void row;
    this.router.navigateByUrl('/surveyor-statistics/details');
  }
}

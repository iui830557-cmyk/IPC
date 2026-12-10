import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HealthTrackStore, SurveyLevelRow } from '../../data/health-track.store';
import { DarkTooltip } from '../../shared/dark-tooltip';
import { DateRangePicker } from '../../shared/date-range-picker';
import { BarChartDatum, SectorBarChartCard } from '../../shared/sector-bar-chart-card';
import { TooltipPortalService } from '../../shared/tooltip-portal.service';

type SurveyViewMode = 'table' | 'charts' | 'pie';
type SurveySortField =
  | 'survey'
  | 'submission'
  | 'completed'
  | 'pending'
  | 'average'
  | 'domains'
  | 'subdomains'
  | 'questions'
  | 'lastUpdated';

@Component({
  selector: 'app-survey-level-page',
  imports: [ReactiveFormsModule, MatIconModule, SectorBarChartCard, DarkTooltip, DateRangePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (viewMode() === 'charts') {
        <!-- Surveys Submission Bar Chart -->
        <app-sector-bar-chart-card
          title="Surveys Submission"
          [bars]="surveyBars"
        />

        <!-- Surveys Average Bar Chart -->
        <app-sector-bar-chart-card
          title="Surveys Average"
          [bars]="surveyBars"
          [isPercent]="true"
          [yTicks]="percentTicks"
        />

        <!-- Survey Status Grouped Bar Chart -->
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
              <span class="w-3.5 h-3.5 rounded-[4px] bg-[#ECC94B] shrink-0"></span>
              <span>Pending</span>
            </div>
          </div>

          <div class="mt-6 overflow-x-auto">
            <div class="min-w-[700px] relative pt-2 pb-1">
              <div class="flex">
                <div class="w-11 pr-2.5 flex flex-col justify-between text-right text-[11px] text-[#6B7280] tabular-nums h-[270px] -mt-2">
                  @for (tick of countTicks; track tick) {
                    <span>{{ tick }}</span>
                  }
                </div>

                <div class="flex-1 grid grid-cols-10 gap-2.5 items-end h-[270px] px-2">
                  @for (item of store.surveyStatusPairedBars; track item.label + $index) {
                    <div class="h-full flex items-end justify-center gap-1 relative">
                      <button
                        type="button"
                        (mouseenter)="onStatusBarEnter($event, item.label, 'Completed', item.completed)"
                        (mouseleave)="onStatusBarLeave()"
                        (focus)="onStatusBarEnter($event, item.label, 'Completed', item.completed)"
                        (blur)="onStatusBarLeave()"
                        class="w-5 sm:w-6 rounded-t-[4px] bg-[#14A34A] hover:opacity-85 transition-opacity cursor-pointer"
                        [style.height.%]="item.completed"
                        [attr.aria-label]="item.label + ' Completed: ' + item.completed"
                      ></button>
                      <button
                        type="button"
                        (mouseenter)="onStatusBarEnter($event, item.label, 'Pending', item.pending)"
                        (mouseleave)="onStatusBarLeave()"
                        (focus)="onStatusBarEnter($event, item.label, 'Pending', item.pending)"
                        (blur)="onStatusBarLeave()"
                        class="w-3.5 sm:w-4 rounded-t-[4px] bg-[#ECC94B] hover:opacity-85 transition-opacity cursor-pointer"
                        [style.height.%]="item.pending"
                        [attr.aria-label]="item.label + ' Pending: ' + item.pending"
                      ></button>
                    </div>
                  }
                </div>
              </div>

              <div class="flex mt-2.5">
                <div class="w-11 shrink-0"></div>
                <div class="flex-1 grid grid-cols-10 gap-2 px-2 text-center">
                  @for (item of store.surveyStatusPairedBars; track item.label + $index) {
                    <span class="text-[11px] font-medium text-[#111827] truncate" [title]="item.label">
                      {{ item.label }}
                    </span>
                  }
                </div>
              </div>
            </div>
          </div>
        </section>
      } @else if (viewMode() === 'pie') {
        <!-- Single Survey Submission Pie Chart Card (Survey_Level-stat-1_5bac14c8.png) -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <h2 class="text-[18px] font-bold text-[#111827]">Survey Submission</h2>

          <div class="mt-4 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 py-6">
            <svg class="w-[230px] h-[230px] shrink-0" viewBox="0 0 240 240" role="img" aria-label="Survey submission completion breakdown">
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
        <!-- Search Filter Bar -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <form [formGroup]="filterForm" class="flex-1 min-w-[200px]">
            <div class="relative w-full sm:w-[240px]">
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

        <!-- Survey Level Table -->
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
                    <button type="button" (click)="toggleSort('submission')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Submission</span>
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
                    <button type="button" (click)="toggleSort('domains')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Domains</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('subdomains')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Subdomains</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('questions')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Questions</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('lastUpdated')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Last Updated</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-4 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-4 font-medium whitespace-nowrap">
                      <app-dark-tooltip [text]="row.fullName" [placement]="$first ? 'bottom' : 'top'">
                        <span class="cursor-default">{{ row.survey }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.submission }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.completed }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.pending }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.average }}%</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.domains }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.subdomains }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151]">{{ row.questions }}</td>
                    <td class="py-3.5 px-4 tabular-nums text-[#374151] whitespace-nowrap">{{ row.lastUpdated }}</td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <div class="inline-flex items-center gap-2.5">
                        <button
                          type="button"
                          (click)="openDomains(row)"
                          class="text-[#0D74FF] hover:text-[#0A62DC] underline font-medium cursor-pointer"
                        >
                          Domains
                        </button>
                        <button
                          type="button"
                          (click)="showPieChart()"
                          class="w-7 h-7 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                          title="View survey submission breakdown"
                          aria-label="View survey submission breakdown"
                        >
                          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">pie_chart_outline</mat-icon>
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
              <span class="text-[#94A3B8]">Showing data {{ visibleRows().length }} entities of 256K entities</span>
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
export class SurveyLevelPage implements OnInit {
  readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);
  private readonly portal = inject(TooltipPortalService);
  private readonly destroyRef = inject(DestroyRef);

  readonly viewMode = signal<SurveyViewMode>('table');
  readonly searchTerm = signal('');
  readonly sortField = signal<SurveySortField>('survey');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);
  readonly statusDate = signal('');

  readonly countTicks = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];
  readonly percentTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];

  readonly surveyBars: BarChartDatum[] = this.store.sectorStandardBars.map((b, i) => ({
    legendLabel: i === 0 ? 'Patient Satisfaction' : `Survey ${i + 1}`,
    xLabel: this.store.surveyStatusPairedBars[i].label,
    value: b.value,
    color: b.color,
  }));

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
  });

  readonly visibleRows = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.surveyLevelRows.filter(
      (row) =>
        !query ||
        row.survey.toLowerCase().includes(query) ||
        row.fullName.toLowerCase().includes(query)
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

  onStatusBarEnter(event: Event, label: string, series: string, value: number): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) {
      return;
    }
    this.portal.scheduleShow(this, target, `${label} (${series}): ${value}`, {
      placement: 'top',
      delayMs: 150,
    });
  }

  onStatusBarLeave(): void {
    this.portal.hide(this);
  }

  ngOnInit(): void {
    this.store.breadcrumbs.set(['Reports', 'Survey Level']);
    this.syncHeaderAction();
  }

  toggleChartsMode(): void {
    this.viewMode.set(this.viewMode() === 'table' ? 'charts' : 'table');
    this.syncHeaderAction();
  }

  showPieChart(): void {
    this.viewMode.set('pie');
    this.syncHeaderAction();
  }

  private syncHeaderAction(): void {
    const isTable = this.viewMode() === 'table';
    this.store.headerAction.set({
      label: isTable ? 'Show Chart' : 'Show Table',
      icon: isTable ? 'bar_chart' : 'table_chart',
      action: () => this.toggleChartsMode(),
    });
  }

  toggleSort(field: SurveySortField): void {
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
    this.filterForm.reset({ search: '' });
    this.searchTerm.set('');
  }

  openDomains(row: SurveyLevelRow): void {
    void row;
    this.router.navigateByUrl('/survey-level/domains');
  }
}

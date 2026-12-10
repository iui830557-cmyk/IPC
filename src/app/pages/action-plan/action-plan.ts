import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ActionPlanChartBar, HealthTrackStore } from '../../data/health-track.store';
import { DarkTooltip } from '../../shared/dark-tooltip';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';
import { TooltipPortalService } from '../../shared/tooltip-portal.service';

type ActionSortField =
  | 'survey'
  | 'surveyor'
  | 'relatedTo'
  | 'domain'
  | 'subdomain'
  | 'question'
  | 'creationDate'
  | 'status';

@Component({
  selector: 'app-action-plan-page',
  imports: [ReactiveFormsModule, MatIconModule, DarkTooltip, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <!-- Top 3 KPI Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white rounded-2xl border border-[#EAEDF2] px-5 py-4 flex flex-col justify-between min-h-[100px]">
          <div class="flex items-start justify-between gap-2">
            <span class="text-[13px] font-medium text-[#7E869A]">Total Action Plans</span>
            <span class="w-9 h-9 rounded-xl bg-[#F5F3FF] text-[#8B5CF6] inline-flex items-center justify-center shrink-0">
              <mat-icon class="!text-[19px] !w-[19px] !h-[19px]">alt_route</mat-icon>
            </span>
          </div>
          <div class="text-[26px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">
            {{ store.actionPlanStats().total }}
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-[#EAEDF2] px-5 py-4 flex flex-col justify-between min-h-[100px]">
          <div class="flex items-start justify-between gap-2">
            <span class="text-[13px] font-medium text-[#7E869A]">In Progress</span>
            <span class="w-9 h-9 rounded-xl bg-[#FFF7ED] text-[#F97316] inline-flex items-center justify-center shrink-0">
              <mat-icon class="!text-[19px] !w-[19px] !h-[19px]">autorenew</mat-icon>
            </span>
          </div>
          <div class="text-[26px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">
            {{ store.actionPlanStats().inProgress }}
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-[#EAEDF2] px-5 py-4 flex flex-col justify-between min-h-[100px]">
          <div class="flex items-start justify-between gap-2">
            <span class="text-[13px] font-medium text-[#7E869A]">Completed</span>
            <span class="w-9 h-9 rounded-xl bg-[#ECFDF5] text-[#10B981] inline-flex items-center justify-center shrink-0">
              <mat-icon class="!text-[19px] !w-[19px] !h-[19px]">check_circle_outline</mat-icon>
            </span>
          </div>
          <div class="text-[26px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">
            {{ store.actionPlanStats().completed }}
          </div>
        </div>
      </div>

      @if (chartMode()) {
        <!-- CHART / STAT VIEW (Action_Plan-stat_bdd5f45a.png) -->
        <div class="space-y-4">
          <!-- Bar Chart Card -->
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2 class="text-[18px] font-bold text-[#111827]">Action Plans</h2>
              <div class="w-[145px]">
                <app-date-range-picker
                  [value]="chartDateFilter()"
                  (valueChange)="chartDateFilter.set($event)"
                  heightClass="h-9"
                />
              </div>
            </div>

            <!-- 10-Item Legend -->
            <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11.5px] text-[#4B5563]">
              @for (bar of store.actionPlanChartBars; track bar.label) {
                <div class="inline-flex items-center gap-2">
                  <span
                    class="w-3.5 h-3.5 rounded-[4px] shrink-0"
                    [style.backgroundColor]="bar.color"
                  ></span>
                  <span>{{ bar.label }}</span>
                </div>
              }
            </div>

            <!-- Bar Chart Plot -->
            <div class="mt-6 overflow-x-auto">
              <div class="min-w-[680px] relative pt-2 pb-1">
                <div class="flex">
                  <!-- Y-Axis Labels -->
                  <div class="w-10 pr-2 flex flex-col justify-between text-right text-[11px] text-[#6B7280] tabular-nums h-[270px] -mt-2">
                    @for (tick of yAxisTicks; track tick) {
                      <span>{{ tick }}</span>
                    }
                  </div>

                  <!-- Bars Container -->
                  <div class="flex-1 grid grid-cols-10 gap-3 items-end h-[270px] border-b border-transparent px-2">
                    @for (bar of store.actionPlanChartBars; track bar.label) {
                      <div class="h-full flex flex-col justify-end items-center group relative">
                        <button
                          type="button"
                          (mouseenter)="onChartBarEnter($event, bar)"
                          (mouseleave)="onChartBarLeave()"
                          (focus)="onChartBarEnter($event, bar)"
                          (blur)="onChartBarLeave()"
                          (click)="openFirstPlanDetails()"
                          class="w-6 sm:w-7 rounded-t-[4px] transition-opacity duration-150 hover:opacity-85 cursor-pointer"
                          [style.height.%]="bar.value"
                          [style.backgroundColor]="bar.color"
                          [attr.aria-label]="bar.label + ': ' + bar.value"
                        ></button>
                      </div>
                    }
                  </div>
                </div>

                <!-- X-Axis Labels -->
                <div class="flex mt-2.5">
                  <div class="w-10 shrink-0"></div>
                  <div class="flex-1 grid grid-cols-10 gap-3 px-2 text-center">
                    @for (bar of store.actionPlanChartBars; track bar.label) {
                      <span class="text-[11px] font-medium text-[#111827] truncate">
                        {{ bar.label }}
                      </span>
                    }
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- Pie Chart Card -->
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
            <h2 class="text-[18px] font-bold text-[#111827]">Total Action Plans</h2>

            <div class="mt-4 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 py-4">
              <!-- Split Wedge Pie Chart matching screenshot (60% Green / 40% Gold) -->
              <svg class="w-[230px] h-[230px] shrink-0" viewBox="0 0 240 240" role="img" aria-label="Action plans completion ratio">
                <!-- Green 60% Wedge -->
                <g transform="translate(-3, 2)">
                  <path
                    d="M 120 120 L 180.36 189.43 A 92 92 0 1 1 111.98 28.35 Z"
                    fill="#14A34A"
                    class="transition-opacity hover:opacity-90 cursor-pointer"
                  />
                  <text
                    x="81.3"
                    y="136.4"
                    text-anchor="middle"
                    dominant-baseline="central"
                    fill="#FFFFFF"
                    font-size="18"
                    font-weight="700"
                  >
                    {{ store.actionPlanStats().completedPct }}%
                  </text>
                </g>

                <!-- Gold 40% Exploded Wedge -->
                <g transform="translate(4, -2)">
                  <path
                    d="M 120 120 L 111.98 28.35 A 92 92 0 0 1 180.36 189.43 Z"
                    fill="#ECC94B"
                    class="transition-opacity hover:opacity-90 cursor-pointer"
                  />
                  <text
                    x="167.9"
                    y="99.7"
                    text-anchor="middle"
                    dominant-baseline="central"
                    fill="#FFFFFF"
                    font-size="18"
                    font-weight="700"
                  >
                    {{ store.actionPlanStats().inProgressPct }}%
                  </text>
                </g>
              </svg>

              <!-- Pie Legend -->
              <div class="space-y-2.5 text-[12.5px] text-[#4B5563]">
                <div class="flex items-center gap-2.5">
                  <span class="w-3.5 h-3.5 rounded-[4px] bg-[#14A34A] shrink-0"></span>
                  <span>Completed</span>
                </div>
                <div class="flex items-center gap-2.5">
                  <span class="w-3.5 h-3.5 rounded-[4px] bg-[#ECC94B] shrink-0"></span>
                  <span>In Progress</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      } @else {
        <!-- TABLE VIEW (Action_Plan_0421a50d.png) -->
        <!-- Multi-Select Filter Bar Card -->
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

        <!-- Action Plans Table Card -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('survey')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Survey</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('surveyor')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Surveyor</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('relatedTo')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Related to</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('domain')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Domain</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('subdomain')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Subdomain</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('question')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Question</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('creationDate')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Creation</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('status')" class="inline-flex items-center gap-1 hover:text-[#111827] cursor-pointer">
                      <span>Status</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-3.5 text-center whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[12.5px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-3.5 font-medium whitespace-nowrap">
                      <app-dark-tooltip [text]="row.surveyFull" [placement]="$first ? 'bottom' : 'top'">
                        <span class="cursor-default">{{ row.survey }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 text-[#374151] whitespace-nowrap">
                      <app-dark-tooltip [text]="row.surveyor" [placement]="$first ? 'bottom' : 'top'">
                        <span class="cursor-default">Hassan Moh...</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 text-[#374151] whitespace-nowrap">
                      <app-dark-tooltip text="Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital" [placement]="$first ? 'bottom' : 'top'">
                        <span class="cursor-default">{{ row.relatedTo }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 text-[#374151] whitespace-nowrap">{{ row.domain }}</td>
                    <td class="py-3.5 px-3.5 text-[#374151] whitespace-nowrap">
                      <app-dark-tooltip text="Subdomain 1" [placement]="$first ? 'bottom' : 'top'">
                        <span class="cursor-default">{{ row.subdomain }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 text-[#374151] whitespace-nowrap">
                      <app-dark-tooltip text="Are hand hygiene facilities available at all points of care?" [placement]="$first ? 'bottom' : 'top'">
                        <span class="cursor-default">{{ row.question }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-3.5 text-[#374151] tabular-nums whitespace-nowrap">{{ row.creationDate }}</td>
                    <td class="py-3.5 px-3.5 whitespace-nowrap">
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
                    <td class="py-3.5 px-3.5 text-center">
                      <button
                        type="button"
                        (click)="openDetails(row.id)"
                        class="w-7 h-7 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                        title="Open action plan details"
                        aria-label="Open action plan details"
                      >
                        <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">visibility</mat-icon>
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="9" class="py-10 text-center text-[13px] text-[#7E869A]">
                      No action plans match your filter.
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
export class ActionPlanPage implements OnInit {
  readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);
  private readonly portal = inject(TooltipPortalService);
  private readonly destroyRef = inject(DestroyRef);

  readonly chartMode = signal(false);
  readonly chartDateFilter = signal('');
  readonly yAxisTicks = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0];

  readonly sectorOptions = ['Curative Sector', 'Preventive Sector'];
  readonly governorateOptions = [
    'Cairo Governorate',
    'Giza Governorate',
    'governorate 3',
    'governorate 4',
    'governorate 5',
  ];
  readonly facilityOptions = ['Kasr Al-Aini Hospital'];

  readonly searchTerm = signal('');
  readonly sectorFilter = signal('');
  readonly governorateFilter = signal('');
  readonly facilityFilter = signal('');
  readonly dateFilter = signal('');
  readonly sortField = signal<ActionSortField>('creationDate');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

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

    const filtered = this.store.actionPlans().filter((row) => {
      const mQ =
        !query ||
        row.survey.toLowerCase().includes(query) ||
        row.domain.toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query);
      const mS = !sector || row.sector === sector;
      const mG = !gov || row.governorate === gov;
      const mF = !fac || row.facility === fac;
      const mD = !dateQ || row.creationDate.toLowerCase().includes(dateQ);
      return mQ && mS && mG && mF && mD;
    });

    return [...filtered]
      .sort((a, b) => a[field].localeCompare(b[field]) * dir)
      .slice(0, this.pageSize());
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.portal.hide(this);
    });
  }

  onChartBarEnter(event: Event, bar: ActionPlanChartBar): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) {
      return;
    }
    this.portal.scheduleShow(this, target, `${bar.label}: ${bar.value}`, {
      placement: 'top',
      delayMs: 150,
    });
  }

  onChartBarLeave(): void {
    this.portal.hide(this);
  }

  ngOnInit(): void {
    this.syncHeader();
  }

  private syncHeader(): void {
    if (this.chartMode()) {
      this.store.breadcrumbs.set(['Action Plan']);
      this.store.headerAction.set({
        label: 'Show Table',
        icon: 'table_chart',
        action: () => this.toggleChartMode(),
      });
    } else {
      this.store.breadcrumbs.set(['Reports', 'Action Plan']);
      this.store.headerAction.set({
        label: 'Show Chart',
        icon: 'bar_chart',
        action: () => this.toggleChartMode(),
      });
    }
  }

  toggleChartMode(): void {
    this.chartMode.update((v) => !v);
    this.syncHeader();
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

  toggleSort(field: ActionSortField): void {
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

  openDetails(id: string): void {
    this.router.navigate(['/action-plan/details', id]);
  }

  openFirstPlanDetails(): void {
    this.router.navigate(['/action-plan/details', 'ap1']);
  }
}
